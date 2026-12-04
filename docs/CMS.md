# Portfolio CMS

The local preview uses the `development` branch of the Neon `portfolio` project. It contains the imported Projects and Gallery entries and the existing owner account. The browser login supports toggling password visibility. The runtime keeps public sign-up disabled. Configure S3-compatible storage before uploading new media.

For an application instance, put the branch’s pooled connection string in `PORTFOLIO_DATABASE_URL` using `.env.example` as a reference. Use a direct connection string for migrations. Configure a private bucket with a scoped S3 credential for gallery and case-study image uploads. `CMS_AUTH_URL` must match the app origin, with HTTPS outside loopback. Use a random secret of at least 32 characters and set `CMS_OWNER_EMAIL` to the authorized owner. The application uses Better Auth with PostgreSQL sessions.

Run `npm run cms:setup` with the environment loaded. For the first run, supply `CMS_BOOTSTRAP_PASSWORD` in that process only. Hosted setups retain the 14-character minimum. The loopback setup connected to a Unix socket accepts a local test password. The script migrates the database, seeds the verified bundled content and creates the owner account if absent. Subsequent runs preserve edits and the existing password. The browser sign-up endpoint stays disabled. In Node, an example with the environment in a local file is `node --env-file=.env.local --import tsx scripts/cms-setup.ts`.

Use `/admin` to create entries, set their numeric positions, add images and descriptions, and publish. Uploads and image moves save to the draft immediately. Save title, caption, alt text and cover edits with **Save draft** or **Publish**. Reordering one entry or its images checks the revision and rejects a stale edit. Ties in entry position sort by slug. An uploaded image becomes public only when it is referenced in the published entry.

For Gallery entries, choose **Hackathons**, **Certificates**, **Achievements**, or **Other** in the entry editor. Saving keeps the category on the draft. Publishing updates the category on the public Gallery. Older entries without a category appear under Other, with the existing NexByte photographs assigned to Hackathons and Achievements.

Object keys are random and upload bytes are converted to WebP. The database stores image metadata and the object key, with no credential material in public HTML. Failed writes attempt to remove unreferenced uploads. Intentional draft removals preserve old objects, allowing the published snapshot to keep serving them. Long-running storage setups can delete objects verified as unreferenced by both draft and published documents.

A checkout without `PORTFOLIO_DATABASE_URL` renders the bundled portfolio. A configured database that fails temporarily leaves managed content unavailable, preventing unpublished seed entries from reappearing.

Integration references: [Better Auth 1.7.29 on Next.js](https://better-auth.com/docs/integrations/next), [Better Auth with PostgreSQL](https://better-auth.com/docs/adapters/postgresql), [Neon private storage buckets](https://neon.com/docs/storage/buckets), and [Next.js 15 cache invalidation](https://nextjs.org/docs/15/app/api-reference/functions/revalidateTag). The installed Neon CLI was 9.5.2.
