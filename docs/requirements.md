# AgriMarket Test Requirements

Last updated: 25 November 2026 (adds the November release: email password reset, whole seller applications, notifications, the admin website, market-linkage data, and the trust, privacy and impact features).

## 1. Purpose

This document defines observable product and quality requirements for the AgriMarket testing team. Use the IDs below to link test cases, defects, and release evidence. A requirement passes only when its acceptance criteria are verified at the relevant UI and API/persistence layers; a visible screen alone is not evidence that a workflow works.

The system consists of:

- **App** (`mobile/`): the Expo Router client, built as a web/PWA app and as an Android APK through EAS. `mobile/AgriMarket/` is a preserved duplicate and is not the test/build target.
- **API** (`server/`): Express REST API under `/api/v1`, using PostgreSQL through Drizzle migrations.
- **Admin website** (`admin/`): a separate Next.js site for administrators that calls the same API.

For test commands, test layers, and the current verification record, see [Testing](./testing.md). The API contract is defined in [OpenAPI](../server/openapi.yaml), with additional behavior described in [API](./api.md).

## 2. Product And User Roles

AgriMarket is an English-language, mobile-first B2B directory for South African farmers, SMMEs, service providers, and business buyers. Visitors discover eligible suppliers; buyers send enquiries and rate suppliers; sellers maintain a business profile, listings, an application for verification, and an enquiry inbox, and can also buy from other businesses; administrators review applications, moderate listings, reports, ratings and deletion requests on the admin website.

| Actor | Expected access |
| --- | --- |
| Visitor | Browse eligible public listings, safe business details, approved reviews, Help, and the Privacy notice and Terms. |
| Buyer | Visitor capabilities, buyer organisation profile, nearby produce discovery and own saved location, enquiry submission and history, rating suppliers, reporting listings and ratings, notifications, requesting account deletion, and switching the account to seller. |
| Seller | Every buyer capability except switching to seller, plus one own business profile, own listings and photos, own application and verification status, enquiries addressed to that business, and own rating summary. A seller cannot enquire with or rate their own business. |
| Administrator | Review applications and private documents, moderate listings, decide reports, moderate rating comments, decide deletion requests, export partner data, and read restricted audit events. Administrators cannot request account deletion through the app. |

## 3. Functional Requirements And Acceptance Criteria

### Public discovery

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-01 | P0 | A visitor can browse listings without signing in. The results contain only listings that are published, belong to approved businesses, are active and in stock, and are not expired. Pending, rejected, archived, inactive, out-of-stock, expired, or unapproved-business listings do not appear. |
| FR-02 | P0 | A visitor can search listing/supplier text and filter by active category, South African province, and AgriSETA-supported businesses (`agriseta=true`). Filters combine correctly; clearing a filter restores broader results. Collection results are cursor-paginated, default to at most 20 results, and never exceed the API maximum of 50 per page. Invalid filters/cursors fail safely. |
| FR-03 | P0 | A visitor can open an eligible listing detail. It shows public listing/business fields and only valid contact fields explicitly supplied by the seller. It does not expose private business address/coordinates, user/account data, verification documents/storage keys, SACAA licence numbers, or internal moderation notes. Ineligible or unknown listing IDs are not disclosed as eligible listings. |
| FR-04 | P1 | Listing share uses the browser's Web Share capability when available and offers a copy-link fallback. Call, WhatsApp, and email actions appear only when the corresponding supplied contact value is valid; generated links use the correct normalized destination. A "Stay safe" box beside the contact actions gives fraud guidance. |

