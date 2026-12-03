---
name: LendLoop
description: A neighborhood tool-lending board you can search by photo, category and neighbor.
colors:
  forest-950: "#0b2418"
  forest-900: "#103221"
  forest-800: "#16432b"
  forest-700: "#1b5536"
  forest-600: "#236b43"
  forest-500: "#2f8656"
  forest-300: "#8fc7a4"
  forest-200: "#b9dec6"
  forest-100: "#dcefe2"
  forest-50: "#eff7f1"
  canvas: "#f3f6f3"
  surface: "#ffffff"
  sunken: "#e8eeea"
  line: "#dde4de"
  line-strong: "#c3cdc5"
  ink: "#14201a"
  ink-muted: "#45524a"
  ink-subtle: "#5d6a62"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem to 4.5rem by breakpoint"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  control: "9999px"
  surface: "1rem"
  thumbnail: "0.75rem"
  sheet: "1.5rem"
spacing:
  page-x: "1rem"
  page-x-wide: "3rem"
  grid-gap: "1.25rem"
  card-padding: "1.25rem"
  rail-width: "16rem"
components:
  button-primary:
    backgroundColor: "{colors.forest-700}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.forest-800}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  button-inverse:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.forest-900}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  chip-selected:
    backgroundColor: "{colors.forest-700}"
    textColor: "{colors.surface}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
    padding: "{spacing.card-padding}"
  rail:
    backgroundColor: "{colors.forest-950}"
    textColor: "{colors.forest-100}"
    width: "{spacing.rail-width}"
---

# Design System: LendLoop

## Overview

**Creative North Star: "The shared shed"** (a working name; change it freely)

LendLoop looks like a shed the whole street can see into: photos of real tools come first, and the interface
around them stays quiet. A deep forest green rail holds navigation, a cool off-white ground holds the work, and
white surfaces hold anything a person reads or fills in. It is a task app, so scanning and predictable controls
outrank expression. Brand lives in the green, the pill controls and the photo grid.

The layout and flows follow two widely used products: the browse page (search, category chips with icons, a grid
of photo cards) follows Airbnb's, and the app frame (a left rail with icons and the signed-in person at the
bottom, a tab bar on phones) follows Instagram's. Only layout and flow are taken. The name, colors, type, wording,
images, icons and code are LendLoop's own.

**Key characteristics:**

- Photos lead. A tool without a photo gets a tinted panel with its category icon, never an empty box.
- One accent: forest green. Amber and red appear only as status (booked or on loan, overdue or refused).
- Controls are pills. Surfaces and photos share one 16px radius.
- Light theme only. Every color is a token, so a dark theme can follow.

## Colors

A single green family on a cool, slightly green neutral ground.

### Primary

