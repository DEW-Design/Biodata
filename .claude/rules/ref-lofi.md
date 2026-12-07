---
paths:
  - "app/proto/lo-fi-screens/**"
---

<!-- Hand-maintained: edit in place, current practice only. Written 2026-12-07 from the registered-users edition (DEW-Design/registered-users, branch sai-wips, `app/proto/lo-fi-screens/`), where the method was worked out over 75 frames. -->

# Reference: low-fidelity screens for the BRD

How to draw the product's screens in the business's low-fidelity style, so screenshots can go into the BRD. It is the method, the exact style parameters, the building blocks, and how to capture and check the frames. Rules live in
CONTRACTS.md (labs 5.4, Scaffold 1.5, honesty 0.3 and 0.5, copy 2.3); where this file and a clause disagree, the clause wins.

**Read this before creating lo-fi screens, even when `app/proto/lo-fi-screens/` does not exist yet** (a scoped rule loads when a matching file is read, not when one is created; CONTRACTS 5.5).

## What a lo-fi screen is, and is not

- **A drawing of the live screen for a document.** Same structure, same words, none of the finished design: black, white and greys, plain boxes, no brand colour, no icons beyond a chevron, a search glass and a calendar. A screenshot reads as
  structure and wording. The style is the designer's Figma wireframe (Biodata Wireframe Presentation, `YMproGZfrFB5jUqPHPxMhk`, node `55:27498`: the Add Project frame).
- **A lab, never product (5.4).** It lives under `app/proto/lo-fi-screens/`, is removed from the deployed site, and nothing outside `app/proto` imports it. It is registered as a line in the `/proto` index (`app/proto/page.tsx`).
- **Scaffold, not DEW (1.5).** The building blocks are its own small components (below), never the product's `Button`, `Input` and the rest, which would draw the finished design. They take no state, so a frame is identical every time.
- **Not invented.** Every word is the app's, or a placeholder that says so. The frames are an illustration of what the app does, never of a history or a feature it does not have (0.3, 0.5).

## The rules of engagement

1. **Words come from the app, in this order:** (a) read them from the data module that already holds them, so a change there reaches the drawing; (b) where only a form holds them, write them out from the form and say so in the file's header comment,
   naming the file they were copied from, so the next person knows to change both; (c) never from memory. Open the live screen and compare (see "Check" below).
2. **Placeholder people only:** Olivia Wyatt, Phoenix Baker, Lana Steiner, Maya Dewitt, with `example.com` addresses. Organisations, species, parks and projects are the build's own (BirdLife Australia, Birds SA, the South Australian Museum). No real person,
   permit, DOI or phone number, and no sample that describes its own bugs (0.3).
3. **Fixed dates and times.** Never "Today" or "Yesterday": a screenshot must read the same next week. Write `4 Dec 2026, 4:12 pm`.
4. **Draw what a role sees, one role at a time.** The registered user unless asked; the nav is that role's rail (`lib/registered-user-nav.ts`, `navForRole`). A state no role can reach (an empty state nothing leads to) is not drawn; say so in the file header.
5. **One state, one frame.** The states a screen has (empty, one, many, error, partly done) are frames of their own, each named for its state. A screen with a branch (a choice that opens fields) gets one frame per branch worth showing.
6. **Copy rules still apply** (2.3): sentence case, hyphens not em-dashes, no middle dot, no arrow characters (use an icon or the word), `&apos;` for an apostrophe in JSX text.
7. **Say what is left out** in the file's header comment (an editor drawn as a line, a column dropped for space, a state not reachable), so the BRD does not claim more than the picture shows.

## Style parameters

Everything is Tailwind utilities over the repo's own gray scale (`--color-gray-*` in `app/globals.css`); nothing is hard-coded except the one frame width. These are the values the reference implementation uses.

**Typeface.** Inter, weights 400, 500, 600 and 700, loaded with `next/font/google` **on the lab's page only** (`const inter = Inter({ subsets: ["latin"], weight: ["400","500","600","700"], display: "swap" })`, `className={inter.className}` on the page's
`<main>`). The app's own faces (Barlow for the product, Geist for the docs) are untouched. Inter is wider than Geist: after any change of copy, look for lines that now wrap.

**Colours.** Greys and white only. No brand colour, no red, amber or green: a status is a word and a border weight.