### Accounts, sessions and privacy

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-05 | P0 | Registration accepts buyer or seller roles only, validates email/password, rejects duplicate accounts, and requires `acceptPrivacy: true`. The accepted Privacy notice version and time are stored. A request cannot create an administrator account or set privileged, verification, ownership, or moderation fields. |
| FR-06 | P0 | Valid credentials start an authenticated session; invalid credentials do not. Logout revokes the active session, and subsequent protected requests require authentication. Refresh credentials rotate; a previously rotated/revoked credential cannot be reused. Browsers receive HttpOnly cookies; native clients receive tokens in the response body. |
| FR-07 | P1 | The client displays the actual signed-in role and useful loading/error states. A visitor can reach sign-in/registration when an authenticated action is required. Sign-in attempts are rate-limited (10 failed attempts per 15 minutes); successful sign-ins and session refreshes do not count towards that limit, and refreshes have their own limit, so an open app never locks a user out. |
| FR-31 | P0 | Password reset sends an email through the configured provider. The response is the same whether or not the account exists. Reset tokens are single-use, expire after 30 minutes, and a successful reset revokes all of the user's sessions and is audited. Without a configured provider the UI must not claim that an email was sent. |
| FR-32 | P0 | The app shows a public Privacy notice and Terms. Sign-up cannot be submitted until the user ticks the consent box. A signed-in user whose `privacyAccepted` is false is asked once to accept the current notice before continuing, and acceptance is stored. |
| FR-33 | P0 | A buyer or seller can request deletion of their account, see its status, and cancel it while pending. Only one pending request is allowed. An administrator approves or rejects it; rejection needs a note and notifies the user. Approval anonymises the account: email, password, location, organisation, business contact details, documents and photos are removed, listings are archived and sessions revoked. Past enquiries remain for the other party, shown as "Deleted user". A confirmation email is sent, and every step is audited. |
| FR-34 | P1 | A buyer can switch their account to seller. The switch is audited, the user keeps every buyer ability, and the business must still apply and be approved before it can publish. An existing seller or administrator cannot use the switch. |

### Buyer profile and nearby market

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-08 | P1 | Nearby market routes and UI are restricted to authenticated buyers and sellers. A visitor or administrator cannot retrieve market data. Active categories include only categories with active produce types. |
| FR-09 | P1 | A user can search available produce by category, location, optional text, and a supported radius (5, 10, 15, 20, 25, 30, 40, or 50 km). Results count only published product listings for approved businesses that are active, in stock, unexpired, and within the requested radius. Services and ineligible listings do not count. Invalid coordinates, radius, category, or overlong search text are rejected. |
| FR-10 | P0 | Market results expose produce name, availability/count, and rounded nearest distance only. They never return buyer or business coordinates or identify a supplier through the market result. No-result produce is shown unavailable with a null nearest distance. |
| FR-11 | P1 | A user can read, save, update, and clear their own selected saved location, or type a town when the device cannot share its position. Another account cannot read or change it. GPS coordinates used for an unsaved market search are not persisted as the saved location. |
| FR-12 | P1 | Explicit location search returns at most five South African area candidates and is rate-limited. Requests use the server-side geocoder; invalid input or an unconfigured/unavailable provider produces a clear safe error rather than fabricated results. |
| FR-35 | P1 | A buyer (or seller acting as a buyer) records an organisation name and type (retailer, hotel, restaurant, processor, exporter, municipality, government programme, school, commercial farm, informal trader, other) before the first enquiry; without it the enquiry is rejected with `BUYER_PROFILE_REQUIRED`. |

### Seller business and listings

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-13 | P0 | A seller can create and update one business profile. A second business profile for the same seller is rejected. Province must be one of the controlled South African provinces. The exact address and coordinates are visible only to the owning seller and are absent from public responses. |
| FR-14 | P0 | A seller can list, create, edit, and submit only their own listings, and can create listings only once the business is approved (`BUSINESS_NOT_APPROVED` before). A seller cannot set publication, moderation, or business-verification state through create/update payloads. |
| FR-15 | P0 | Listing category/produce type, title, description, province, listing type (product or service), and optional inventory/expiry fields are validated. Seller produce-type choices are limited to active values for the selected category. Invalid and boundary-length input is rejected without partial persistence. |
| FR-16 | P1 | A seller can upload up to five listing photos, each up to 25 MB with descriptive alt text, and can replace a listing photo. The API validates file type/signature and size, rejects malformed or oversized files, and stores normalized WebP images no wider/taller than 1600 px. Administrators can see photos before publishing; the public cannot until the listing is eligible. Uploads retry when the hosted server is waking from sleep. |
| FR-17 | P0 | A seller cannot read, edit, submit, or upload images to another seller's business/listing. Denied access does not disclose another seller's private data. |
| FR-36 | P0 | A seller offering drone services must give their SACAA Remote Pilot Licence and Remote Operating Certificate numbers. A drone-services application or new drone listing without both is rejected with `DRONE_LICENCE_REQUIRED`. Changing either number clears the business's licence-checked status. |

