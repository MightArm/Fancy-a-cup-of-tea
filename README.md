# یه چای مهمونمون کن ☕

A Persian-first, RTL single-page site for a small independent translation team. The site explains the team and its sample books, collects optional support details, and walks through a **clearly labelled demo payment** until a real gateway adapter is configured.

> **Important:** the project ships in `PAYMENT_MODE=demo`. It never contacts a bank, never asks for card data, and never marks a demo result as a real paid donation. Real payments fail closed until an adapter is implemented in `server/payments/`.

---

## Stack

- Vite 6, React 19, TypeScript 5.8
- Tailwind CSS 4 with custom design tokens in `src/index.css`
- Express 5 on Node 24
- Node's built-in `node:sqlite` (`DatabaseSync`) for persistence
- Self-hosted Vazirmatn woff2 files in `public/fonts/`
- No UI component library, icon library, animation library, or CSS framework beyond Tailwind

Node **24 or newer** is required because the server uses `node:sqlite`.

---

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open <http://localhost:3006>. The dev server uses Vite middleware, so HMR and the API run from the same origin.

The first start creates `data/donations.db`. The folder is gitignored.

If npm 12 reports that esbuild install scripts were blocked, approve them once and rebuild the binary:

```bash
npm install-scripts approve esbuild
npm rebuild esbuild
```

The repository already lists both esbuild versions under `allowScripts` in `package.json`, so a fresh install on this setup should not need the approval again.

### Useful commands

```bash
npm run typecheck   # client + server TypeScript, no emit
npm run lint        # currently aliases typecheck
npm run build       # client -> dist/, server -> server-dist/
npm start           # production server from server-dist/, requires a build
npm run messages -- list pending
```

`npm start` is a small launcher (`scripts/start.mjs`) that sets `NODE_ENV=production` before importing the compiled server. This keeps Vite out of the production runtime.

---

## Project layout

```
src/
  App.tsx                 landing + /demo-payment/:id + /donation/:id routes
  components/
    layout/               Header, Footer, PaymentShell
    sections/             Hero, Books, About, Donation, SupporterMessages, Contact
    donation/             amount cards, custom amount, form, review/summary
    ui/                   Icon, Button, FormField, Logo, SectionHeading
  content/
    site.ts               Persian copy, nav, contact links, section text
    books.ts              sample books and cover variants
    team.ts               sample team slots
  hooks/                  reduced motion, reveal-on-scroll, active section, payment mode
  lib/                    API client, Persian formatting, validation, class merge
  pages/                  DemoCheckout, PaymentResult
  index.css               fonts, tokens, base RTL styles, reduced-motion rules
server/
  index.ts                HTTP server and graceful shutdown
  app.ts                  Express setup, security headers, Vite/static serving
  db.ts                   SQLite schema and all persistence/state transitions
  validation.ts           server-side body validation and plain-text sanitizing
  rateLimit.ts            small in-memory rate limiter
  routes/                 donations, messages, payment callback
  payments/               gateway contract, demo adapter, fail-closed selector
  admin.ts                CLI for moderation and donation inspection
shared/
  donation.ts             categories, amounts, limits, shared validation
  types.ts                API DTOs and donation/payment statuses
scripts/
  start.mjs               production launcher
  smoke-paid.mjs          core paid/message invariants against a throwaway DB
  smoke-http.mjs          HTTP API/static smoke test against a running server
  qa-browser.mjs          headless Edge/CDP responsive and end-to-end QA
  og-card.html            source used to render public/og.png
public/
  fonts/                  Vazirmatn Arabic/Latin/Latin-ext woff2
  favicon.svg
  og.png                  1200×630 social card
```

---

## Where to change amounts and copy

All four donation options and the custom amount limits live in **`shared/donation.ts`**:

```ts
DONATION_CATEGORIES = [
  {id: 'sugar', amountToman: 20_000, ...},
  {id: 'tea',  amountToman: 50_000, ...},
  {id: 'cake', amountToman: 100_000, ...},
  {id: 'book', amountToman: 250_000, ...},
]
CUSTOM_AMOUNT = {min: 10_000, max: 5_000_000, step: 5_000}
```

