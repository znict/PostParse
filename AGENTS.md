# AGENTS.md — PostParse

> **Placement:** repo root (`/AGENTS.md`). When Phase 4 starts, drop an identical copy into `mobile/`.
> **Who reads this:** every AI agent (Qoder Quest mode, chat, commit) — before writing any code.
> **Conflict rule:** if a task instruction conflicts with this file, this file wins; surface the conflict instead of guessing.
> **Maintenance:** the project owner updates this file whenever a decision changes. Do not edit it on your own initiative.

---

## 1. Product Snapshot

| Field | Value |
| --- | --- |
| Product name | **PostParse** (formerly LetterLens — the old name must never appear anywhere) |
| One-liner | "Snap any bill. Decode it in seconds." |
| What it does | US consumers photograph a bill or letter — medical bill, parking ticket, IRS/tax notice, HOA letter — and get a plain-English decode: summary, deadlines, required actions, suggested replies. |
| Positioning | **"Not a contract scanner."** PostParse is purpose-built for US consumer bills and government letters, with payer/agency code tables a generic document scanner does not have. |
| Business model | Freemium: **3 free analyses per calendar month** for everyone; **Pro at $4.99/month is WEB-ONLY** (Stripe). The mobile app is free-only in v1 — no purchases (owner decision; RevenueCat removed, §7). |
| Platforms | Responsive web PWA + Flutter mobile app (Android & iOS). One API, one brand, one domain-logic source of truth. |

## 2. Locked Tech Stack

Do not swap, add, or replace any item below without explicit owner approval.

### Web
- **Next.js 16** (App Router) + **React 19** + **TypeScript (strict)**
- **Tailwind CSS 4** + **shadcn/ui** (components in `src/components/ui/`)
- **Motion:** `motion` (import from `motion/react`) — the only web animation library; shadcn component animations via tw-animate-css, never hand-rolled (rules in §11)
- **PWA:** web manifest + service worker (cache name `postparse-v1`) + install prompt
- **Database:** PostgreSQL on **Neon** via **Prisma** — it is plain Postgres over TCP and works unchanged from the VPS; never move Postgres onto the VPS
- **Auth:** Auth.js (NextAuth v5) — email magic links via Resend + Google OAuth (no extra vendor)
- **Payments (WEB ONLY):** **Stripe** Checkout + Customer Portal + webhooks (Checkout only — no card data ever touches our servers). Mobile has no purchases in v1 (§7).
- **Email:** **Resend** (receipts, deadline reminders)
- **Analytics:** **PostHog** (free tier). No external error-tracking service — errors surface in server logs (journald) and in-app error states (Sentry removed by owner decision).
- **File storage:** local private directory on the VPS (`UPLOAD_DIR`, outside the web root); originals are served ONLY via the owner-authenticated streaming route `GET /api/documents/[id]` — no signed URLs, no static serving
- **Hosting:** Cloudflare (DNS + proxy) in front of a Namecheap VPS (Ubuntu) running the Node standalone build behind Apache, managed by systemd (see `deploy/`). Real client IPs are restored by Apache mod_remoteip — see §9. TLS via Let's Encrypt with the Certbot Apache plugin (auto-renew) and HTTP→HTTPS redirect. HTTPS is mandatory: the PWA service worker and camera capture require a secure context.

### Mobile
- **Flutter**, single codebase for Android & iOS
- **Motion:** `flutter_animate` — the only mobile animation library (rules in §11)
- **Auth:** Google sign-in **and** email magic link (new users are created on first successful sign-in — sign-up and sign-in are the same flow). Both end in a short-lived JWT from the `POST /api/auth/mobile` endpoint family, stored in flutter_secure_storage and sent as `Authorization: Bearer`; no session cookies in the app.
- **Firebase** — push notifications via FCM (deadline reminders), only if/when needed
- Talks to the same Next.js API as the web app; no separate mobile backend

## 3. Repository Layout

Next.js app lives at the repo root; the Flutter app is added under `mobile/` in Phase 4.