### Applications, verification and moderation

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-18 | P0 | A seller submits the whole application in one request: a complete business profile (name, 10+ character description, town, one contact method), 1–5 documents (PDF/JPEG/PNG, 10 MB each), one photo (up to 25 MB), category, produce type and an optional note. The submission and a pending listing with the photo are created together or not at all. The seller reads only their own safe status and feedback. Seller/public responses never contain raw storage keys, private document links, or internal review reasons. |
| FR-19 | P0 | Only an authorized administrator can view/filter the review queue, retrieve a private verification document, or decide a pending submission. Non-admin users are denied. Document responses are no-store and each authorized document read is audited. |
| FR-20 | P0 | An administrator can approve or reject a pending application. The saved decision records reviewer, time, seller-safe feedback, and internal reason. A repeated/conflicting decision on a non-pending submission is rejected. Approving an application that offers drone services requires the administrator to confirm the SACAA licence was checked (`DRONE_LICENCE_NOT_CONFIRMED` otherwise). |
| FR-21 | P0 | Verification approval grants the verified business status but does not publish any listing. Listing moderation is a separate admin action. A listing can be published only for an approved business; publishing a drone-services listing for a business whose licence has not been confirmed needs the same confirmation. Publish/reject/archive actions record an audit event, and public drone listings show a "SACAA licence checked" badge once confirmed. |
| FR-22 | P0 | Public registration and seller requests cannot create/assign admin privileges. First-admin bootstrap uses the protected interactive setup. Verification decisions, private document reads, listing moderation, report and rating decisions, deletion decisions, exports, and admin bootstrap produce minimal audit records with the actor and action/time as applicable. |
| FR-37 | P1 | Administrators work on a separate admin website that uses the same API and session rules, with an overview of counts (applications, businesses, listings, users by role, open reports, pending deletion requests, ratings and deals), sidebar badges for pending work, and an audit log that can be filtered. |
| FR-38 | P1 | Administrators can mark a business as AgriSETA-supported and export verified businesses and enquiry activity as CSV for partners. The enquiry export includes outcome and deal value range but never message text or buyer email. Each export is audited. |

### Enquiries, outcomes and ratings

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-23 | P0 | Only an authenticated buyer or seller can submit a bounded enquiry for an eligible listing. A seller cannot enquire with their own business (`OWN_LISTING`). Invalid/ineligible targets are rejected. Repeating the same request with the same idempotency key does not create duplicate enquiries; conflicting key reuse and rate limits are handled safely. |
| FR-24 | P0 | A created enquiry persists its buyer, business, listing, message, status, idempotency key, and timestamps. The sender can read only their own enquiry history; the receiving seller can read only enquiries for their own business. A seller sees enquiries received and sent separately. |
| FR-25 | P0 | The seller can move an owned enquiry forward through allowed statuses (`new`, `read`, `responded`, `closed`). Backward transitions and reopening a closed enquiry are rejected. Another seller cannot read or update it. |
| FR-39 | P0 | Closing an enquiry requires an outcome (`deal_made` or `no_deal`). An optional deal value range is allowed only with `deal_made`. The outcome cannot change once closed. The buyer sees the outcome but not the value range; the admin overview reports deals made, deal rate and value ranges. |
| FR-40 | P0 | Only the buyer of an enquiry that the seller has responded to or closed can rate the supplier: 1–5 stars and an optional comment of up to 500 characters, one rating per enquiry, editable for 30 days. Stars count immediately; a new or changed comment is public only after an administrator approves it. A business's average and count are public only once it has at least 3 visible ratings. The seller sees their own average, count and approved comments even before then. |
| FR-41 | P1 | The admin overview reports a satisfaction score: the share of visible ratings with 4 or 5 stars. |