The server imports the same file. A category amount is always resolved on the server; a browser-supplied `amountToman` is ignored. Custom amounts are validated again on the server.

Persian site copy and section text live in **`src/content/site.ts`**. Sample book data is in **`src/content/books.ts`**, and team slots are in **`src/content/team.ts`**.

### Placeholders that must be replaced before launch

Everything below is intentionally marked as a sample in the UI:

- **Books:** four invented sample titles/authors/statuses. Replace `src/content/books.ts` with real books, or remove the sample entries. Real cover images can be supplied through `cover.image` (the generated SVG cover remains the fallback).
- **Team:** role-only cards with no names, photos, or biographies. Replace `src/content/team.ts`.
- **Contact links:** `https://t.me/`, `https://www.instagram.com/`, and `mailto:hello@example.com` are placeholders and are labelled «نمونه» in the UI. Replace `contactLinks` in `src/content/site.ts`.
- **About copy:** `about.placeholderNote` explicitly says the text is a placeholder.
- **Social image:** `public/og.png` is a generated brand card. Regenerate it after changing the brand, or replace it with final artwork.
- **SEO:** `index.html` has no canonical URL because the production domain is not known. Add `<link rel="canonical" href="https://YOUR-DOMAIN/">` and use an absolute `og:image` / `twitter:image` URL when the domain is final.
- **Demo payment:** see the next section.

Do not present sample books, authors, team members, dates, credentials, or contact details as real.

---

## Payment architecture

### Default: demo mode

`PAYMENT_MODE=demo` selects `server/payments/demo.ts`. It redirects to an internal `/demo-payment/:id` page. Completing that page stores status **`demo`**, not `paid`. Demo results:

- never move money,
- never create a supporter message,
- never appear in the public supporter messages,
- are labelled «آزمایشی» / «حالت نمایشی» in the UI.

### Live mode is intentionally fail-closed

`PAYMENT_MODE=live` calls `getPaymentGateway()` in `server/payments/index.ts`. No live adapter is registered, so it returns `null` and donation creation responds with `503`. There is no code path that fakes a successful payment.

### Adding a real gateway

1. Implement the `PaymentGateway` interface in `server/payments/types.ts` with a new file in `server/payments/`.
2. Read secrets only from `process.env` on the server. Never use a `VITE_` prefix for secrets; Vite exposes those to the browser.
3. `createPayment()` must return a redirect URL and a unique, searchable `reference`.
4. `verifyPayment()` must call the gateway's server API and return:
   - `verified: true`,
   - the same `reference`,
   - the verified `amountToman`,
   - optionally `failureConfirmed: true` only when the gateway definitively confirms failure/cancellation.
5. Register the adapter in `getPaymentGateway()`.
6. Set `PAYMENT_MODE=live`, `PUBLIC_SITE_URL`, and provider credentials in `.env`.
7. Use HTTPS in production and configure the provider callback to:
   `${PUBLIC_SITE_URL}/api/payments/callback/<provider-id>`

The callback handler accepts GET and `application/x-www-form-urlencoded`/JSON POSTs, verifies server-side, and compares the verified amount with the stored amount. A callback without a matching stored reference is rejected. A verified amount mismatch marks the donation `failed`. A non-verified or ambiguous response leaves a pending donation pending rather than trusting URL parameters. **Returning to the site is never proof of payment.**

### Data and statuses

- `pending` → waiting for payment
- `paid` → server-verified real payment
- `failed` → failed or verified amount mismatch
- `canceled` → user canceled
- `demo` → simulated result; never a real donation

Card numbers, CVV, and bank passwords are never requested, transmitted, or stored by this application. Any card entry must happen on the gateway's own page.

### Server-side controls

