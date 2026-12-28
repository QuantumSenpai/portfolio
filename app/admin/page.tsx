import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowUpRight, FolderGit2, Images, Plus } from "lucide-react";
import { studioSession } from "@/lib/cms/auth";
import { readTraffic } from "@/lib/cms/traffic";
import { cmsDatabase } from "@/lib/cms/db";
import { experiencePattern } from "@/lib/cms/entries";
import { TrafficChart } from "./traffic-chart";
import { SignOut } from "./admin-ui";

export default async function StudioOverview() {
  if (!(await studioSession())) redirect("/admin/login");
  const [days, counts] = await Promise.all([readTraffic(), cmsDatabase()!.query(
    `SELECT count(*) FILTER (WHERE kind='project' AND slug !~ $1)::int AS projects,
            count(*) FILTER (WHERE kind='gallery')::int AS gallery
     FROM portfolio_entry WHERE published IS NOT NULL`, [experiencePattern],
  )]);
  const { projects, gallery } = counts.rows[0];

  return <main className="studio-page">
    <header className="studio-page-heading"><h1>Overview</h1><SignOut /></header>
    <section className="studio-traffic" aria-labelledby="traffic-heading">
      <div className="studio-traffic-heading">
        <Activity size={20} aria-hidden="true" />
        <h2 id="traffic-heading">Website traffic</h2>
        <span>Last 7 days</span>
      </div>
      {days?.length ? <TrafficChart days={days} /> : <p className="studio-traffic-unavailable">Traffic data is temporarily unavailable.</p>}
    </section>
    <div className="studio-quick">
      <Link href="/admin/projects/new"><Plus size={17} aria-hidden="true" /> Project</Link>
      <Link href="/admin/add-gallery"><Plus size={17} aria-hidden="true" /> Photo</Link>
      <Link href="/admin/experience"><Plus size={17} aria-hidden="true" /> Experience</Link>
    </div>
    <div className="studio-content-cards">
      <Link href="/admin/projects"><FolderGit2 size={22} aria-hidden="true" /><span><strong>Projects</strong><small>{projects} published</small></span><ArrowUpRight size={17} aria-hidden="true" /></Link>
      <Link href="/admin/gallery"><Images size={22} aria-hidden="true" /><span><strong>Gallery</strong><small>{gallery} published</small></span><ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  </main>;
}