### Reports and notifications

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-42 | P0 | A signed-in user can report a live listing or a rating with a reason (scam or fraud, fake business, wrong information, offensive, other) and optional details. Reporting is rate-limited to 10 per hour, a user cannot report their own listing, and a user cannot have two open reports on the same item. The seller is never told who reported. Visitors are sent to sign in. |
| FR-43 | P0 | An administrator can dismiss a report or take the item down. Taking down a listing archives it, closes every open report about it and notifies the seller with the note; taking down a rating hides it everywhere. Both decisions are audited. |
| FR-26 | P1 | Users receive in-app notifications, newest first with an unread count, when an application is approved or rejected, a listing is published, rejected or taken down, an enquiry is received, or a deletion request is rejected. Users can mark one or all as read and cannot read another user's notifications. Email is used only for password reset and account-deletion confirmation. |
| FR-44 | P2 | A Help & support page answers common questions for sellers and buyers, including how to spot scams and report them, and offers an "Email support" action when a support address is configured. |

### Platform and data

| ID | Priority | Requirement and acceptance criteria |
| --- | --- | --- |
| FR-27 | P0 | API request bodies, query parameters, and uploaded files are validated server-side. Errors use the documented safe error shape and do not reveal secrets or private records. Protected routes enforce role and ownership server-side, independent of client navigation. Implemented endpoints remain aligned with OpenAPI. |
| FR-28 | P0 | PostgreSQL schema changes use checked-in Drizzle migrations, each with a matching rollback (`.down.sql`) script. Migrations apply in order to a fresh disposable database, seeds are repeatable, and `db:check` reports a consistent migration set. No test is run against production data. |
| FR-29 | P1 | Public search is bounded/paginated and returns stable non-duplicate pages when traversed with cursors. Database queries use the intended filters/indexes; readiness reports unavailable database dependencies without exposing connection details. |
| FR-30 | P1 | The client provides an installable responsive PWA with static public routes, manifest/icons, and an offline app-shell fallback. `/api/v1/` requests are not served from offline cache. Offline operation does not imply that sign-in, market, seller, admin, or enquiry actions work without a network. |
| FR-45 | P1 | An Android APK built from the same source connects to the hosted API and supports the same flows as the web app. Each build matches the deployed API version, because older builds may not meet new API rules (for example the sign-up consent in FR-05). |

## 4. Non-Functional Acceptance Criteria

| Area | Acceptance criteria |
| --- | --- |
| Authorization and privacy | Verify unauthenticated, wrong-role, wrong-owner, own-listing, and privileged cases at the API boundary. Check response bodies and headers for private data, and verify that UI hiding is not the only control. |
| Input and abuse handling | Cover missing, malformed, boundary, and over-limit values; unsupported enums; invalid UUIDs; repeated auth/refresh/enquiry/report/upload/location requests; and malformed file content. Responses fail safely without partial writes. |
| Accessibility | Complete primary visitor, buyer, seller, and admin flows with keyboard navigation. Controls (including star pickers and report forms) have accessible names/roles, focus is visible, status/error feedback is perceivable, and headings/forms are usable with assistive technology. |
| Responsive behavior | Smoke-test the app at 320, 390, 768, and 1440 CSS pixels and the admin website at 768 and 1440. No horizontal page overflow or clipped primary actions; loading, empty, error, and success states remain usable. Include the market screen, which needs separate viewport verification. |
| PWA and offline | On HTTPS, verify manifest, install icons, service-worker registration, app-shell fallback, and static assets. With network disabled, confirm that API data is not presented as fresh cached data and authenticated mutations fail with clear feedback. |
| Reliability | Health liveness/readiness distinguish process health from database readiness. Database/provider outages are visible as errors, not success-shaped empty data. Uploads and the first request after the hosted server sleeps succeed or fail with a clear retry message. |
| Data handling | Use synthetic accounts, listings, messages, and documents only. No secrets, passwords, session credentials, private file contents/URLs, precise location, or unnecessary personal data appear in logs or committed fixtures. Anonymised accounts keep no personal data. POPIA/legal compliance is not inferred from passing technical tests. |

