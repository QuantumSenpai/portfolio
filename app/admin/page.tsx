import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowUpRight, FolderGit2, Images } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { readTraffic } from "@/lib/cms/traffic";
import { listEntries } from "@/lib/cms/entries";
import { SignOut } from "./admin-ui";

const dayFormat = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });

export default async function StudioOverview() {
  if (!(await studioSession())) redirect("/admin/login");
  const [days, entries] = await Promise.all([readTraffic(), listEntries()]);
  const total = days?.reduce((sum, day) => sum + day.views, 0);
  const peak = Math.max(1, ...(days?.map(day => day.views) ?? []));
  const projects = entries.filter(row => row.kind === "project" && row.published).length;
  const gallery = entries.filter(row => row.kind === "gallery" && row.published).length;

  return <main className="studio-page">
    <header className="studio-page-heading"><h1>Overview</h1><SignOut /></header>
    <section className="studio-traffic" aria-labelledby="traffic-heading">
      <div className="studio-traffic-heading">
        <Activity size={20} aria-hidden="true" />
        <h2 id="traffic-heading">Website traffic</h2>
        <span>Last 7 days</span>
      </div>
      {days ? <>
        <div className="studio-traffic-total"><strong>{total?.toLocaleString("en-IN")}</strong><span>Page views</span></div>
        <ol className="studio-chart">{days.map(day => <li key={day.day}>
          <span className="sr-only">{day.day}: {day.views} views</span>
          <span className="studio-chart-bar" aria-hidden="true" style={{ height: `${day.views / peak * 100}%` }} />
          <span className="studio-chart-label" aria-hidden="true">{dayFormat.format(new Date(day.day))}</span>
        </li>)}</ol>
      </> : <p className="studio-traffic-unavailable">Traffic data is temporarily unavailable.</p>}
    </section>
    <div className="studio-content-cards">
      <Link href="/admin/projects"><FolderGit2 size={22} aria-hidden="true" /><span><strong>Projects</strong><small>{projects} published</small></span><ArrowUpRight size={17} aria-hidden="true" /></Link>
      <Link href="/admin/gallery"><Images size={22} aria-hidden="true" /><span><strong>Gallery</strong><small>{gallery} published</small></span><ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  </main>;
}
