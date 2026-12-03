# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Neighbors on the same street or in the same building. They open LendLoop for a few minutes at a time, often on a
phone, to find a tool for the weekend, to answer a request, or to check what is due back. A reviewer reading the
take-home is the second audience: they judge clarity, security and practicality.

## Product Purpose

A tool-lending board for one neighborhood. Neighbors list tools they own, others ask to borrow them for a date
range, and the owner approves or declines. Notifications and overdue reminders are automated through n8n. It
succeeds when a borrower can find a free tool and ask for it in under a minute, and a lender always knows what
needs an answer and what is out.

## Positioning

Lending between people who already live near each other: no payments, no delivery, no ratings. Availability comes
from approved loans, so what the board shows is what can be borrowed.

## Operating Context

- Signed-out visitors see the tagline and the tools free today, by name and category only.
- Signed-in neighbors browse every listed tool, search and filter it, open a tool to see its photo, lender and
  booked days, and ask for dates.
- Lenders manage their listings and answer incoming requests; borrowers follow their own requests.
- An admin removes listings, sees every loan and marks a lender as Trusted Lender.

## Capabilities and Constraints

- Stack: Next.js (App Router), Clerk, Convex, n8n, TypeScript, Tailwind.
- The brief asks for a "nice, minimal layout" and grades UX and practicality.
- Every rule is enforced in Convex functions; the interface only mirrors them.
- The public page never shows owners, photos, descriptions or ids.
- One optional photo per tool, visible to signed-in neighbors only, re-encoded in the browser before upload.
- Light theme only for now; colors are tokens so a dark theme can follow.

## Brand Commitments

- Name: LendLoop. Tagline: "Borrow what you need. Lend what you don't."
- Color: deep forest green on a cool off-white; photos carry most of the color.
- Reference products for layout, flows and level of finish: Airbnb (search, category chips, photo cards) and
  Instagram (navigation frame, photo grid). Their names, logos, colors, wording, images and code are not used.
- Voice: plain, neighborly, short. Buttons name their action.

## Evidence on Hand

- Demo data: three demo neighbors, five tools and three loans (`npm run seed`), with five freely licensed photos
  credited in `seed/photos/CREDITS.md`.
- No testimonials, usage numbers or customer names exist; none may be invented.

## Product Principles

1. Finding and asking comes first: search, category and availability are always one glance away.
2. Show what is true now: availability and booked days come from approved loans, never from a stored flag.
3. Share as little as the task needs: names only between neighbors, name and category only in public.
4. The server decides; the interface explains.

## Accessibility & Inclusion

Keyboard reachable throughout, visible focus, text contrast of at least 4.5:1, motion that respects the
reduced-motion setting, and tap targets sized for phones.
