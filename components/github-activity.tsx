"use client";

import { useEffect, useRef, useState } from "react";
import type { ContributionDay, GithubActivity } from "@/lib/github";

const LEVELS: Record<string, number> = {
  NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4,
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayFor(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function formatDate(date: string) {
  const day = dayFor(date);
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
}

function describeDay(day: ContributionDay) {
  return `${day.contributionCount} ${day.contributionCount === 1 ? "contribution" : "contributions"} on ${formatDate(day.date)}`;
}

export function GitHubActivity({ activity }: { activity: GithubActivity }) {
  const scroll = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const cells = activity.weeks.flatMap(({ contributionDays }, week) =>
    contributionDays.map(day => ({ day, week })));
  const first = cells[0]?.day;
  const last = cells.at(-1)?.day;
  const [current, setCurrent] = useState(cells.length - 1);
  const [detail, setDetail] = useState("");
  const columns = { "--weeks": activity.weeks.length } as React.CSSProperties;

  useEffect(() => {
    const region = scroll.current;
    if (region) region.scrollLeft = region.scrollWidth;
  }, []);

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    const cell = cells[current];
    if (!cell) return;
    const weekday = dayFor(cell.day.date).getUTCDay();
    const next: Record<string, number> = {
      Home: 0, End: cells.length - 1,
      ArrowLeft: current - 7, ArrowRight: current + 7,
      ArrowUp: weekday === 0 ? current : current - 1,
      ArrowDown: weekday === 6 ? current : current + 1,
    };
    const index = next[event.key];
    if (index === undefined) return;
    event.preventDefault();
    grid.current?.querySelector<HTMLButtonElement>(`[data-index="${index}"]`)?.focus();
  }

  if (!first || !last) return <p className="github-fallback">Contribution data is currently unavailable. You can still view the calendar on GitHub.</p>;

  return (
    <div className="activity-calendar" aria-label="Contribution calendar">
      <div className="activity-meta">
        <p><strong>{activity.totalContributions.toLocaleString("en-GB")}</strong> contributions</p>
        <p><time dateTime={first.date}>{formatDate(first.date)}</time> – <time dateTime={last.date}>{formatDate(last.date)}</time></p>
      </div>
      <div className="calendar-scroll" ref={scroll}>
        <div className="calendar-months" style={columns} aria-hidden="true">
          {activity.weeks.map(({ contributionDays }, week) => {
            const date = contributionDays[0]?.date;
            if (!date) return null;
            const previous = activity.weeks[week - 1]?.contributionDays[0]?.date;
            if (previous?.slice(0, 7) === date.slice(0, 7)) return null;
            if (week === 0 && activity.weeks[2]?.contributionDays[0]?.date.slice(0, 7) !== date.slice(0, 7)) return null;
            return <span key={date} style={{ gridColumn: week + 1 }}>{MONTHS[dayFor(date).getUTCMonth()]}</span>;
          })}
        </div>
        <div className="calendar-grid" ref={grid} style={columns} onKeyDown={navigate} role="group"
          aria-label="Daily contributions. Use arrow keys to move between dates.">
          {cells.map(({ day, week }, index) => (
            <button key={day.date} type="button" className="calendar-cell" data-level={LEVELS[day.contributionLevel] ?? 0}
              data-index={index} tabIndex={current === index ? 0 : -1} aria-label={describeDay(day)}
              style={{ gridColumn: week + 1, gridRow: dayFor(day.date).getUTCDay() + 1 }}
              onFocus={() => { setCurrent(index); setDetail(describeDay(day)); }}
              onMouseEnter={() => setDetail(describeDay(day))}
              onClick={() => { setCurrent(index); setDetail(describeDay(day)); }} />
          ))}
        </div>
      </div>
      <div className="calendar-footer">
        <p aria-live="polite">{detail}</p>
        <div className="calendar-legend" aria-label="Contribution intensity from least to most">
          <span>Less</span>{[0, 1, 2, 3, 4].map(level => <span className="calendar-cell" key={level} data-level={level} aria-hidden="true" />)}<span>More</span>
        </div>
      </div>
    </div>
  );
}
