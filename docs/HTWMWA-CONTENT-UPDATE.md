# HTWMWA branding and managed content

## Branding

Official name: **Hindupur Two Wheeler Mechanics Welfare Association**.
Short name: **HTWMWA**.

`public/branding/htwmwa-logo.png` is the original, unmodified 444×444 uploaded association emblem. The shared Logo/LogoMark components, printable registration form and favicon use it without cropping. An administrator can still replace the site logo in Settings. Text branding and page metadata have been updated throughout the public/admin pages, receipts and exports.

Existing login email addresses, member registration identifiers, storage paths, historic SQL migrations and activity records are intentionally not renamed. New automatic registration numbers use HTWMWA; old ones remain valid. The existing mechanic photograph is retained as requested, including any lettering already embedded in the photograph. There are no application-owned custom email template files; password-reset emails remain managed by Supabase Auth, with the existing recovery flow unchanged.

## Database migrations (applied to the existing live project)

- `20261129035227_htwmwa_content_and_branding.sql`: adds `homepage_slides`, `slideshow_settings`, `sponsors`, `association_services`, `welfare_announcements` and `welfare_assistance_records`; updates website branding/settings; adds indexes, FK ownership, timestamps, constraints, forced RLS and grants.
- `20261129035857_htwmwa_branding_defaults_and_slide_validation.sql`: updates defaults, requires slide image paths and updates future registration IDs and authorization error branding without rewriting historic member records.

The first migration seeds five slides on this project: the original bundled mechanic image (`public/slides/mechanic.png`) plus four existing published gallery Storage paths. It does not manufacture photos or sponsor endorsements. Seven approved service descriptions are seeded with eligibility/approval/resource disclaimers. No sponsors or assistance beneficiaries are invented.

`docs/supabase/schema.sql` is the sequential fresh-install reference, including the historical migrations and these final overrides. Do not rerun it against an existing project; apply only unapplied migrations.

## Admin screens

- `/admin/slideshow`: batch upload, title/description/alt text, numeric order, replace, enable/disable, delete, approval, interval (1–60 seconds; default 3), active-draft preview. Database enforcement prevents more than five active slides, including concurrent attempts. Disable a slide before activating a replacement sixth slide.
- `/admin/gallery`: existing single-image editing/reorder/hide/delete plus multi-image staging with previews, individual titles/captions/categories/alt text, removal before submission, per-file error feedback and processed-file progress.
- `/admin/sponsors`: batch logo upload and individual sponsor name, description, category, phone, URL, contact details, logo replacement, numeric display order, enabled/approved controls.
- `/admin/services`: services, descriptions, images, eligibility/conditions, order and publication approval.
- `/admin/welfare-announcements`: public-safe assistance/donation/welfare notices with the same draft/approval controls. Use categories such as Donations, Assistance or Awareness.
- `/admin/assistance`: confidential assistance activities, optional existing member link, amount, date, notes and pending/approved/completed/declined status. Never fetched by public components; protected by admin-only RLS.

Public content is shown only when both active and approved. For the existing gallery, the authorized administrator's Published switch is the approval/publication action. Uploaded batch images default to drafts; an explicit approval checkbox can publish a batch. Uploads are sequential, so a failure does not discard already successful uploads. Failed items remain editable for retry. Progress is completed-file processing progress, not byte-level transfer progress.

## Files, publication and persistence

New image/logo uploads are resized, re-encoded as JPEG and uploaded to the existing `public-media` Supabase Storage bucket; only paths and metadata go into PostgreSQL. The supplied official logo and the original hero image are also shipped as versioned repository assets. The initial mechanic slide references that bundled asset; administrators can replace it with a Storage upload.

Public media is a **public bucket**: draft database metadata is hidden, but an image at a known public-media URL is not confidential. Do not upload private beneficiary documents/images there. Member documents remain in the existing private buckets.

Public slide/content queries refresh every 15 seconds and on normal query refocus/reload. The slideshow changes images every configured interval (3 seconds by default), supports previous/next/dots and pause, and respects reduced-motion preferences. Draft preview uses saved active drafts; save unapproved edits first, preview, then approve and save to publish.

All content and interval settings are fetched from PostgreSQL on a fresh page load; no browser-local content store is used. Auth's existing secure session persistence is unchanged. Public file cleanup checks references in slides, sponsors, services, announcements, gallery, settings and committee before deleting shared files.

Public sponsor website links accept only HTTP/HTTPS and use noopener/noreferrer. Public welfare sections never fetch assistance records or expose member financial records. Eligibility, funds/resources and approval conditions are displayed explicitly; benefits are not guaranteed.

## Verification performed

- TypeScript no-emit check.
- ESLint: zero errors (existing Fast Refresh warnings remain).
- 50 passing Vitest tests: route coverage including all new screens; password visibility/recovery; slideshow auto-advance, arrows, dots and pause; multi-image previews/removal, successful draft save, database-failure compensation; sponsor creation/order/approval; service eligibility editing; safe URLs; existing member, fee and gallery tests.
- Production build.
- Live SQL tests under anonymous, non-admin authenticated and active-admin roles: content CRUD/readback/order; approval and disabled-content isolation; private assistance-record isolation; unauthorized-write denial; interval readback/validation; fifth/sixth slide limit. All verification mutations rolled back.
- Repeated live queries confirmed five active slides, seven approved services, seven preserved members and four preserved gallery rows.
- HTTP smoke checks: homepage, admin login, official logo and original hero asset returned 200 in the local preview.

No signed-in browser automation or real Storage upload was executed in this environment. File uploads and UI interactions were component-tested with mocked transport; actual database constraints/RLS/CRUD were tested against live Supabase. A final deployed-browser acceptance pass remains recommended, especially mobile image selection, photo decoding and Storage transfer.

## Deployment

Push the existing Arena branch and deploy the application build through the project's normal deployment workflow. Both database migrations are already applied to the existing Supabase project. The live production frontend will not gain the new screens until the corresponding code is deployed. Do not reapply the migration SQL manually to this already-migrated project.