```
/                              ← repo root = web app
├── AGENTS.md                  ← this file
├── deploy/                    ← VPS deployment (created in Phase 3c)
│   ├── apache.conf            ← Apache vhost: reverse proxy to :3000, TLS termination, gzip, 15 MB body limit, mod_remoteip (real client IPs behind Cloudflare, §9)
│   ├── postparse.service      ← systemd unit (User=postparse, Restart=always, EnvironmentFile=.env)
│   ├── deploy.sh              ← git pull → pnpm install --frozen-lockfile → prisma migrate deploy → build → systemctl restart postparse
│   └── backup.sh              ← nightly encrypted UPLOAD_DIR backup to off-VPS object storage (rclone)
├── src/
│   ├── app/
│   │   ├── page.tsx           ← landing: hero "Snap any bill. Decode it in seconds."
│   │   ├── pricing/           ← plans, Pro $4.99/mo, Stripe checkout entry
│   │   ├── privacy/           ← Privacy Policy (store-listing URL; discloses ALL processors incl. the LLM provider receiving document text, §9; no HIPAA claims)
│   │   ├── terms/             ← Terms of Use (informational-only clause, auto-renewal, refunds per store policy)
│   │   ├── app/               ← authed area: dashboard, history, upload, results
│   │   │   ├── analysis/[id]/ ← single decode result page
│   │   │   └── auth/mobile/   ← magic-link handoff page: opens the app via deep link, falls back to web sign-in
│   │   └── api/
│   │       ├── auth/mobile/route.ts            ← POST: Google ID token → short-lived JWT
│   │       ├── auth/mobile/email-link/route.ts ← POST: send magic-link email (rate-limited, no account enumeration)
│   │       ├── auth/mobile/verify/route.ts     ← POST: one-time email token → short-lived JWT
│   │       ├── analyze/route.ts
│   │       ├── analyze/anonymous/route.ts  ← POST: 1 free anonymous analysis per real IP per day (§9; Turnstile; 24 h purge)
│   │       ├── history/route.ts
│   │       ├── analysis/[id]/route.ts
│   │       ├── analysis/[id]/calendar.ics/route.ts ← deadline export: all-day events + 7 d/1 d alarms + caveat
│   │       ├── documents/[id]/route.ts    ← GET streams the original from UPLOAD_DIR (owner-only); DELETE removes file + derived rows
│   │       ├── account/route.ts           ← DELETE: full account deletion (web subscribers cancel via Stripe Portal first)
│   │       ├── account/export/route.ts    ← GET: JSON data export (backs the privacy-policy promise)
│   │       ├── usage/route.ts
│   │       ├── reminders/cron/route.ts
│   │       └── stripe/{checkout,portal,webhook}/route.ts
│   ├── components/
│   │   ├── ui/                ← shadcn/ui primitives (generated; rarely hand-edited)
│   │   ├── postparse/         ← all PostParse-specific components
│   │   └── motion/            ← shared motion primitives: FadeIn, Stagger, PageTransition (§11)
│   ├── lib/
│   │   ├── postparse/         ← analysis pipeline, doc-type detection, code lookup tables
│   │   │   └── codes/         ← medical.ts, tax.ts, parking.ts (each entry cites a source URL)
│   │   ├── db.ts              ← Prisma client singleton
│   │   ├── stripe.ts
│   │   └── auth.ts
│   └── prisma/
│       ├── schema.prisma
│       ├── migrations/
│       └── seed.ts
├── public/
├── .env.example               ← every env var documented (see §12)
└── mobile/                    ← Flutter app (Phase 4+)
    ├── AGENTS.md              ← copy of this file
    ├── pubspec.yaml
    └── lib/
        ├── main.dart
        ├── core/              ← config, theme (brand tokens), app_motion.dart (§11), api client, storage
        │   └── widgets/       ← shared motion primitives: AppFadeIn, AppStagger, AppSkeleton, PressableScale (§11)
        ├── features/          ← capture / results / history / usage-limit / settings
        │   └── <feature>/{data,domain,presentation}/
        └── shared/            ← shared widgets
```

If a demo/prototype already exists in the repo, treat its `src/lib/postparse/` and `src/components/postparse/` code as the baseline: improve it, never silently delete or rewrite it.

## 4. Naming, Brand & Copy Rules