| Role | Token | Hex |
| --- | --- | --- |
| Frame and card surface | `bg-primary` | white |
| Page background (behind the cards), stepper panel, information notice fill | `gray-50` | `#F8F8F7` |
| Hero box, table head, current nav item, warning notice fill, placeholder box | `gray-100` | `#F2F2F1` |
| Nav row dividers, progress track | `gray-200` | `#E5E4E2` |
| Every box border, row divider, table rule | `gray-300` | `#D2D0CE` |
| Placeholder text, empty-step number, unticked control border | `gray-400` | `#B5B2AF` |
| Eyebrows, small captions | `gray-500` | `#8F8B87` |
| Secondary text, hints, descriptions | `gray-600` | `#706B68` |
| Labels, body text beside a label | `gray-700` | `#585451` |
| Primary text, strong borders, primary buttons, the current step | `gray-950` | `#1A1715` |

**Type scale.** Page title `text-2xl` 600 (24px); a section or hero title `text-lg` 600 (18px) or `text-2xl` in a hero; the header wordmark `text-xl` 600; body, labels, fields, buttons `text-sm` (14px); eyebrows, table heads, pills and captions `text-xs` (12px).
Eyebrows and pills are uppercase with `tracking-wide`; a label is `font-medium text-gray-700`; a form row's title is `font-semibold text-gray-950`. Every paragraph is `m-0` (the lab sits outside the docs' prose styles).

**Shape.** Frame: 1440px wide, 1px `gray-300` border, square, `overflow-hidden`. Cards `rounded-xl` (12px); groups, fields, buttons, notices, tables `rounded-lg` (8px); small checkbox `rounded` (4px); radios, circles and pills `rounded-full`.
Fields are 40px tall (`h-10`, `px-3`); buttons 40px tall (`h-10`, `px-4`, `font-medium`). A text area is `rows * 24 + 16` px high.

**Spacing.** Frame body `p-6` with `gap-6` between the nav and the page card; page card `p-6`; the stepper panel 300px wide, `p-5`; a form row is a two-column grid `220px / 1fr` with `gap-10`, `py-6` and a `gray-300` line under it (none under the last, none above the first);
the field column is capped at 620px; fields inside a row are `gap-4` apart; a footer sits `mt-6 pt-4` under a `gray-300` line.

**Chrome.** Header: 64px (`h-16`), `px-8`, bottom border, the text "BioData SA" at the left, an empty outlined circle (the bell) and a filled `gray-300` circle (the avatar) at the right. Nav: 220px, white, `rounded-xl`, `p-4`, the rail's labels as a plain list with
`gray-200` lines between, the current item on `gray-100` with `font-medium`, and an outlined "Logout" button 64px under the list.

**Controls, drawn plain.**

| Control | Drawing |
| --- | --- |
| Text field | Outlined box, value in `gray-950` or placeholder in `gray-400`, an optional 14px stroke icon at the right (search, calendar, chevron) |
| Radio | 16px circle, `gray-400` border; selected: `gray-950` border with an 8px `gray-950` dot |
| Checkbox | 16px square, `gray-400` border; ticked: `gray-950` fill with a white tick |
| Primary button | `gray-950` fill, white text |
| Secondary button | White, `gray-300` border, `gray-950` text |
| Text button | `gray-950` underlined text, no box |
| Link | `font-medium text-gray-950 underline underline-offset-2` (it goes nowhere; the underline says it is a link) |
| Notice | Box with a 20px outlined circle holding `i` (information, `gray-50` fill, `gray-300` border) or `!` (warning, `gray-100` fill, `gray-950` border), a bold title and a line |
| Pill / status | `rounded-full`, uppercase 12px 600, `gray-950` border for a status that matters (`strong`), `gray-400` otherwise |
| Stepper | Numbered 24px circles; current: `gray-950` fill, white number; others: `gray-300` border, `gray-600` number; a group heading in `gray-500` uppercase |
| Tabs | Underline row; current: `gray-950` text, 600, 2px `gray-950` line; others `gray-600` |
| Table | Bordered `rounded-lg`, `gray-100` head, 12px 600 `gray-600` head text, `gray-300` row rules, first column 500 `gray-950` and never wrapped where it is an ID |
| Progress bar | 8px `gray-200` track, `gray-950` fill, the percentage under it at the right |
| Placeholder box | Dashed `gray-400` border on `gray-100`, a `gray-600` label (the map) |

