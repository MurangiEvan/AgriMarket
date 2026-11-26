# Roadmap

## Phases And Definition Of Done

1. Foundation: canonical architecture, TypeScript API, environment validation, database/migration workflow, health endpoints, docs. Done when clean install/typecheck and safe health behavior pass.
2. Identity and business: buyer/seller registration, secure sessions, business ownership, profile APIs. Done when persisted and unauthorized access tests pass.
3. Listings and discovery: listing CRUD, publication policy, categories/provinces, public search/detail, responsive client. Done when only eligible listings are discoverable.
4. Verification and moderation: private storage adapter, seller submission/status, admin queue/decision, separate listing publication decision, audit trail. Business approval does not bypass listing moderation. Done when decisions and document permissions pass tests.
5. Enquiries: authenticated buyer submission, idempotency/rate limiting, seller inbox/status, ownership tests. Done when golden journey passes through seller inbox.
6. PWA and accessibility: manifest, icons, conservative shell caching, mobile/desktop, keyboard and offline states. Done when built output and browser checks confirm installability assets and no private API caching.
7. Release readiness: migrations, test/security review, environment/deployment docs and backup plan. Done when release checklist passes; external deployment remains separately authorized.
8. Market linkage, trust and impact (November 2026 release): whole seller applications, in-app notifications, email password reset, the separate admin website, buyer organisation profiles, privacy consent and account deletion, enquiry outcomes, supplier ratings, listing/rating reports, SACAA drone licences, buy-and-sell accounts, AgriSETA flag and partner CSV exports, Help & support, and the Android APK. Requirements FR-31 to FR-45 in [Requirements](./requirements.md). Done when those requirements pass on the hosted API, the admin website and a current APK.

## Current Status

Last updated: 26 November 2026.

Phases 1 to 6 and the phase 8 features are built and on `main` (latest feature commit `e0b7aa6`, support email `6848054`).

Deployed:

- **API and web app**: one Render web service ([render.yaml](../render.yaml)) serves `/api/v1` and the exported Expo web app from the same HTTPS origin. Each deploy runs `npm run db:migrate`.
- **Database**: Neon PostgreSQL. Migrations up to `0014_drone_licence` have been applied to it; each migration from `0004` onwards has a matching `.down.sql` rollback.
- **Files**: Cloudinary stores listing photos and private verification documents.
- **Email**: Brevo is the configured mail provider for password-reset and account-deletion emails.
- **Admin website**: Next.js site in `admin/`, hosted on Vercel and calling the Render API.
- **Android**: APK built through EAS (preview profile, build `45ba9527`). Older APKs cannot sign up new users because sign-up now requires privacy consent; testers must install a build that matches the deployed API. The support email was added after that build, so the next APK build is needed to show it.

After the phase 8 deploy, a smoke check confirmed that the new routes require sign-in, listings carry the rating and drone-licence fields, and sign-up without privacy consent is rejected.

Still outstanding, so release readiness (phase 7) is **not** complete:

- Real-phone test of the current APK (AGRMA-12).
- PostgreSQL-backed cross-account tests and the end-to-end golden journey against a disposable database.
- Backup and restore test, security review, and a dependency update for the Expo audit findings (see [Testing](./testing.md)).
- Every existing user is asked once to accept the Privacy notice; confirm this on web and APK.

## Dependencies And Stretch Goals

Admin bootstrap needs an explicitly authorized operational process. The Render free plan sleeps when idle, so the first request after a pause is slow; uploads retry while it wakes. Stretch goals: optional email notifications for enquiries and saved-search alerts. Do not add payments, fulfilment/logistics, real-time chat, or checkout to this roadmap.