- Validation and amount authority are in `server/validation.ts` and `shared/donation.ts`.
- Donations are persisted in SQLite with `payment_mode`, `payment_provider`, `payment_reference`, timestamps, and status.
- Supporter name/message are stored separately from payment verification data in `donation_supporters`.
- Public messages are a separate, moderated snapshot in `supporter_messages`.
- Mutating same-origin API calls are checked against the `Origin` header; gateway callbacks are exempt because they are authenticated by server-side verification.
- A small in-memory rate limiter protects donation creation, reads, actions, messages, and callbacks. It is per-process; use Redis or a gateway/WAF for multi-instance deployments.
- Security headers include CSP in production, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and HSTS when `PUBLIC_SITE_URL` is HTTPS.

---

## Supporter messages and moderation

A public message is created only when **all** of these are true:

1. the donation status is `paid` (server-verified),
2. the supporter explicitly enabled `publishConsent`,
3. a non-empty message exists,
4. an administrator approves the message.

Messages are plain text. The server normalizes and strips control/format characters, and React escapes output. No HTML is accepted.

Moderation CLI:

```bash
npm run messages -- list pending
npm run messages -- list approved
npm run messages -- list all
npm run messages -- approve <id>
npm run messages -- reject <id>
npm run messages -- remove <id>
npm run messages -- donations
npm run messages -- donations paid
```

Approving a message is refused if its donation is not `paid`. The public endpoint returns only approved messages from paid donations; it also enforces a `limit` between 1 and 30 (default 12).

For production, run the CLI against the same `DATABASE_PATH` as the server.

---

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | readiness and active payment mode |
| `POST` | `/api/donations` | create a donation and payment session |
| `GET` | `/api/donations/:id` | public-safe donation status |
| `POST` | `/api/donations/:id/demo-complete` | demo only; status becomes `demo` |
| `POST` | `/api/donations/:id/cancel` | mark a pending donation canceled |
| `GET` | `/api/messages` | approved messages from paid donations |
| `GET/POST` | `/api/payments/callback/:provider` | live gateway callback |

The donation response contains only `id`, `amountToman`, `currency`, `category`, `status`, `paymentMode`, and `createdAt`. It does not return names, messages, consent flags, or payment references.

---

## Tests and verification

These commands were run against the current build:

```bash
npm run lint
npm run typecheck
npm run build
node scripts/smoke-paid.mjs
node scripts/smoke-http.mjs   # against a fresh test server
node scripts/qa-browser.mjs   # against a fresh test server
```

`npm run lint` currently aliases typecheck.

`smoke-paid.mjs` uses a throwaway `data/smoke-paid.db` and checks the core invariants: verified paid status, moderation before publication, anonymous display name, no message without consent, demo never creates a public message, amount mismatch → `failed`, reference mismatch → no state change, and message deletion.

HTTP smoke test:

```bash
# Terminal 1: isolated test server
PORT=3010 DATABASE_PATH=./data/smoke-http.db PUBLIC_SITE_URL=http://127.0.0.1:3010 npm start

# Terminal 2
SMOKE_BASE_URL=http://127.0.0.1:3010 node scripts/smoke-http.mjs
```

PowerShell equivalent for terminal 1:

```powershell
$env:PORT='3010'
$env:DATABASE_PATH='./data/smoke-http.db'
$env:PUBLIC_SITE_URL='http://127.0.0.1:3010'
npm start
```

`smoke-http.mjs` checks health, validation errors, server-authoritative amounts, demo completion/idempotency, cancel, cross-origin rejection, public DTO shape, SPA routes, 404s, CSP, fonts, favicon, and the social image. It creates several donations; if you run it repeatedly against the same server, restart the server or use a fresh `DATABASE_PATH` because donation creation is rate-limited.

Browser QA with headless Edge and the DevTools protocol:

```powershell
# Terminal 1: isolated test server
$env:PORT='3010'
$env:DATABASE_PATH='./data/qa.db'
$env:PUBLIC_SITE_URL='http://127.0.0.1:3010'
npm start

# Terminal 2
$env:QA_BASE_URL='http://127.0.0.1:3010'
node scripts/qa-browser.mjs
```