- **Forest** (#1b5536, `forest-700`): primary buttons, the selected chip, chosen dates, the Trusted Lender badge.
- **Deep forest** (#0b2418, `forest-950`): the navigation rail, the phone top bar and the public page band.
- **Leaf tints** (#eff7f1 to #b9dec6, `forest-50` to `forest-200`): icon panels for tools without a photo,
  avatars, positive badges, the text selection color.

### Neutral

- **Canvas** (#f3f6f3): the page ground.
- **Surface** (#ffffff): cards, dialogs, fields, the phone tab bar.
- **Sunken** (#e8eeea): skeletons, calendar days, quiet hover fills.
- **Line** (#dde4de) and **Line strong** (#c3cdc5): hairline borders; the strong one outlines controls.
- **Ink** (#14201a), **Ink muted** (#45524a), **Ink subtle** (#5d6a62): text, in order of emphasis. All three pass
  4.5:1 on canvas and on surface.

### Status (Tailwind's stock amber, red and sky, used as tints with dark text)

- **Caution** (amber): a booked day, a tool out on loan.
- **Critical** (red): overdue, a date clash, destructive actions.
- **Info** (sky): a request that is waiting, the Admin role badge.

### Named rules

**The one accent rule.** Green is the only brand color. Amber, red and sky never decorate; each one states a fact.

## Typography

**Font:** Figtree (with ui-sans-serif, system-ui, sans-serif), loaded as a variable font with `next/font/google`.

**Character:** one friendly geometric sans for everything. Weight and size carry the hierarchy; there is no
second family and no uppercase label style.

### Hierarchy

- **Display** (600, 3rem on phones to 4.5rem on desktop, 1.02): the public page headline only.
- **Headline** (600, 1.5rem on phones, 1.875rem from 640px): one page title per screen.
- **Title** (600, 1rem to 1.5rem): tool names, section headings, dialog titles.
- **Body** (400, 0.875rem to 1rem, 1.5): descriptions, helper lines, table rows.
- **Label** (600, 0.75rem): badges, chip counts, calendar day letters, tab bar labels.

## Layout

- **Desktop (1024px and up):** a fixed 16rem rail on the left; the work area is a centered column up to 72rem.
- **Below 1024px:** the rail becomes a top bar (brand and account) and a fixed bottom tab bar with five
  destinations.
- **Tool grids:** one column on phones, two from 640px, three from 1280px, with a 1.25rem gap. Photos are 4:3.
- **Category chips:** one swipeable row on phones; they wrap from 640px so every category is visible.
- **Dialogs:** centered and up to 60rem wide on desktop (photo left, details right); a sheet from the bottom on
  phones.

## Elevation & Depth

Mostly flat. Depth comes from the white surface on the tinted canvas plus a hairline border. Two shadows exist,
both tinted green rather than black:

- **Card** (`0 1px 2px rgb(16 50 33 / 0.05), 0 10px 28px -14px rgb(16 50 33 / 0.22)`): the search field and
  the dialog's close button.
- **Dialog** (`0 28px 72px -20px rgb(11 36 24 / 0.45)`): the dialog, over a 55% deep forest backdrop.

## Shapes

**The pill and panel rule.** Anything a person presses or types into is a pill (buttons, single-line fields, chips,
badges, nav items). Anything that holds content is a panel with a 16px radius (cards, photos, empty states). Two
documented exceptions: the textarea takes the panel radius because several lines do not fit a pill, and small
thumbnails use 12px. The dialog uses 24px.

## Components

### Buttons

- **Shape:** pill, 0.5rem by 1rem padding, 600 weight, 0.875rem.
- **Primary:** forest fill, white text. **Secondary:** white with a strong hairline. **Danger:** white with red
  text and a red hairline. **Ghost:** text only. **Inverse:** white on the deep forest band.
- **States:** hover darkens or tints; pressing scales to 0.98; a pending button is disabled and marked busy.

### Chips

- White pill with a hairline, a category icon and a count. Selected: forest fill, white text, filled icon.

### Photo cards

- A 4:3 photo with the availability badge on its top-left corner (a white pill with a colored dot), then the name,
  category and condition, and the lender with an avatar. The whole card is one link that opens the tool dialog.

### Fields

- White pill with a strong hairline. Focus: forest border and a 4px leaf-tint ring. Errors appear under the
  field as text, with `role="alert"`.

### Navigation

- Rail items: an outlined icon and a label; the current page gets a filled icon and a lighter green pill. A count
  appears beside Incoming requests when something is waiting.

### Availability strip (signature)

- Four weeks of days in the tool dialog. Booked days are amber, the dates being requested are forest, a clash is
  red, and today has an outline. A clash disables the request button and says why.

## Do's and Don'ts

### Do:

- **Do** give every new screen its loading (skeleton), empty and error state.
- **Do** use icons from `@phosphor-icons/react` only: outlined at rest, filled when selected.
- **Do** keep the public page to tool names and categories. Photos and lender names are for signed-in neighbors.
- **Do** write short, plain interface text, with no dashes used as punctuation.

### Don't:

- **Don't** add a second accent color or a gradient.
- **Don't** mix corner styles outside the pill and panel rule.
- **Don't** use any reference product's name, logo, colors, wording, images or code.
- **Don't** use pure black shadows; tint them with the forest hue.
