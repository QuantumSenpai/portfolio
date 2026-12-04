# How to edit this site

Most content lives in `lib/data.ts`. The exhibition order is set in `lib/data.ts`. See the project ordering notes below.

Copy a template below, fill it in, and paste it into the matching array.
Fields marked OPTIONAL can be left out completely.

```
  project     -> projects[]
  repo        -> reposSection.repos[]
  experience  -> experiences[]
  skillGroup  -> skillGroups[]
  skillItem   -> skillGroups[].items[]
  video       -> videos[]
  social link -> socials[]
  service     -> services[]
```

## Templates

### project → `projects[]`

```ts
{
  slug: "my-project",              // required, unique
  title: "My Project",             // required
  year: "2026",                    // required
  role: "Frontend Developer",      // required
  description: "One line about it.",// required
  tags: ["HTML", "CSS", "JS"],      // required, max 3
  featured: true,                  // required — only featured rows are shown
  category: "web",                 // OPTIONAL — "web" | "dsa" | "ml" | "game"
  image: "/work/my-project.webp",  // OPTIONAL — "/work/x.webp" or a full https URL
  liveUrl: "https://example.com",  // OPTIONAL
  repoUrl: "https://github.com/…", // OPTIONAL
  status: "Early development",    // OPTIONAL — verified project status
}
```

Use a concise description and up to three stack tags. The image may be a local
path or a remote URL from a host allowed in `next.config.ts`.

### Exhibition and case studies

`exhibitionOrder` in `lib/data.ts` lists the project slugs in the stacked gallery. Other featured projects appear in the archive. Each featured
project gets a route at `/work/<slug>`. Add sourced engineering details to
`lib/case-studies.ts`; projects without those details render a short project
record. The principal case studies and journal use verified status labels.

### repo → `reposSection.repos[]`

```ts
{
  name: "my-repo",                 // required, unique
  url: "https://github.com/…",     // required, unique
  language: "TypeScript",          // OPTIONAL
  description: "One short line.",  // OPTIONAL — truncated to one line
  stars: 42,                       // OPTIONAL — shown next to the language
}
```

Repository links appear under “More projects and repositories” in array order.

### experience → `experiences[]`

```ts
{
  id: "my-role",                   // required, unique
  role: "Role title",              // required
  org: "Organisation",             // required
  dates: "2024 – 2026",            // required
  bullets: ["What you did.", "What you shipped."], // required, max 5
  tags: ["Tool", "Tool"],          // required
  location: "Remote",              // OPTIONAL
  summary: "One or two sentences.", // OPTIONAL
  stats: [{ label: "4-stage" }],   // OPTIONAL, max 3
  defaultOpen: true,               // OPTIONAL — entry starts expanded
  visibleBullets: 3,               // OPTIONAL — bullets shown before "Show all" (default 3)
}
```

Entries render as an accordion: only entries with `defaultOpen: true` start
expanded, and opening one never closes another. Bullets beyond
`visibleBullets` stay in the file and in the page — a "Show all (N)" button
reveals them. If a `stats` label matches a `tags` entry, the tag is hidden
and the stats pill is kept.

### skillGroup → `skillGroups[]`

```ts
{
  label: "Group name",             // required, unique
  items: [{ name: "Skill" }],      // required, at least one item
  blurb: "One short sentence.",    // OPTIONAL
}
```

### skillItem → `skillGroups[].items[]`

```ts
{
  name: "Skill name",              // required
  status: "core",                  // OPTIONAL — "core" | "learning"
  note: "Short clarification.",    // OPTIONAL
}
```

### video → `videos[]`

```ts
{
  id: "YouTubeId",                 // required, unique
  title: "Video title",            // required
  caption: "After Effects · Edit", // OPTIONAL
  kind: "video",                   // required — "video" | "short"
  thumb: "/reel/my-short.jpg",     // OPTIONAL — local path or full URL
}
```

`id` is the YouTube video id — a video without an id is hidden. `kind: "short"`
puts the entry in the horizontal 9:16 rail, `kind: "video"` in the 16:9 grid.
`thumb` falls back to the YouTube thumbnail when omitted.

### social link → `socials[]`

```ts
{
  label: "GitHub",                 // required, unique
  url: "https://github.com/…",     // required
}
```

### service → `services[]`

```ts
{
  title: "Web",                    // required, unique
  line: "One line about the service.", // required
}
```

## Page content

- `lib/data.ts` holds hero copy, projects, contact form configuration, social
  links, experience, education, video entries, and privacy copy.
- `components/editorial.tsx` holds the About copy, expertise descriptions, and
  current journal focus.
- `lib/technology.ts` holds the marquee selection and full technology index.
- `components/nav.tsx` and `components/footer.tsx` define navigation.
- `components/studio-landscape.tsx` composes the two landscape prints and the
  SVG weather vane. Source and export details are in [Studio assets](STUDIO-ASSETS.md).
- `lib/folders.ts` defines the individual paper stocks and diagram captions.
  `components/engineering-artifact.tsx` implements the illustrations.
- `app/resume/page.tsx` renders a print-friendly résumé from the existing
  education and experience data.

## Rate limits

`lib/rate-limit.ts` applies, per client IP (SHA-256 hashed, never stored raw):

- 3 submissions per hour
- 10 submissions per day
- 25 submissions per day across every visitor (protects the Formspree quota)

Set both Upstash Redis variables to share counters across server instances.
An unavailable or partially configured Redis connection returns a temporary
error. With both variables absent, each server process keeps its own counters
until it restarts. On Vercel the endpoint uses the platform-provided client IP.
Other environments use one shared client bucket.

## Contact endpoint

`app/api/contact/route.ts` checks the full origin before reading the JSON body
and enforces a 10 KiB byte limit as it reads. It requires the consent flag,
ignores submissions sent less than 3 seconds after the page loaded, checks
that the service is one of the allowed options, and validates name, email and
message lengths. A filled honeypot returns success without sending a message.
Requests to Formspree time out after eight seconds.

## Environment variables

`FORMSPREE_FORM_ID` — the Formspree form id, used server-side only.
`GITHUB_TOKEN` — a GitHub token with read access, used server-side only. Without
it the contribution calendar shows an unavailable state.
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — optional, enable the
shared rate limiter.
`SITE_URL` — an optional allowed origin for contact form submissions.
The canonical public origin for metadata and crawling is set in `lib/seo.ts`.

## Data validation

`lib/validate-data.ts` runs in development only (it is loaded through a guarded
dynamic import from `lib/data.ts`). Every check prints a `[data]` error naming
the list, the index and the field that is wrong.