- Product name is **PostParse** in all UI, code, emails, package names, and docs. NEVER write "LetterLens".
- **Client-side persistence keys** always use the `postparse_` prefix (e.g. `postparse_usage`, `postparse_install_dismissed`).
- **Service worker cache** is `postparse-v1`; bump to `v2`, `v3`, … when cached assets change, and delete old caches on `activate`. Never rename the pattern.
- **Brand colors:** primary teal `#0d9488` → `#0f766e` (gradient), accent amber `#fbbf24`. Define them as design tokens (Tailwind theme / Flutter `ThemeData`) — never inline hex values in components. Do not introduce new hues.
- **Copy voice:** plain US English, second person, short sentences. Hero is verbatim: "Snap any bill. Decode it in seconds."
- **Formats:** currency USD only (`$4.99`); dates `MM/DD/YYYY`; deadline countdowns as "12 days left".
- **Required disclaimer** visible on every results screen: PostParse is not legal, medical, or tax advice.
- **Language:** all agent responses, code comments, commit messages, and documentation are in US English. All user-facing copy is US English (per this section).
- Never ship placeholder copy (lorem ipsum, TODO, "XXX") to users.

## 5. Domain Knowledge — the Moat (do not lose it)

This US-specific document intelligence is PostParse's differentiator. It lives as lookup tables in `src/lib/postparse/codes/`.

**Code libraries already validated in the demo (keep them):**
- **Medical:** X12 CARC denial codes — e.g. **CO-45** ("charge exceeds fee schedule / maximum allowable"), **CO-16** ("claim lacks information or has a submission error"). Full table in `codes/medical.ts`.
- **Tax:** IRS notice codes — e.g. **CP2000** (unreported/mismatched income; response due by the date printed on the notice, typically 30 days). Approved reference sources: the IRS CP2000 notice page and IRS Topic 652.
- **Parking:** NYC DOF violation codes and hearing/plead windows (source: NYC Department of Finance). Demo reference table in `codes/parking.ts`.
- **Appeal clocks used in the demo:** 180 days (typical commercial-insurer appeal window) and 30 days (CP2000-style responses). Appeal windows run from the date the user RECEIVED the document (ACA internal appeals: 180 days from receipt), not the printed notice date — see rule 4 below. Statutory response windows (e.g. CP2000) run from the printed notice date.
- **Coverage & patient billing rights:** Healthcare.gov pages (approved source for general coverage/billing explanations).

**Accuracy rules (hard requirements):**
1. Every code, amount, and deadline shown to a user must trace to (a) the uploaded document itself — quote the exact snippet as `source` — or (b) a lookup-table entry that carries a source-URL comment.
2. The LLM must never invent codes, statutes, deadlines, or amounts. Unknown value → `null` + `confidence: "low"` + a "verify on your original letter" hint.
3. Deadline displays always show their derivation ("Notice dated 11/02/2026 + 30 days" or "Received 11/20/2026 + 180 days").
4. Appeal deadlines use `Document.receivedAt` ("When did you receive this?" — asked at upload, prefilled with the upload date, editable later). When `receivedAt` is missing, NEVER show one confident date: show a labeled range — "earliest possible" (notice date + window) and "if received today" (today + window) — plus the verify hint. A false "deadline passed" for a still-valid appeal is the worst failure this app can produce.

## 6. Data Model (Prisma)

Implement exactly this shape (adjust field types as needed, keep the entities):

- **User** — `id`, unique `email`, optional `name`, `createdAt`
- **Document** — `id`, `userId`, `type` (`medical_bill | parking_ticket | tax_notice | hoa_letter | unknown`), `fileUrl`, `mimeType`, `sizeBytes`, `receivedAt` (DateTime, nullable — when the user received the notice; set at upload, editable later; powers §5 rule 4), `createdAt` — `fileUrl` stores the server-side path inside `UPLOAD_DIR`, never a public URL
- **Analysis** — `id`, `documentId`, `userId`, `summary` (Json), `deadlines` (Json: `[{ label, date, source, daysLeft, basis }]` — `basis` ∈ `received_date | notice_date | estimate_range`), `actions` (Json: `[{ step, howTo, urgency }]`), `replies` (Json: `[{ scenario, draftText }]`), `model`, `inputTokens`, `outputTokens`, `createdAt`
- **Subscription** — `id`, unique `userId`, unique `stripeCustomerId`, unique `stripeSubscriptionId`, `status` (`active | trialing | past_due | canceled | none`), `plan` (`free | pro`), `currentPeriodEnd` — web-only (Stripe); the mobile app has no purchases in v1 (§7)
- **Usage** — `id`, `userId`, `period` (month bucket `"YYYY-MM"`), `count`, with a unique constraint on `(userId, period)` — this powers the 3-free-analyses-per-month limit
- **MobileAuthTokens** — `id`, `email`, `tokenHash` (SHA-256 of the one-time token — the raw token is NEVER stored), `expiresAt`, `usedAt`, `createdAt` — single-use email magic-link tokens for mobile sign-in/sign-up
- **AnonymousUsage** — `id`, `ipHash` (SHA-256 of the REAL client IP — never the raw IP), `period` (day bucket `"YYYY-MM-DD"`), `count`, unique on `(ipHash, period)` — enforces the 1-per-day anonymous analysis limit (§9); survives restarts, unlike the in-memory limiter