`qa-browser.mjs` needs Microsoft Edge. Override the executable with `EDGE_PATH` if it is installed elsewhere. It writes screenshots to a temporary `opencode/qa-screens` directory and checks:

- no horizontal overflow at 360, 390, 768, 1024, 1280, 1440, and 1920 px,
- RTL direction, Vazirmatn, section order, unique IDs, and valid `aria-describedby` / `aria-labelledby` references,
- the skip link, mobile menu focus/Escape behavior, keyboard radio selection, and reduced-motion styles,
- the complete demo flow: select an amount, custom-amount errors, name/message/consent, review, demo checkout, result page, and the absence of a public message from a demo donation,
- an empty console-error list at the end of the run.

There is no real-gateway integration test because no live adapter exists. That is deliberate, not a passing test claim.

---

## Production deployment

1. Set Node 24+ and install dependencies, then build:

   ```bash
   npm ci
   npm run build
   ```

2. Copy `.env.example` to `.env` and set at minimum:

   - `PUBLIC_SITE_URL=https://your-real-domain.example`
   - `DATABASE_PATH=/persistent/path/donations.db` (or a mounted volume)
   - `PAYMENT_MODE=demo` until a live adapter is ready
   - `TRUST_PROXY=1` only behind a trusted proxy

3. Start:

   ```bash
   npm start
   ```

4. Put a TLS-terminating reverse proxy in front of the app. Keep the SQLite file and its `-wal`/`-shm` files on persistent storage and back them up together.

5. Replace all content placeholders, add the canonical URL, and verify the final OG image and contact links.

6. If going live: implement and test one gateway adapter, use HTTPS callbacks, monitor callback failures, and reconcile pending donations with the gateway dashboard. Configure a shared rate-limit store if running multiple instances.

### Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `3006` | HTTP port |
| `HOST` | `0.0.0.0` | bind address; set `127.0.0.1` behind a local proxy if desired |
| `PUBLIC_SITE_URL` | `http://localhost:$PORT` | used for callback URLs and redirects; HTTPS enables HSTS |
| `DATABASE_PATH` | `./data/donations.db` | persistent SQLite file |
| `TRUST_PROXY` | `0` | set to `1` only behind a trusted proxy |
| `PAYMENT_MODE` | `demo` | `demo` or `live`; live fails closed without an adapter |
| `PAYMENT_PROVIDER` | empty | provider identifier for your adapter |
| Provider secrets | — | server-only; add names used by your adapter |

`PUBLIC_SITE_URL` must be the real public origin in live mode, or gateway redirects/callbacks will point to the wrong host.

---

## Accessibility, RTL, and motion

- `<html lang="fa" dir="rtl">`, Vazirmatn, logical CSS properties, RTL-correct icons and alignment.
- Latin titles, emails, and mixed-direction fragments use `<bdi>` / `dir="ltr"`.
- The donation cards are native radio inputs inside a fieldset; keyboard selection, visible focus, and an always-visible amount summary are part of the flow.
- Form errors use Persian messages, `aria-invalid`, `aria-describedby`, and focus the first invalid area.
- The two-step review, explicit publication consent, anonymous option, and demo notice are all visible before confirmation.
- Animations are short and subtle; `prefers-reduced-motion` disables reveals, smooth scrolling, and steam motion.
- The layout is built to stay within the viewport at 360, 390, 768, 1024, 1280, 1440, and 1920 px widths.

The site is light-theme only. That is intentional for visual consistency; do not assume a dark theme exists.

---

## Known limitations

- No live payment gateway is implemented. `PAYMENT_MODE=live` returns `503` by design.
- No admin web UI; moderation is CLI-only.
- No database migration framework; schema setup uses `CREATE TABLE IF NOT EXISTS`. Back up before changing the schema.
- Rate limiting is in-memory and per-process.
- Contact details, books, team members, and the about copy are placeholders.
- The canonical URL and an absolute social-image URL must be added when the production domain is known.
- The social image is a generated PNG; regenerate with `scripts/og-card.html` if the brand changes.