## 5. Core Acceptance Scenarios

Use isolated test identities and a disposable database. Record setup, request/UI action, expected result, actual result, and evidence for each scenario.

| Scenario | Setup and actions | Expected result |
| --- | --- | --- |
| AT-01 Public discovery eligibility | Create listings spanning published/pending/rejected/archived, approved/unapproved business, active/inactive, stock, and expiry states. Browse, search, filter (including AgriSETA-supported), and paginate anonymously. | Only eligible listings appear; filters and cursor pages are correct and bounded; no private fields are returned. |
| AT-02 Registration and session lifecycle | Register buyer and seller with and without consent; attempt duplicate email and admin role; sign in, access a protected route, keep the app open past several refreshes, log out, and retry. | Only consenting buyer/seller registration succeeds; duplicate/admin attempts fail; refreshes never trigger the sign-in limit; logout invalidates access. |
| AT-03 Seller ownership boundary | Create Seller A and Seller B profiles/listings. Attempt cross-owner read/update/submit/upload and duplicate business creation. | Own actions work; cross-owner actions are denied without private data leakage; one profile per seller is enforced. |
| AT-04 Listing photo validation | Upload valid, malformed, unsupported, oversized (over 25 MB), missing-alt-text, and maximum-count photo sets to an owned listing; replace a photo. | Valid photos are normalized and stored within limits; invalid sets are rejected; listing eligibility still controls public visibility. |
| AT-05 Application, verification and moderation lifecycle | Submit a whole application as a seller; inspect as seller/public; review and decide as admin on the admin website; separately moderate the listing. Retry decisions and access as non-admin. | Documents/status are private and role-bound; decision and document access are audited; business approval alone does not publish; moderation enforces approved-business eligibility; the seller is notified. |
| AT-06 Enquiry lifecycle and outcome | Submit as Buyer A with an idempotency key; repeat request; read history; access as Buyer B and Seller B; update status as receiving seller through valid and invalid transitions; close with and without an outcome. | One enquiry per accepted idempotent request; owner and receiving seller see only permitted records; invalid transitions, cross-account access and closing without an outcome fail; the buyer sees the outcome but not the value range. |
| AT-07 Nearby market and location privacy | As buyer and as seller, query each supported radius using controlled fixture listings inside/outside bounds, varied stock/expiry/business states, and no-result produce. Save/read/update/delete a location and try from another account. | Counts and rounded distances match eligible listings; unsupported radii/coordinates fail; no exact coordinates are returned; location belongs only to its owner. |
| AT-08 Geocoder and dependency failure | Mock successful, empty, rate-limited, and unavailable geocoder responses; test missing database/catalogue setup. | Valid geocoder results are bounded to five; failures are explicit and safe; missing catalogue returns a clear unavailable error rather than fabricated results. |
| AT-09 PWA and responsive flows | Build the web client; inspect public routes and market/seller/admin states at the viewport widths in Section 4; test offline navigation and API requests. | Install assets and shell fallback work; no private API response is cached; key controls remain usable and offline limitations are clear. |
| AT-10 Migration reproducibility | Apply migrations and seeds to a fresh disposable PostgreSQL instance; apply seeds again; run each rollback script and re-apply; run schema checks and database-backed workflows. | Schema and seed data are reproducible, repeated seeding and rollback/re-apply are safe, and the golden journey can be persisted end to end. |
| AT-11 Password reset | Request a reset for an existing and an unknown email; use the link, reuse it, and use an expired link. | Same response for both emails; the link works once within 30 minutes; all sessions are revoked; reuse and expired links fail. |
| AT-12 Privacy consent and deletion | Sign in as an existing user without consent; accept. Request deletion, request again, cancel, request again; reject without and with a note; request and approve. Sign in afterwards and open the other party's enquiry. | Consent is asked once; one pending request at a time; rejection needs a note and notifies the user; approval anonymises the account, sign-in fails, and the enquiry shows "Deleted user". |
| AT-13 Reports | As a visitor, buyer and seller, report a listing (including your own), report it twice, exceed the hourly limit; as admin dismiss one and take down another; report a rating and uphold it. | Visitors must sign in; own-listing, duplicate-open and over-limit reports fail; take-down archives the listing, closes its reports and notifies the seller without naming the reporter; an upheld rating report hides the rating. |
| AT-14 Ratings | Rate a new enquiry, a responded enquiry twice, edit within and after 30 days, and add a comment; approve and hide comments as admin; build a business up to three ratings. | Only responded/closed enquiries can be rated, once each; edits close after 30 days; comments appear only after approval; the public average appears only from three ratings. |
| AT-15 Drone licence | Apply for drone services and create a drone listing without licence numbers, then with them; approve and publish as admin without and with confirmation; change a number. | Missing numbers and unconfirmed approvals are rejected; confirmation is audited and shows the public badge; changing a number clears the check. |
| AT-16 Buy and sell in one account | As a seller, browse Near me, set a buyer profile and enquire with another business and with your own; as a buyer, switch to seller and apply. | Seller enquiries to other businesses succeed and appear under Sent; own-business enquiry fails with `OWN_LISTING`; the switch keeps buyer abilities and still needs approval. |