Every Prisma change ships with a migration (`prisma migrate dev --name <change>`) and an updated `seed.ts`.

## 7. API Design Rules

All routes under `src/app/api/*`, Node runtime. Auth-gated unless explicitly public.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/analyze` | Upload + analyze. Enforce auth, file limits, monthly quota (atomic check-and-increment BEFORE any LLM spend), and per-IP rate limiting. |
| GET | `/api/history` | Paginated list of the user's analyses. |
| GET | `/api/analysis/[id]` | Single analysis (owner-only access). |
| GET | `/api/documents/[id]` | Streams the user's original document from `UPLOAD_DIR`. Owner-only, `cache-control: no-store`, `Content-Disposition: inline`. The ONLY way file contents leave the server. |
| GET | `/api/usage` | Current month usage + plan + quota. |
| POST | `/api/stripe/checkout` | Create a Checkout session for Pro ($4.99/mo). |
| POST | `/api/stripe/portal` | Customer Portal session. |
| POST | `/api/stripe/webhook` | Signature-verified; handles `checkout.session.completed`, `customer.subscription.updated|deleted`, `invoice.payment_failed`. Stripe webhooks are the ONLY source of truth for subscription state. |
| POST | `/api/auth/mobile` | Mobile sign-in exchange: Google ID token (audience check must accept the web, Android, AND iOS Google client IDs) → short-lived JWT signed with `AUTH_SECRET`. Public; Google-verified tokens only. |
| POST | `/api/auth/mobile/email-link` | Send a magic-link email for mobile sign-in/sign-up. Rate-limited per email AND per IP; ALWAYS responds with the same generic success — never reveal whether an account exists. |
| POST | `/api/auth/mobile/verify` | Exchange a single-use email token (10-minute TTL, SHA-256-hashed in `MobileAuthTokens`) for the same JWT. Creates the User on first sign-in. |
| POST | `/api/analyze/anonymous` | Free anonymous first analysis. Not auth-gated but limited to 1 per real client IP per day via `AnonymousUsage` + Cloudflare Turnstile; same file limits; nothing persisted beyond 24 h; full result shown, save/export/second document gated behind sign-up. |
| DELETE | `/api/documents/[id]` | Owner-only. Removes the stored file, the Document, and derived Analyses; KEEPS the Usage ledger row (no quota refund — upload/delete loops must not become an unlimited free tier). |
| DELETE | `/api/account` | Full account deletion: purges documents (files included), analyses, usage, and subscription rows. If the user has an active web subscription, the UI directs them to the Stripe Customer Portal to cancel — deletion itself does not auto-cancel Stripe billing. |
| GET | `/api/account/export` | JSON export of the user's data (document metadata + analyses) — backs the privacy-policy promise. |
| GET | `/api/analysis/[id]/calendar.ics` | ICS export of the analysis's deadlines: all-day events, alarms at 7 days and 1 day, description carries the "computed estimate — confirm with the issuer" caveat. |
| POST | `/api/reminders/cron` | Scan upcoming deadlines, send Resend reminder emails. Must reject requests without `Authorization: Bearer CRON_SECRET`; triggered by the system crontab (see `deploy/`). |

**Conventions:**
- Success responses: `{ data: ... }`. Errors: `{ error: { code, message } }` with codes `UNAUTHENTICATED`, `QUOTA_EXCEEDED`, `RATE_LIMITED`, `FILE_TOO_LARGE`, `UNSUPPORTED_MEDIA`, `ANALYSIS_FAILED`, `STRIPE_ERROR`.
- Money math in integer cents; never floats.
- The free-tier limit (3/month) is enforced server-side and atomically (Prisma transaction on the `Usage` table) — client-side checks are UX only.
- Rate limiting keys on the REAL client IP: behind Cloudflare, Apache restores it via mod_remoteip (`RemoteIPHeader CF-Connecting-IP`, trusted proxies = published Cloudflare ranges ONLY) — the app must never read raw forwarding headers itself (spoofable). The in-memory limiter stays acceptable for authenticated routes (resets on restart, fine at this scale); the anonymous 1/day limit uses the `AnonymousUsage` Postgres table so it survives restarts.
- Mobile auth: route protection accepts EITHER the Auth.js web session cookie OR the mobile bearer JWT. Web cookie behavior must never change when mobile auth evolves. Google and email flows produce the identical JWT.
- Deletion: per-document DELETE keeps the Usage ledger (no quota refund); account DELETE is irreversible, runs within the §9 window, and the UI must say store subscriptions are cancelled in the store, not here. Data export ships with it.
- Calendar: the results UI offers the .ics download AND Google Calendar / Outlook deep links; both carry the computed-estimate caveat.
- Mobile monetization: the mobile app ships FREE-ONLY in v1 — no purchase code, no paywall purchase flow, no external purchase links (owner decision; RevenueCat removed). `QUOTA_EXCEEDED` opens an informational "monthly limit reached" screen (usage + reset date). Linking mobile to Stripe Checkout violates App Store / Play policy anyway; a mobile paid tier requires a fresh owner decision plus a platform-IAP design.

## 8. AI Analysis Pipeline Rules

- The model comes from `LLM_MODEL` (default `gemini-3.5-flash-lite`); never hardcode a model ID. Log the model name + input/output token counts on every Analysis row.
- Use a **vision-capable LLM**; input is the original photo/PDF page, not OCR text alone.
- Request structured output (`responseSchema` / JSON mode) in addition to the zod validation below. Retry with exponential backoff on 429/503, then fail gracefully with `ANALYSIS_FAILED`.
- Output must be **strict JSON** matching the Analysis shape; validate with **zod**. On validation failure, retry once, then fail gracefully with `ANALYSIS_FAILED`.
- Every extracted field carries `source`: a short verbatim quote from the document.
- Missing data → `null` + `confidence: "low"`. Never guess.
- Normalize detected codes against the tables in `src/lib/postparse/codes/` (uppercase match).
- Compute `daysLeft` server-side from `Document.receivedAt` when present; when it is missing, follow §5 rule 4 (labeled range, never a single confident date). Anonymous analyses may use a cheaper vision model via `LLM_MODEL_ANON` (config only, falls back to `LLM_MODEL`).
- Never include document contents or user PII in PostHog events, server logs, or URLs.

## 9. Security, Privacy & Compliance

- Upload limits: max 10 MB; mime whitelist `image/jpeg`, `image/png`, `image/heic`, `application/pdf`.
- Strip EXIF metadata (including GPS) server-side before storing originals.
- Originals live in a **private** directory on the VPS (`UPLOAD_DIR`), never under `public/`; they leave the server only through `GET /api/documents/[id]` (owner-only).
- Account deletion (`DELETE /api/account`) purges documents, analyses, and stored files within 30 days; per-document deletion via `DELETE /api/documents/[id]`; users can export their data via `GET /api/account/export`.
- Rate limits: `/api/analyze` at 10/hour per IP on top of the monthly quota.
- **Cloudflare (real IPs):** with Cloudflare proxying the site, Apache loads `mod_remoteip` with `RemoteIPHeader CF-Connecting-IP` and `RemoteIPTrustedProxy` set ONLY to Cloudflare's published ranges; ufw restricts port 443 to those ranges so a direct origin hit cannot spoof headers. Set a cache-bypass rule for `/api/*` in the Cloudflare dashboard (a cached authenticated API response is a data leak) and exclude `/api/health` from rate limits so uptime checks never trip them.
- **Anonymous analysis:** max 1 per real client IP per day (`AnonymousUsage`), Cloudflare Turnstile on the form, same 10 MB/mime limits, result rows purged after 24 hours by a scheduled job, nothing beyond aggregate counters in PostHog. The privacy policy must disclose anonymous processing.
- **Mobile magic-link tokens:** single-use, 10-minute TTL, stored only as SHA-256 hashes; the email-link endpoint is rate-limited per email and per IP and always returns a generic response (no account enumeration); handoff to the app uses the `postparse://auth?token=…` custom scheme now, upgrading to Android App Links / iOS Universal Links once release fingerprints and the Apple Team ID exist.
- No PHI/PII in logs or analytics: never log document contents, user emails, or full request URLs with identifiers.
- Secrets only in environment variables; `.env*` is git-ignored; keep `.env.example` current. If a secret leaks, report to the owner immediately.
- Stripe Checkout only — the server never touches raw card data (keeps us in PCI SAQ-A).
- **VPS hardening:** ufw allows only 22/80/443; SSH key-only auth (password login disabled); unattended-upgrades enabled; the app runs as a non-root user via systemd.
- **Backups:** nightly encrypted backup of `UPLOAD_DIR` to off-VPS object storage (rclone → S3-compatible, e.g. Backblaze B2); account deletion purges backups within the same 30-day window; the database is covered by Neon point-in-time restore. Rehearse one full restore before launch.

## 10. Build Roadmap — Work Strictly In This Order

Complete one phase fully (including its acceptance criteria) before starting the next.

**Phase 1a — Web scaffold + folder structure.** Fresh Next.js 16 + React 19 + TS (strict) app; Tailwind 4 + shadcn/ui init; folder skeleton exactly per §3; ESLint + Prettier; `.env.example`. Accept: `pnpm dev` serves a placeholder landing; `pnpm build` green.

**Phase 1b — Database.** Neon connection + Prisma; schema per §6; first migration + seed. Accept: `prisma migrate dev` applies cleanly and `prisma studio` shows all five tables; seed inserts one demo user.

**Phase 2 — Web frontend, UI & UX.** Production landing (hero verbatim, "Not a contract scanner." differentiator cards, pricing), auth flow, dashboard, upload (camera + file), results page (Summary / Deadlines / Actions / Suggested replies), usage meter, PWA manifest + service worker `postparse-v1` + install prompt. Brand tokens per §4. Accept: responsive at 375 / 768 / 1280 px, PWA installs, no hydration errors, no new console errors.

**Phase 3 — Web backend & API.** All routes per §7 with auth, zod-validated LLM pipeline (§8), atomic quota enforcement, Stripe checkout/portal/webhook, Resend emails (receipt + deadline reminder cron), PostHog wired. Accept: 4th free analysis in a month returns `QUOTA_EXCEEDED`; webhook flips subscription status end-to-end in Stripe test mode; every route returns the typed error envelope.

**Phase 3c — VPS production deploy.** Create `deploy/` per §3; provision the Ubuntu VPS (ufw, SSH keys, non-root user, Node LTS, Apache2 with mod_proxy, Certbot with the Apache plugin); point the domain A record at the VPS IP; install the systemd service; set up the nightly backup job and the crontab entry that POSTs `/api/reminders/cron` with `Authorization: Bearer CRON_SECRET` (2 AM America/New_York); deploy using `prisma migrate deploy` (never `migrate dev`). If the VPS has only 2 GB RAM, build on a dev machine and rsync the standalone output (or add a 2 GB swap file). Accept: site serves over HTTPS; survives reboot; one restore-from-backup rehearsed; the cron reminder email fires; the Stripe dashboard webhook destination exists for `https://<domain>/api/stripe/webhook` and `STRIPE_WEBHOOK_SECRET` is swapped to the dashboard `whsec_` value.

**Phase 3d — Trust, compliance & correctness (pre-launch blockers — complete before ANY store submission; may run in parallel with Phase 7).** Create `/privacy` and `/terms` per §3 (disclose every processor: Google sign-in, Resend, Stripe (web payments), and the LLM provider that receives document text; no HIPAA claims; effective date); add the "what we collect" disclosure to the sign-in screen; implement the §7 deletion + export endpoints with UI (confirmation dialog + "cancel in the store" copy); add `Document.receivedAt` capture at upload + §5 rule 4 range display (migration required); apply the §9 Cloudflare real-IP setup (mod_remoteip, ufw 443 restriction, /api/* cache-bypass) and verify access logs show visitor IPs; add the calendar .ics route + deep links. Accept: both legal pages live; delete and export verified end-to-end; a notice dated >180 days ago with receivedAt = today shows a LIVE deadline instead of "deadline passed"; the access log shows a visitor IP, not a Cloudflare IP; the .ics opens in Google Calendar with both alarms.

**Phase 3e — Anonymous first analysis (after 3d's Cloudflare work).** `POST /api/analyze/anonymous` per §7/§9 (Turnstile, 1/day/IP, 24 h purge job), read-only results screen, sign-up CTA gating save/export/second document; `/privacy` updated for anonymous processing. Accept: a second same-day attempt is rejected with a friendly limit message; no anonymous rows survive 24 h (purge verified); spoofing `CF-Connecting-IP` from outside Cloudflare does NOT bypass the limit.

**Phase 4 — Flutter scaffold + folder structure.** `flutter create` under `mobile/`; feature-first layout per §3; brand tokens stubbed. Accept: `flutter run` shows a placeholder shell; `flutter analyze` clean.

**Phase 5 — pubspec.yaml + package manifest.** Complete manifest with pinned versions; every dependency gets a one-line comment explaining why it exists (HTTP client, state management, routing, image capture, secure storage, FCM, serialization). Accept: `flutter pub get` resolves with no conflicts.

**Phase 6 — Mobile design, UI & UX.** Screens: capture, preview/confirm, decode progress, results, history, paywall, settings — same brand tokens and copy as web. Accept: `flutter analyze` clean; runs on Android emulator and iOS simulator; visual match to the web brand.

**Phase 7 — App ↔ API integration.** Auth (Google sign-in AND email magic-link sign-in — both end in the same bearer JWT per §7; a new email user's account is created on first successful sign-in), multipart upload → analyze → results, history sync, usage display (mobile is free-only per §7 — no purchase flow), account deletion + per-document delete wired to the §7 endpoints (Apple guideline 5.1.1(v) requirement), the receivedAt "When did you receive this?" input on the capture screen, calendar-export buttons on results. FCM push is deferred to the §10 backlog — do not build it here. Accept: end-to-end on a real device for BOTH sign-in methods — photo in, JSON decode out, identical to web results; a fresh email user is created on first magic-link sign-in; `QUOTA_EXCEEDED` opens the informational "monthly limit reached" screen (usage count + reset date, no purchase actions — mobile is free-only per §7); account deletion clears data and shows the "cancel in the store" notice; offline/error states designed, not crashed.

**Backlog — v1.1 (do NOT build without owner approval):** case grouping (a medical episode = bill + EOB + denial letter; needs a new model + merge/split UX — cheap approximation available now: a free-text tag field on documents); a mobile paid tier via platform IAP (RevenueCat was removed — needs a fresh owner decision + store-compliant IAP design); FCM push reminders; Android App Links / iOS Universal Links upgrade for the mobile magic link (needs release fingerprints + Apple Team ID — lands with the release phase).

After each phase, print a short summary: files created/changed and how to test.

## 11. Motion & Visual Language (every UI change, web + mobile)

Feel: calm fintech (Linear / Wise). PostParse is a trust product — motion informs, never decorates. The "wow" lives in two signature moments (the processing scan and the results reveal); everything else stays quiet.

- **Tokens only — never hardcode durations or curves in screens.** Durations: fast 150 ms, base 250 ms, slow 400 ms, reveal 600 ms; stagger step 60 ms. Easings: ease-out-expo for entrances; gentle spring (damping ratio ≈ 0.8, stiffness ≈ 250) for interactive elements. Motion tokens extend the brand tokens in §4.
- **Where tokens and primitives live:** web — CSS vars in `@theme` in `app/globals.css`, primitives in `components/motion/` (FadeIn, Stagger, PageTransition); mobile — `lib/core/theme/app_motion.dart` plus `lib/core/widgets/` (AppFadeIn, AppStagger, AppSkeleton, PressableScale); mobile haptics only through the wrapper in `lib/core/utils/haptics.dart`.
- **One library per platform** (locked in §2): web `motion` (import from `motion/react`) + tw-animate-css for shadcn components — never hand-roll shadcn animations; mobile `flutter_animate`. No other animation dependency without owner approval.
- **Animate `transform` / `opacity` only** (measured height is allowed for expand/collapse); never `top`/`left`/`width`. Entrance animations introduce zero layout shift (reserve space), never delay interactivity, and touch targets stay ≥ 44 × 44.
- **Reduced motion is mandatory:** web — `useReducedMotion()` per component plus a global `@media (prefers-reduced-motion: reduce)` safety net; mobile — `MediaQuery.disableAnimations`. Reduced-motion users always see final states instantly, with nothing missing.
- **Never loop animations on content the user must read.** Attention pulses: max 2, then stop. Deadline urgency is color-coded (overdue = danger rail, due ≤ 7 days = warning), never flashing.
- **`/privacy` and `/terms` carry zero animation** — readable and printable.
- **Skeletons, never spinners,** for lists and initial loads.
- **Haptics (mobile):** selectionClick on toggles, lightImpact on confirmations, mediumImpact on success moments — via the centralized wrapper only.
- **Every new screen** (including Phase 3e and all mobile work) uses the shared tokens and primitives. The canonical guide is `docs/MOTION.md` — create it from this section if it does not exist.
- **After visual changes that add static assets:** bump the PWA service worker cache name per §4.

---

## 12. Environment Variables (`.env.example` must list all of these)

```
DATABASE_URL=                    # Neon pooled connection string
DIRECT_URL=                      # Neon direct connection (migrations)
AUTH_SECRET=                     # Auth.js
AUTH_URL=                        # canonical origin, e.g. https://postparse.app — required for Auth.js v5 behind the Apache reverse proxy
AUTH_TRUST_HOST=true             # required behind the reverse proxy
AUTH_GOOGLE_ID=                  # Google OAuth client ID
AUTH_GOOGLE_SECRET=              # Google OAuth client secret
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=        # price ID for $4.99/mo
RESEND_API_KEY=
EMAIL_FROM="PostParse <hello@postparse.app>"
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
LLM_API_KEY=                     # vision-capable model provider — use the PAID tier (free tier may use your data; paid does not)
LLM_MODEL=gemini-3.5-flash-lite  # model ID; config only, never hardcoded (§8)
LLM_MODEL_ANON=                  # optional cheaper vision model for anonymous analyses (§8); falls back to LLM_MODEL
NEXT_PUBLIC_TURNSTILE_SITE_KEY=  # Cloudflare Turnstile widget on the anonymous analysis form (public)
TURNSTILE_SECRET_KEY=            # Turnstile server-side verification
UPLOAD_DIR=                      # VPS private uploads directory, e.g. /var/lib/postparse/uploads
CRON_SECRET=                     # Bearer token; /api/reminders/cron must reject requests without it
```

Only `NEXT_PUBLIC_*` values that are safe to expose may be public. Never bake publishable-vs-secret distinctions wrong.

## 13. Definition of Done — Every Task

- Web: `lint`, `tsc --noEmit`, and `next build` all pass. Mobile: `flutter analyze` and `flutter test` pass.
- No `any` types, no `eslint-disable` without a justification comment, no `console.log`, no commented-out dead code, no unused imports.
- No hydration mismatches; no new console errors.
- Responsive at 375 / 768 / 1280 px (web work).
- UI changes follow §11 (Motion & Visual Language): shared tokens/primitives, reduced-motion paths verified, no hardcoded durations or curves.
- All user-facing strings match §4 (brand voice, USD, MM/DD/YYYY); no placeholder copy.
- New env vars added to `.env.example`; schema changes include migration + seed update.
- Changes stay within the current phase's scope.
- Final message lists files changed and how to verify.

## 14. Never Do These

1. Never write "LetterLens" anywhere.
2. Never rename `postparse_*` keys or the service-worker cache pattern without a written migration plan for existing users.
3. Never invent US codes, statutes, deadlines, or amounts (see §5).
4. Never add a third-party service outside the locked stack (§2) without owner approval.
5. Never store or log card data, secrets, PHI, or document contents.
6. Never let `/api/analyze` run without the server-side quota check.
7. Never block the UI during analysis — show progress states (uploading → reading → decoding → done).
8. Never edit `src/components/ui/*` shadcn primitives by hand; compose them in `src/components/postparse/*` instead.
9. Never hardcode the LLM model ID or provider endpoints — they come from `LLM_MODEL` and env config (§8, §12).
10. Never serve original documents from `public/` or any static path — only via `GET /api/documents/[id]` (owner-only).
11. Never compute appeal or response deadlines from the printed notice date alone — use `Document.receivedAt`, or show a labeled range when it is missing (§5 rule 4).
12. Never key rate limits on an unverified client IP, and never let Cloudflare cache `/api/*` (§9).
13. Never hardcode animation durations or curves in screens, and never add an animation library outside §11.