**Icons.** Only a chevron, a search glass, a calendar, a tick and a bolt (System), drawn as 1.5px round-capped strokes in `currentColor`. Everything else is a word or a plain mark (`+`, `~`, `!`, `i`).

## The building blocks (`lofi.tsx`)

One file, no state, no product imports. Recreate it from the tables above, or copy it from the reference implementation (`DEW-Design/registered-users`, branch `sai-wips`, `app/proto/lo-fi-screens/lofi.tsx`, 400 lines).

| Block | What it draws |
| --- | --- |
| `Frame` (`id`, `number`, `title`, `note`, `active`) | The numbered caption above, then the 1440px frame: header, nav (the role's rail, `active` shaded), content. The frame element carries `data-lofi-frame={id}` and the caption is **outside** it, so a screenshot of the element has no caption in it |
| `PageCard` (`title`, `steps`, `current`, `footer`) | The page's white card: title, the stepper panel at the left, the content and an optional footer at the right |
| `SectionHead` | Eyebrow, section title and a line under it |
| `Row` (`label`, `required`, `description`) | A form row: title and help at the left, fields at the right |
| `Group`, `Nested`, `Pair` | A box for fields that belong together; the fields that belong to a choice, under it on a 2px `gray-300` line (CONTRACTS 2.19); two fields side by side |
| `Field`, `Area` | A text box (with an optional icon) and a text area, each with label, required star, hint, placeholder or value |
| `Radio`, `Check` | A choice with an optional hint (and a badge on a radio), and the fields it opens as children |
| `Btn` (`primary`, `secondary`, `text`), `Footer` | A button; the form footer: Back a step (not on the first step), Save draft, then the primary action |
| `Notice`, `Link`, `Pill`, `Tabs` | As the table above |
| `Table`, `Card`, `Summary` | A small table; a bordered card with a title; a review row (question, answer, Edit) |
| `Hero` (`eyebrow`, `title`, `facts`, `actions`) | A record page's identity box: eyebrow, title, a row of labelled facts, actions at the right |
| `Bar`, `Stage`, `Problem` | A progress bar; one stage of a run (ticked, current, needs attention, not started); a problem with what to do and where |
| `Placeholder` | A dashed box standing for a map |

Area files import these and draw one area each (`screens.tsx` for Add Project, `dataset-screens.tsx` for the upload and its validation, `record-screens.tsx`, `audit-screens.tsx`). A frame is a short composition: `Frame` around a `PageCard` or a record page, then rows of blocks.

## How to build a set of frames

1. **Pick the flow and write the list of frames first** (name, state, role), with the live URL each is drawn from. Number them continuously across the whole page.
2. **Open each live screen** at 1280px wide, in each state, and capture it (Playwright, or by hand). Read its structure and its words from the screen and from the component that draws it. This is the step that keeps the drawing honest; do not skip it for a screen "that is obvious".
3. **Derive, do not retype.** Where a data module or a rule holds what a screen shows, import it:
   - Add Project: `sectionMeta` and `STEP_TITLES` (`project-registration/option-2/sections.ts`), `COLLECTION_METHOD_OPTIONS_V2` and `EMBARGO_TYPE_OPTIONS` (`project-registration/data.ts`), `firstNationsOptions` (`_shared/dataset-upload/dataset-data.ts`).
   - Dataset upload and validation: `STAGES`, `reasonsFor` and `unmappedRowsFor` (`_shared/dataset-upload/ingestion.ts`), `datasetStatusMeta` (`dataset-data.ts`). The reasons are the build's illustrative ones (the file says real validation is not built); a BRD that quotes them must say so.
   - A record in view, edit and Manage concepts: the project's own sample records (`SURVEY_RECORDS`, `project-detail/survey-data.ts`) and the app's own rules (`emptyFieldKeys`, `sectionHasContent`, `isSectionShown`, `sectionShownInEdit`, `sectionFieldEntries`, all in `field-visibility-store.ts`; `fieldTypeOf` and `displayValue` in `field-schema.ts`).
     A type with no sample record is a new one as Add creates it (`createRecord`, named by `autoName`, `record-rules.ts`). Frames then follow the app by themselves: a concept added to a type appears.
   - The project's audit log: the sentences are written out from `describe`, `Save` and `Change` in `project-detail/project-audit-tab.tsx` (not exported), with the status labels read from `datasetStatusMeta`.
4. **Lay the page out the way the live page is**, not the way the wireframe was: the Figma frame fixes the style, the app fixes the content and the flow (2.5: a wireframe is re-fitted, never shipped as drawn).
5. **Register and index.** A page at `app/proto/lo-fi-screens/page.tsx` with an index of every frame (grouped, each a link to `#id`), and one entry in `app/proto/page.tsx`. The page is `"use client"` (the app modules it imports are client-only).
6. **Write the header comment** of every file: the source of the words, what is drawn by hand, what is left out and why.
7. **Log it** (`npm run decision:new`): what was drawn, from which screens, what is left out, what was checked. A change of copy in the app that a frame repeats is made in both places.

## Capture

Run the dev server, then take each frame as its own image, by its element, so the caption is not in the picture. Chromium via Playwright; the viewport only needs to be wider than the frame (1560).

```js
import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: process.env.CHROME, ignoreDefaultArgs: ["--hide-scrollbars"] });
const p = await b.newPage({ viewport: { width: 1560, height: 1000 } });
const errors = [];
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await p.goto("http://localhost:3000/proto/lo-fi-screens", { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const ids = await p.$$eval("[data-lofi-frame]", (els) => els.map((e) => e.getAttribute("data-lofi-frame")));
let n = 0;
for (const id of ids) {
  n += 1;
  await p.locator(`[data-lofi-frame="${id}"]`).screenshot({ path: `out/${String(n).padStart(2, "0")}-${id}.png` });
}
console.log(ids.length, "frames; console errors:", errors.length);
await b.close();
```

Each image is 1440px wide and as tall as its frame (about 550 to 3,500px). Put the numbered PNGs somewhere durable (a shared folder); a temporary directory is cleared.

## Check before handing over

- **Zero console errors**, and the frame count equals the index's.
- **Every frame read against its live screen**, in the state it draws: the structure, the order of the rows, the wording. Differences made on purpose (a checklist drawn fully where the app scrolls it, an editor drawn as a line) are named in the file header.
- **Inter's widths:** no label wraps because of the typeface, no table cell runs into the next one (a table ID is `whitespace-nowrap`; a long cell `break-words`; a file name short enough to fit its column), no pill breaks.
- **Placeholders only** and **fixed dates** (rules 2 and 3).
- `npx tsc --noEmit`, `npx eslint app/proto/lo-fi-screens` and `npm run check:contracts` clean.

## What the build runs into

- Reassigning a counter while drawing (a number incremented inside a `map`) fails `react-hooks/immutability`: work the numbers out first (`firsts = steps.map(...)`).
- An apostrophe in JSX text fails `react/no-unescaped-entities`: `&apos;`.
- A popover drawn open over a card needs the card tall enough for it (the card's `minHeight`), or it runs into the next card.
- Prettier is not the repo's format for these files (the repo is written in long lines); do not reformat a whole file to fix one.
- Clearing `.next` while the dev server runs breaks it (a 500 on every page); restart the server after.
- A page that imports app data modules must be `"use client"`, or the build fails on a client-only export.
- The lab opens as one role (the edition's role is fixed; in this repo the Prototype tools bar sets it). Say which role a set was drawn for.

## What the reference set covers (75 frames, registered user)

Add Project (11 frames: Project overview; Project contacts for an organisation and for an unaffiliated individual; Geographic extent; Data collection methodology; Data distribution with no sensitivities, with sensitivities, with First Nations Authorised
Open Data and with an IIA approved restriction; Review and create; Project created); the dataset upload (7: choose the project, Upload files in three states, the acknowledgement with and without additional sensitivities, the upload accepted); the upload
validation (5: running, successful, partly successful, failed, and the Datasets tab); every record type in View, Edit and Manage concepts (48: ten event types, two occurrence types, four observation types); and the project's Audit Log (4: just registered, after
an edit, a change opened, a project with a history). Not drawn: a record's inherited cards (an occurrence or observation added under an event), a record's side-panel version, the dataset's own audit log, the reviewer's screens, and the DLA request.

## Asking for a set

A brief that works: "Draw `<flow>` as lo-fi frames for the BRD, following `.claude/rules/ref-lofi.md`: `<role>`, `<states>`. Compare each frame with the live screen. Put the PNGs in `<folder>`, list what you left out, and log it."
