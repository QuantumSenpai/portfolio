"use client";

import { useState } from "react";

const weekday = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function TrafficChart({ days }: { days: { day: string; views: number }[] }) {
  const [selected, select] = useState(days.at(-1)?.day);
  const index = Math.max(0, days.findIndex(item => item.day === selected));
  const current = days[index];
  const total = days.reduce((sum, item) => sum + item.views, 0);
  const peak = Math.max(1, ...days.map(item => item.views));
  const difference = index ? current.views - days[index - 1].views : null;
  return <>
    <div className="studio-traffic-total"><strong>{total.toLocaleString("en-IN")}</strong><span>Page views</span></div>
    <ol className="studio-chart" aria-label="Daily page views">
      {days.map(({ day, views }, i) => (
        <li key={day}>
          <button type="button" aria-pressed={i === index} onClick={() => select(day)}
            aria-label={`${date.format(new Date(day))}, ${views} views`}>
            <span className="studio-chart-bar" style={{ height: `${views / peak * 100}%` }} />
            <span className="studio-chart-label">{weekday.format(new Date(day))}</span>
          </button>
        </li>
      ))}
    </ol>
    <div className="studio-day" role="status" aria-atomic="true">
      <time dateTime={current.day}>{date.format(new Date(current.day))} · UTC</time>
      <strong key={current.day}>{current.views.toLocaleString("en-IN")} {current.views === 1 ? "view" : "views"}</strong>
      <span>{difference === null ? "First day shown" : difference === 0 ? "Same as previous day" :
        `${Math.abs(difference)} ${difference > 0 ? "more" : "fewer"} than previous day`}</span>
    </div>
  </>;
}
