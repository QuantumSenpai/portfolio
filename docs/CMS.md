# Portfolio CMS

Open `/admin` and sign in with the owner account. On a supported browser, use **Install app** to open Kisu Studio from your home screen or desktop. Editing and publishing require a network connection. The admin service worker does not cache drafts, credentials, or authenticated responses.

**Overview** shows the last seven UTC days of public page views. It stores seven rotating daily totals without visitor identifiers. Tap a bar for the date, total and change from the previous day, when available. The reserved counters stay out of the content lists and public gallery.

**Experience** at `/admin/experience` publishes to the homepage and résumé together. Enter the organization, role and description, with optional dates and HTTPS work link. Open an entry under **Added in Studio** to edit or unpublish it. These entries use reserved `studio-experience-<uuid>` project rows and appear above the original code-managed roles. They are excluded from project counts and lists.

**Add photo → Upload multiple photos** accepts up to 20 images. Studio sends small batches and skips completed photos on retry. Keep the app open until publishing finishes.

For an application instance, put the pooled connection string for a restricted runtime role in `PORTFOLIO_DATABASE_URL`. Use an owner role and a direct connection string for migrations. `CMS_AUTH_URL` must match the app origin, with HTTPS outside loopback. Use a random secret of at least 32 characters and set `CMS_OWNER_EMAIL` to the authorized owner. The application uses Better Auth with PostgreSQL sessions.

Set `CMS_OWNER_SIGN_IN_EMAIL` to accept one additional email for the same owner account. Both addresses use the owner's existing password.

Run `npm run cms:setup` with the environment loaded. For the first run, supply `CMS_BOOTSTRAP_PASSWORD` in that process only. Hosted setups retain the 14-character minimum. The loopback setup connected to a Unix socket accepts a local test password. The script migrates the database, seeds the verified bundled content and creates the owner account if absent. Subsequent runs preserve edits and the existing password. The browser sign-up endpoint stays disabled. In Node, an example with the environment in a local file is `node --env-file=.env.local --import tsx scripts/cms-setup.ts`.

Use `/admin` to create entries, set their numeric positions, add images and descriptions, and publish. Uploads and image moves save to the draft immediately. Save title, caption, alt text and cover edits with **Save draft** or **Publish**. Reordering one entry or its images checks the revision and rejects a stale edit. Ties in entry position sort by slug. An uploaded image becomes public only when it is referenced in the published entry.

**Projects** and **Gallery** have separate creation flows. In Projects, enter a name, repository, description, and optional live URL, then publish or save a draft. In Gallery, choose a category and either an image from your photo library or a public link. Cloudinary images use responsive CDN variants. The link field also accepts public Google Drive documents. **Review & publish** asks for confirmation before anything is saved. Open an existing item to add more images or edit its details.

Both lists have a **Rank** field. Lower numbers come first, and Rank saves update the public order for published items. Selected projects and the project archive are ordered separately. Concurrent changes to the same entry use its revision to guard against overwrites.

For Gallery entries, choose **Hackathons**, **Certificates**, **Achievements**, or **Other** in the entry editor. Saving keeps the category on the draft. Publishing updates the category on the public Gallery. Older entries without a category appear under Other, with the existing Team NexByte photographs assigned to Hackathons and Achievements.

Use **Photo library** and **Upload photo** to add a file from your device. Studio resizes large photos before sending them and can convert HEIC when your browser supports decoding it. Use **Image options** for a public Cloudinary or Google Drive image URL, alt text, or a caption. Google Drive requires a file shared with **Anyone with the link**. Images are converted to WebP and stored privately until published. The default stores images in PostgreSQL, or in the configured private S3 bucket. To enable Cloudinary as an upload destination, set `CMS_CLOUDINARY_CLOUD_NAME`, `CMS_CLOUDINARY_API_KEY`, and `CMS_CLOUDINARY_API_SECRET`. Cloudinary uploads use authenticated delivery. For a PDF or other document on Google Drive, use **Document link** on a gallery entry. You can publish the link with a cover image or as a document card.

Under **Current GitHub project**, enter a public GitHub repository URL or `owner/repo`. Saving puts the selected repository in the homepage GitHub section. Repository details refresh approximately every 15 minutes. Clear the field to hide the card.

Intentional draft removals preserve old media, allowing the published snapshot to keep serving it. Long-running storage setups can delete objects verified as unreferenced by both draft and published documents.

A checkout without `PORTFOLIO_DATABASE_URL` renders the bundled portfolio. A configured database that fails temporarily leaves managed content unavailable, preventing unpublished seed entries from reappearing.

Integration references: [Better Auth 1.7.29 on Next.js](https://better-auth.com/docs/integrations/next), [Better Auth with PostgreSQL](https://better-auth.com/docs/adapters/postgresql), [Neon private storage buckets](https://neon.com/docs/storage/buckets), and [Next.js 15 cache invalidation](https://nextjs.org/docs/15/app/api-reference/functions/revalidateTag). The installed Neon CLI was 9.5.2.
