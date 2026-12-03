# LendLoop

**Borrow what you need. Lend what you don't.**

A tool-lending board for a neighborhood. Neighbors list the tools they own, others ask to borrow them
for a few days, and the owner approves or declines. Notifications and daily overdue reminders run
through n8n. Every message between Convex and n8n is signed.

![The Browse tools page on a desktop screen: a search field, category chips, a sort menu and a grid of tool photo cards, with the navigation rail on the left](docs/screenshots/browse-desktop.png)

_The browse page with the demo data from `npm run seed`. Photo credits: `seed/photos/CREDITS.md`._

Stack: Next.js 16 (App Router) · Clerk · Convex · n8n (self-hosted with Docker) · TypeScript (strict) · Tailwind.

- [What it does](#what-it-does)
- [Running it locally](#running-it-locally)
- [Environment variables](#environment-variables)
- [Architecture](#architecture)
- [Access control](#access-control)
- [Automations (n8n)](#automations-n8n)
- [Design](#design)
- [Security and data minimization](#security-and-data-minimization)
- [Testing](#testing)
- [Production note: what I'd change](#production-note-what-id-change)

## What it does

| Who            | Can                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anyone         | See the tagline and the tools available today: **name and category only**. Sign in with Clerk.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Signed-in user | List a tool (name, category, condition, short description, **one optional photo**). Edit, hide or delete **their own** listings. Browse every tool as a photo card with its availability: **search** by tool, category or neighbor, filter with **category chips**, and **sort** (available first, newest, name). Open a tool in a dialog that shows its booked days on a four-week strip, and ask to borrow it for a date range. Approve or decline requests for their own tools. Mark a loan returned. Cancel their own request. See _My listings_, _My requests_ and _Incoming requests_, each loan with its automation activity ("Reminder sent · 2 days ago"). |
| Admin          | Remove any listing, see every loan, mark a lender **Trusted Lender**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

The pages are `/` (public), `/tools`, `/listings`, `/requests`, `/incoming` and `/admin`. A tool opens in a
dialog over the grid at `/tools?tool=<id>`, so the link can be shared and the Back button closes it.

## Running it locally

You need Node 22 (`nvm use` reads `.nvmrc`), Docker with Compose, and a Clerk application of your own.
The Clerk keys are the only thing this repo cannot provide.

### 1. App and Convex

```bash
nvm use
npm install
npx convex dev            # creates a dev deployment and writes .env.local; leave it running
```

`npx convex dev` asks you to log in or to run without an account. Either works. **For n8n to reach
Convex and Convex to reach n8n on your machine, use a local deployment** (pick "local" when asked, or
`CONVEX_AGENT_MODE=anonymous npx convex dev` to skip the account). A cloud deployment cannot call
`localhost:5678`; see [the production note](#production-note-what-id-change).

### 2. Clerk

1. In the Clerk dashboard, create an application, then activate the **Convex integration**
   (https://dashboard.clerk.com/apps/setup/convex). Copy the **Frontend API URL** it shows.
2. Add the name and email claims to the session token. The integration's token carries only the `aud`
   claim, so without this step every neighbor is stored as "Neighbor" with no email: notifications have
   no address and `users:setRole` cannot find anyone. In **Configure → Sessions → Customize session
   token**, set the claims to:
   ```json
   {
     "aud": "convex",
     "name": "{{user.full_name}}",
     "email": "{{user.primary_email_address}}"
   }
   ```
   These are the only two personal fields LendLoop reads from the token. (A legacy JWT template named
   `convex` also works and already includes both.)
3. Add the two API keys to `.env.local` (names in `.env.example`):
   `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
4. Tell Convex which issuer to trust:
   ```bash
   npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-app>.clerk.accounts.dev
   ```

### 3. n8n

```bash
cp n8n/.env.example n8n/.env      # non-secret settings only
npm run n8n:up                    # n8n at http://localhost:5678
npm run n8n:import                # imports the three workflows from n8n/workflows
npm run n8n:secret                # creates the HMAC secret and installs it in Convex and in n8n
npm run n8n:publish               # activates the error, request and reminder workflows
npx convex env set N8N_REQUEST_WEBHOOK_URL http://localhost:5678/webhook/lendloop-request-events
```

`npm run n8n:secret` generates a random 32-byte secret and pipes it to `convex env set` and to
`n8n import:credentials` on stdin. It is never printed, never in a file in the repo and never in a
container environment variable. Run it again to rotate the secret on both sides.

The first time you open http://localhost:5678, n8n asks you to create its local owner account. That
account lives only in the Docker volume.

### 4. Use it

```bash
npm run dev                       # Next.js and Convex together; open http://localhost:3000
```

Sign in, then make yourself an admin. There is deliberately no way to do this from the app:

```bash
npx convex run users:setRole '{"email":"you@example.com","role":"admin"}'
```

Optional demo data: `npm run seed` adds three demo neighbors (they can never sign in), five tools with
photos and an overdue loan. The photos are free-licence images, credited in `seed/photos/CREDITS.md`. `npm run n8n:remind-now` runs the daily reminder workflow immediately instead of
waiting for 09:00.

Stop n8n with `npm run n8n:down`. Add `-v` to the underlying `docker compose down` to delete its data.

## Environment variables

No secret has a default anywhere in the code. A missing setting fails with a message that names it.

| Name                                | Where it is set                                       | Secret  | Purpose                                                                            |
| ----------------------------------- | ----------------------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CONVEX_URL`            | `.env.local` (written by `convex dev`)                | no      | The Convex deployment the browser talks to                                         |
| `CONVEX_DEPLOYMENT`                 | `.env.local` (written by `convex dev`)                | no      | Which deployment the Convex CLI targets                                            |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `.env.local`                                          | no      | Clerk in the browser                                                               |
| `CLERK_SECRET_KEY`                  | `.env.local`                                          | **yes** | Clerk on the Next.js server (`proxy.ts`)                                           |
| `CLERK_JWT_ISSUER_DOMAIN`           | Convex env                                            | no      | The issuer whose session tokens Convex accepts                                     |
| `N8N_REQUEST_WEBHOOK_URL`           | Convex env                                            | no      | Where Convex sends request events                                                  |
| `LENDLOOP_WEBHOOK_SECRET`           | Convex env (by `npm run n8n:secret`)                  | **yes** | Signs and verifies Convex ↔ n8n messages                                           |
| `LENDLOOP_CONVEX_SITE_URL`          | `n8n/.env`                                            | no      | Convex HTTP actions, as n8n sees them (`http://host.docker.internal:3211` locally) |
| `LENDLOOP_APP_URL`                  | `n8n/.env`                                            | no      | Links in notification text                                                         |
| `GENERIC_TIMEZONE`, `TZ`            | `n8n/.env`                                            | no      | The time zone of the 09:00 schedule                                                |
| _LendLoop webhook secret_           | n8n credential (type Crypto, by `npm run n8n:secret`) | **yes** | The same HMAC secret, encrypted by n8n                                             |

`docker-compose.yml` also sets fixed n8n options. `NODE_FUNCTION_ALLOW_BUILTIN=crypto` lets the Code
nodes use `timingSafeEqual`. Execution data is pruned after 7 days. The port binds to `127.0.0.1` only.

## Architecture

```mermaid
flowchart LR
  browser["Browser<br/>Next.js App Router"]
  clerk["Clerk"]
  subgraph convex["Convex"]
    fns["Queries and mutations<br/>(authorization on every call)"]
    db[("users · tools · loans<br/>automationEvents")]
    sched["Scheduler →<br/>deliverRequestNotification action"]
    http["HTTP actions<br/>GET /overdue-loans<br/>POST /reminder-status"]
  end
  subgraph n8n["n8n (Docker)"]
    wfReq["Request notification<br/>(webhook)"]
    wfDaily["Daily overdue reminders<br/>(schedule 09:00)"]
    wfErr["Error handler"]
  end
  person["Lender or borrower<br/>(mock channel / SMTP)"]

  browser -- "sign in" --> clerk
  browser -- "session JWT on every call" --> fns
  fns <--> db
  fns -- "status change: runAfter(0)" --> sched
  sched -- "signed POST, retried with backoff" --> wfReq
  wfReq --> person
  wfDaily -- "signed GET" --> http
  wfDaily --> person
  wfDaily -- "signed POST, idempotent" --> http
  http <--> db
  wfReq -. "on failure" .-> wfErr
  wfDaily -. "on failure" .-> wfErr
```

### How the code is laid out

```
app/                 Pages. (member)/ holds the signed-in pages behind one layout and an AccountGate.
components/<domain>/ tools, loans, admin, auth, layout, and ui for the shared building blocks.
lib/                 Front-end helpers: env, error messages, formatting, routes, hooks, and the pure
                     search, sort, calendar and photo-preparation functions the screens use.
proxy.ts             Clerk: sends signed-out visitors on member pages to sign in (UX only).
convex/*.ts          The registered functions. Thin: check access, call the model, return a view.
convex/model/<domain>/ Business logic per domain: users, tools, loans, automation, auth.
convex/lib/          Shared, framework-free helpers: HMAC signing, ISO dates, domain errors.
n8n/workflows/       The exported workflows. docker-compose.yml runs n8n.
scripts/             Install the shared secret, clean workflow exports, check exports for secrets,
                     upload the demo photos.
seed/photos/         The five demo photos and their credits.
tests/               Vitest and convex-test.
```

Each domain folder keeps its `types.ts`, `validators.ts` and `constants.ts` apart from the code that
uses them.

### Data model

| Table              | Holds                                                                                         | Notes                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `users`            | Clerk `tokenIdentifier`, display name, email, `role`, `trustedLender`                         | Upserted from the Clerk identity at sign-in. The role is never read from the token. |
| `tools`            | Owner, name, category, condition, description, `isListed`, optional `photoId`                 | Availability is worked out from approved loans when read. It is never stored.       |
| `loans`            | Tool, lender, borrower, `startDate`/`endDate` (ISO dates, inclusive), status                  | Keeps a copy of the tool name so history survives a renamed or removed listing.     |
| `automationEvents` | Loan, kind, status (`pending`/`retrying`/`sent`/`failed`), `idempotencyKey`, attempts, detail | One row per logical event. Retries update the row and never add another.            |

### Photos

A photo is one file in Convex file storage, referenced by `tools.photoId`.

1. The browser decodes the chosen JPEG, PNG or WebP (up to 10 MB), scales it to at most 1600 px on its long
   edge and re-encodes it as a JPEG. Re-encoding drops everything except the pixels, so the camera's location
   and device data never leave the device.
2. `tools:generatePhotoUploadUrl` (signed-in users only) returns a short-lived upload address, and the browser
   posts the JPEG to it.
3. `tools:create`, or `tools:setPhoto` for an existing listing, attaches the file after checking on the server
   that it exists, is declared as a JPEG, is at most 2 MB, and is not already another listing's photo. Only the
   listing's owner can attach, replace or remove a photo.
4. The file is deleted when the photo is replaced or removed and when the listing is deleted, by its owner or
   by an admin. A daily Convex cron deletes uploads older than 24 hours that no listing claimed.

### Browsing

`tools:browse` is one live subscription to the listed tools. Search, the category filter and the sort order are
pure functions in `lib/tools/`, applied in the browser, so typing never waits on the network and the logic is
tested without a backend. That fits a neighborhood (the list is capped at 200); the production note covers what
changes beyond that.

### Loan lifecycle

`convex/model/loans/stateMachine.ts` holds the whole lifecycle in one table:

| Action       | From                | To        | Who                      | Timing rule                                                                                                                                              |
| ------------ | ------------------- | --------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| request      | —                   | requested | borrower (not the owner) | Starts no earlier than yesterday, at most 90 days ahead, lasts at most 30 days, and does not overlap an approved loan or the borrower's own open request |
| approve      | requested           | approved  | lender                   | Its dates have not passed. Re-checks the overlap and auto-declines clashing requests                                                                     |
| decline      | requested           | declined  | lender                   | —                                                                                                                                                        |
| cancel       | requested, approved | cancelled | borrower                 | An approved loan only before it starts                                                                                                                   |
| markReturned | approved            | returned  | lender                   | Only once it has started                                                                                                                                 |

Removing a listing with an approved loan is refused. Removing it otherwise declines its open requests
first, with the reason `listing_removed`.

## Access control

All checks are in Convex functions. Hiding a button in the UI is only a convenience. The rules live in
one module, `convex/model/auth/authorization.ts`:

- `requireUser`: a valid Clerk session **and** a stored user row. Otherwise `NotSignedIn` or `AccountNotReady`.
- `requireAdmin`: `role === "admin"` from the Convex row.
- `requireToolOwner`: edits and deletes of a listing, and every lender action. Otherwise `Forbidden`.
- `requireLoanParticipant`: returns the loan and whether the caller is its `lender` or `borrower`. The
  state machine then checks that the action belongs to that party. Someone outside the loan gets
  `NotFound`, which does not confirm that the loan exists.

Admins are made only through the internal `users:setRole` mutation. Internal functions can't be called
from a browser, only from the CLI or the Convex dashboard by someone with deployment access.
`tests/rbac.test.ts` calls every public function as a stranger, as the owner and as an admin.

Errors are domain classes (`convex/lib/errors/errors.ts`), each a `ConvexError` with a code. The UI shows
their message and never a stack trace.

## Automations (n8n)

### Signing, both directions

Both sides compute `HMAC-SHA256(secret, "<timestamp>.<raw body>")` as hex. They send it as
`X-LendLoop-Signature: sha256=<hex>`, along with `X-LendLoop-Timestamp: <unix seconds>`. The receiver:

1. rejects a missing or malformed header;
2. rejects a timestamp more than **300 s** from its own clock (stale or replayed);
3. recomputes the HMAC over the **raw** bytes it received and compares in constant time.

Convex uses Web Crypto (`convex/lib/signing/hmac.ts`). n8n uses its Crypto node with the credential,
and a Code node with `crypto.timingSafeEqual`. A unit test checks the two produce the same signature.
A failed check returns a generic `401` and logs the reason only on the receiving side.

### 1. Request notification (`n8n/workflows/request-notification.json`)

Every loan status change (`requested`, `approved`, `declined`, `cancelled`, `returned`) does two things
**in the same mutation**: it writes a `pending` event and schedules an action. So the event is
recorded if and only if the change commits. The action signs and POSTs a flat payload with only what
the message needs:

`eventId, loanId, status, reason, recipientRole, recipientName, recipientEmail, counterpartName, toolName, startDate, endDate, occurredAt`

The recipient is the other party: the borrower's request goes to the lender, and the lender's decision
goes to the borrower. An automatic decline (dates taken) goes to the borrower.

- **Retries (Convex side):** a network error, a timeout (10 s), or a `5xx`, `408` or `429` reply is retried
  up to 5 attempts. The backoff doubles each time: 30 s, 60 s, 120 s, 240 s, capped at 10 minutes. Any
  other `4xx` fails at once, because a retry cannot fix it. Each attempt updates the event row, so the
  loan card shows "Attempt 2 of 5 failed… Retrying in 60s", then "sent" or "failed".
- **In n8n:** verify the signature, then answer `401` and raise an error (which runs the error workflow)
  for a bad one. Next, drop a duplicate `eventId` with `200`, which covers a Convex retry after n8n had
  already handled the event. Otherwise answer `202`, route by status, compose the message, and send it.
  Sending is a **mock channel** that logs the message with the email masked. A disabled SMTP node sits
  beside it: add SMTP credentials and enable it to send real email. A status the workflow doesn't know
  goes to the error workflow; it is never dropped silently.

### 2. Daily overdue reminders (`n8n/workflows/overdue-reminders.json`)

1. Every day at 09:00 (`GENERIC_TIMEZONE`), or on demand with _Run now_, it signs and calls
   `GET /overdue-loans`. Convex returns the approved loans whose end date has passed and that have had
   no reminder today, up to 100 per run. Each loan carries an idempotency key
   `overdue_reminder:<loanId>:<YYYY-MM-DD>`.
2. It sends one reminder per loan. A failure to send goes down the node's error output, so one bad
   address doesn't stop the others.
3. It signs and POSTs `{idempotencyKey, loanId, status: "sent" | "failed", detail}` to
   `POST /reminder-status`.

The write-back is **idempotent**. The first report for a key records the event. Repeating it returns
`duplicate` and changes nothing. A later `sent` may replace a `failed`, but nothing replaces `sent`. A
key that doesn't belong to the loan is refused. So n8n can retry the write-back as often as it likes,
and a second run on the same day skips loans already reminded. Both HTTP nodes retry 3 times, 5 s apart.

### 3. Error handler (`n8n/workflows/error-handler.json`)

This is the `errorWorkflow` of the other two. It records which workflow and node failed, the message,
and a link to the execution. Here it writes to the n8n log; in production it would page someone (see
below).

### Activity on each loan

`automationEvents` drives the activity on every loan card: a status badge with a relative time and
the event's detail. For example, "Notification sent · 3 minutes ago: Notified the lender about the new
request", "Reminder sent · 2 days ago" or "Notification retrying: Attempt 1 of 5 failed…". The three
most recent events are shown. Users see the activity of their own loans only, and admins see all of it.

## Design

The interface follows two widely used products for layout and flow, with LendLoop's own name, colors, type,
wording, images and code. The browse page (a search field, category chips with icons, a grid of photo cards)
follows Airbnb's. The app frame (a left rail with icons and the signed-in person at the bottom, a tab bar on
phones) follows Instagram's. Nothing else is taken from either: no logo, color, text, image or code.

The design system is small and written down in `DESIGN.md`: one accent (forest green) on a cool off-white
ground, one typeface (Figtree), one icon family (Phosphor), pill controls and 16px panels. Every screen has its
loading, empty and error state. `PRODUCT.md` records who the app is for and how it should sound.

## Security and data minimization

- **Public page:** `tools:listPublic` builds `{name, category}` on the server, so the owner, the ids, the
  description and the photo never reach a signed-out browser.
- **Photos carry no hidden data.** The browser re-encodes every photo before upload, which removes location
  and device metadata. The server accepts only a JPEG of at most 2 MB, refuses a file that another listing
  already shows, and deletes the file with its listing. Two limits to be plain about: the type check trusts
  the upload's declared content type and does not inspect the bytes, and a photo's address is an unguessable
  link that needs no sign-in once someone has it.
- **Emails never reach another user.** No client view contains an email. Admins see names, roles and
  listing counts, with no contact details. Emails leave Convex only in the two n8n payloads, and only the
  recipient's own email.
- **Minimal payloads to n8n.** No user ids, no descriptions, and never the other party's contact details.
  The overdue endpoint returns only what a reminder needs.
- **n8n keeps less.** Messages log the email masked (`b***@example.com`). Executions are pruned after 7
  days. Text coming back from n8n is cut to 280 characters before it is shown in the app.
- **Secrets:** the HMAC secret lives only in the Convex env and in an encrypted n8n credential. It is
  never in code, in `n8n/.env`, in a container environment variable or in the exported JSON.
  `npm run check:workflows` fails if an export contains anything that looks like a key, and
  `scripts/clean-workflow-exports.mjs` strips instance data (project ids, version ids, static data)
  from new exports. `.gitignore` excludes every `.env*` except the templates, plus `.clerk/`, `.convex/`
  and n8n data.
- **Roles come from Convex, not from the token.** A user can't make themselves an admin, and the app
  has no admin-granting endpoint.
- **Input is validated on the server:** Convex validators on every argument, plus lengths, dates and
  enums in the model. Reminder reports over 4 KB are refused, and loan ids from n8n are normalized
  before use.
- **n8n listens on `127.0.0.1` only.**

## Testing

```bash
npm run check     # typecheck (app + convex), eslint, prettier, vitest, workflow secret check
npm run build     # needs NEXT_PUBLIC_CONVEX_URL and NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local
```

Every push to `main` and every pull request runs the same two commands in GitHub Actions
(`.github/workflows/ci.yml`), with placeholder values for the two public settings and no secrets, and
then validates `docker-compose.yml`. There is no deploy step: nothing is hosted yet (see the production
note).

129 tests, with Vitest and `convex-test` against the real schema and functions:

| File                           | Covers                                                                                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `signing.test.ts`              | Sign and verify, tampered body, wrong secret, stale or future timestamps, malformed headers, parity with Node's `createHmac` (what n8n uses)                                           |
| `loanStateMachine.test.ts`     | Every allowed and refused transition, by actor, status and date                                                                                                                        |
| `loans.test.ts`                | Request rules (own tool, unlisted tool, dates, overlap, duplicates), approve auto-declines clashes, return frees the tool                                                              |
| `rbac.test.ts`                 | Every function as a stranger, owner, participant and admin; the public query's fields                                                                                                  |
| `requestNotifications.test.ts` | One event per change, the payload's exact fields and recipient, the signed body, retry with backoff, no retry on a rejected request, give-up after 5 attempts, missing or short secret |
| `overdueReminders.test.ts`     | Overdue selection (boundary day, returned loans, already reminded), signed HTTP endpoints, idempotent write-back, rejections                                                           |
| `toolPhotos.test.ts`           | Attaching a photo; refusing a wrong type, an oversized file, a missing file and another listing's photo; replace and remove; owner only; deletion with the listing; the daily clean-up |
| `browseTools.test.ts`          | Search across name, description, category and lender (case and accents ignored, every word must match), the category filter with counts, the three sort orders                         |
| `availabilityCalendar.test.ts` | The four-week strip: booked days, today, the chosen dates, and detecting a clash                                                                                                       |
| `photoGeometry.test.ts`        | Scaling a photo to the size cap without changing its proportions                                                                                                                       |

Also checked by hand against a local Convex backend and n8n 3.4.1. A real request was notified. A
forged, an unsigned and a stale request each got `401` and ran the error workflow. A redelivered event
was acknowledged as a duplicate. Approve, decline, cancel and return were each notified. The reminder
run marked the overdue loan, and a second run found nothing to do. Convex retried while n8n was
stopped and delivered once it was back.

Checked again through the browser with a real Clerk sign-in: listing, editing, unlisting and deleting a
tool (refused while a loan is approved), requesting, approving (the clashing request was declined
automatically), marking returned, cancelling, the admin page, and the overdue reminder. Member pages
redirect a signed-out visitor to sign-in.

Checked a third time after the redesign, at desktop and phone widths: search, chips, sort, the empty result,
the tool dialog (opened by click and by link, closed with Esc, the close button, the backdrop and the Back
button, and a link to a tool that no longer exists), a date clash on the strip, sending a request, and listing
a tool with a photo. A test JPEG carrying a location block and a sideways orientation tag was uploaded through
the form: the stored file had no metadata and was upright. A PNG with transparency was flattened onto white, an
SVG was refused in the form, a replaced photo's old file returned 404, and the signed-out page contained no
image and no lender name.

Not covered by automated tests: the React components and the browser flows. The rules they call are
all tested on the server, which is where they are enforced; a small Playwright suite over the main
flows is the next test I'd add.

## Production note: what I'd change

- **n8n reachable over HTTPS.** Run it behind a reverse proxy with TLS, set `N8N_WEBHOOK_URL`, and use
  Postgres instead of SQLite. Back up its encryption key (`N8N_ENCRYPTION_KEY`) and keep it in a
  secret manager. A Convex cloud deployment can then call it, and n8n calls `https://<deployment>.convex.site`.
- **Stronger signing.** Use one secret per direction, a key id in a header so a new key can roll out
  without downtime, and the method and path inside the signed content. Keep a short-lived store of
  seen signatures, so a request can't be replayed within the 5-minute window either. Today a replay is
  harmless, because every write is idempotent.
- **Durable de-duplication in n8n.** The webhook remembers recent event ids in workflow static data.
  That is fine for one instance but not for queue mode with several workers. Use Redis or a table
  with a TTL, plus the email provider's idempotency key.
- **Real delivery.** A transactional email provider with templates, unsubscribe, and bounce and
  complaint webhooks that update the event.
- **Time zones.** "Today" and "overdue" are UTC dates, and the reminder runs at 09:00 in one zone. Store
  each user's time zone and remind in their morning. Date-dependent query results are cached by Convex
  until the data changes; refresh them from a daily scheduled mutation.
- **Users in sync with Clerk.** Handle Clerk's `user.updated` and `user.deleted` webhooks, signed with
  svix. A deleted account should be anonymized, not only updated at its next sign-in.
- **Moderation and audit.** Soft-delete listings, show the owner the reason for an admin removal, and
  log admin actions.
- **Limits and scale.** Search and sorting run in the browser over one list capped at 200 tools. Beyond a
  neighborhood, move search to a Convex search index and paginate the browse and admin lists (the admin
  list is capped at 100). Rate-limit request creation per user.
- **Photos.** Check the file's actual bytes on the server (or re-encode there) instead of trusting the
  declared type, rate-limit upload addresses per user, serve resized versions through an image CDN, and
  add a way to report a photo. Allow more than one photo per tool.
- **Dark theme.** The colors are tokens already; a dark set is the remaining work.
- **Alerting.** The error workflow should post to Slack or PagerDuty. Alert when an event ends
  `failed` or when the daily run doesn't happen. Stream the Convex logs somewhere.
- **Retention.** Delete automation events and n8n executions after a set period, and export or erase a
  user's data on request.
- **End-to-end tests and a deploy step.** CI already runs `npm run check` and the build on every pull
  request. Add Playwright tests that sign in with Clerk's test mode, and deploy from `main` once the
  app is hosted.