## 6. Test Data And Environment Rules

- Use separate synthetic visitor, Buyer A, Buyer B, Seller A, Seller B, and administrator identities. Do not share sessions between roles.
- Use a disposable PostgreSQL database and isolated private/public test storage adapters for integration and end-to-end testing.
- Mock geocoding and email in automated tests; never send fixture or personal locations or addresses to a real provider.
- Use controlled catalogue values and timestamps that make stock, expiry, radius, publication, and the 30-day rating edit window deterministic.
- Keep provider-dependent scenarios explicit. A missing database, mail service, geocoder, or object store is an environment limitation, not a passed feature.
- Never run migrations, seeds, deletion approvals, or destructive test setup against production data.

## 7. Release Gate And Known Limitations

Release candidate acceptance requires:

1. All P0 requirements and applicable P1 requirements pass, including negative authorization/privacy cases.
2. The seller-to-buyer golden journey completes end to end: seller registration with consent; whole application; admin approval and audit; separate listing publication; public discovery; buyer registration, organisation profile and enquiry; seller inbox and notification; closing with an outcome; buyer rating; cross-account denial.
3. API, admin website and app typechecks, tests, lint/build checks, and migration checks pass as listed in [Testing](./testing.md).
4. Responsive, keyboard, accessibility, offline, and PWA checks are recorded, including market-screen verification.
5. The Android APK for the release is built from the same commit as the deployed API and tested on a real phone.
6. Any unrun checks, unavailable provider setup, dependency risks, and open defects are disclosed; an unconfigured capability is not called production-ready.

Current environment (25 November 2026): the API and web app are hosted on Render, the admin website on Vercel, the database on Neon, uploaded images in Cloudinary, and email is sent through Brevo. Android APKs are built with EAS. A disposable database separate from production is still not set up, so database-backed cross-account/E2E flows must not be reported as passed until run in one. The release test on real phones (AGRMA-12) is outstanding. Email verification is not implemented.

Payments, checkout, escrow, lending/credit, fulfilment, delivery/logistics, real-time chat, saved-search alerts, and automated external verification (including automatic SACAA licence lookup) are out of scope. The platform does not guarantee product quality or commercial performance. The Privacy notice, consent and deletion features are technical controls; POPIA compliance still requires separate legal review.
