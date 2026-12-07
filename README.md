# Dew Design System

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Requires Node.js 20+.

Clone the repo and install dependencies:

```bash
git clone https://github.com/saimaniganahalli1/dew-design-system.git
cd dew-design-system
npm install
```

Then run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the home page by modifying `app/(docs)/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Design system

The docs site (`app/(docs)`) is organized into four sections: **principles** (why the interface is the way it is), **primitives** (design tokens), **components** (UI building blocks), and **patterns** (composed page-level recipes). The list below is generated from `lib/nav.ts`, the single source of truth for site navigation - update that file when adding, removing, or renaming a page and this list will stay accurate.

### Principles

| Page | Description |
| --- | --- |
| [Design principles](/principles) | The nine design principles, read from the decision log and the designer's own words, with the question to ask of a screen and the clauses that hold each; and how an exploration starts from them. A draft for the designer to confirm. |
| [Craft details](/principles/craft) | The details that make the interface feel finished, with their values and where each lives: edges, concentric corners, the type ladder, space, scroll and fade, quiet motion, hit areas and the source's words. |

### Primitives

| Primitive | Description |
| --- | --- |
| [Colours](/primitives/colours) | 12-step colour scale - Gray, Brand, Error, Warning, Success - plus semantic bg/text/ring tokens. |
| [Typography](/primitives/typography) | Type scale, font weights, and the Barlow display/text system. |
| [Spacing](/primitives/spacing) | 4px base grid from 0 to 128px. |
| [Border radius](/primitives/border-radius) | 10-step radius scale from sharp to fully rounded. |
| [Shadows](/primitives/shadows) | Seven elevation levels for cards, dropdowns, and modals. |
| [Icons](/primitives/icons) | All 1,179 Untitled UI icons, searchable, with size and stroke-weight guidance. |
| [Motion](/primitives/motion) | Duration and easing tokens for consistent, purposeful animation. |

### Components

| Component | Description |
| --- | --- |
| [Accordion](/components/accordion) | Expand/collapse title/content list, animated with a real spring (motion/react) - optional single-open behaviour. |
| [Activity feed](/components/activity-feed) | One entry of a feed of what people did - avatar and name, when, the action and its target, with an optional file, labels, quoted comment or message, joined to the next entry by a dotted line. Ingested from Untitled UI. |
| [Alert](/components/alert) | Dismissible banner - floating and full-width layouts, 6 colours, composed from Button/CloseButton/FeaturedIcon. |
| [Avatar](/components/avatar) | User representation - sizes, colour variants, and avatar groups. |
| [Badge](/components/badge) | Status labels - pill and badge-colour styles, 5 documented colours, dot/icon/dismiss variants. |
| [Button](/components/button) | Primary action trigger - 8 colour variants, 5 sizes, icon and loading states. |
| [Button utility](/components/button-utility) | Icon-only button for toolbars and row actions - secondary and tertiary colours, two sizes, tooltip that doubles as the accessible name, optional link. |
| [Carousel](/components/carousel) | Pages through slides of one kind - Embla-based and headless: arrows, dot indicators, swipe and arrow keys, horizontal or vertical, no autoplay. Replaces the hand-built species photo carousel. |
| [Checkbox](/components/checkbox) | Binary selection control with an indeterminate state and two sizes. |
| [Command menu](/components/command-menu) | A search box over a list of actions and records in an overlay - icon, avatar and dot items, descriptions, shortcut keys, sections, a preview and a footer. React Aria. |
| [Date picker](/components/date-picker) | A date or a range of dates chosen from a calendar that opens under a button - a draft until Apply, presets for a range, React Aria. |
| [Dropdown](/components/dropdown) | Menu built on React Aria - icon items, sections, and checkmark/checkbox/radio/toggle selection indicators. |
| [Input](/components/input) | Text field plus specialised variants - password, date, number, payment, tags, file upload, PIN. |
| [Modal](/components/modal) | Overlay dialog built on React Aria - Confirmation, Destructive, and free-form Form variants, plus the base ModalOverlay/Modal/Dialog primitives. |
| [Progress](/components/progress) | Linear progress bar (4 label layouts) plus circular and half-circle indicators, 5 sizes. |
| [Progress steps](/components/progress-steps) | Multi-step progress: icon, number or featured-icon steps with text (horizontal or vertical), minimal dot rows, and a text-with-line bar. |
| [Radio buttons](/components/radio-buttons) | Single-choice selection within a group - optional hint text, horizontal/vertical orientation, two sizes. |
| [Radio groups](/components/radio-groups) | Card-style single-choice selection - icon, avatar, payment, radio, and checkbox layouts, two sizes. |
| [Section headers](/components/section-headers) | Title/subheading/actions row with a bottom border, for page and card section chrome - replaces the hand-rolled version used across /pages/*. |
| [Select](/components/select) | Dropdown selection - single select, searchable combobox, multi-select, tag select, and native select, in three sizes. |
| [Table](/components/table) | React Aria Table - a plain primitive plus TableCard, the full data table with row selection, sorting, and row-actions dropdown. |
| [Tabs](/components/tabs) | React Aria Tabs - 5 horizontal types, 5 vertical types, two sizes, optional icon/badge, full-width layout. |
| [Text editor](/components/text-editor) | Rich text field built on Tiptap - simple or advanced toolbar, bubble menu on selection, optional character limit, invalid and disabled states. |
| [Textarea](/components/textarea) | Multi-line text input - label, hint, tooltip, two sizes, invalid and disabled states. |
| [Toast](/components/toast) | Transient corner notification powered by sonner - 6 colours, optional action, composed from Button/CloseButton/FeaturedIcon. |
| [Toggle](/components/toggle) | Binary switch control with an optional label/hint and a slim track variant, in two sizes. |
| [Tooltip](/components/tooltip) | Hover/focus overlay for supplementary context - 4 placements, description, arrow, delay. |

### Patterns

| Pattern | Description |
| --- | --- |
| [Forms](/patterns/forms) | The one create/edit form pattern: FormPage header, sections, FormRow fields, Back a step / Continue footer, inline errors after a failed attempt. |
| [Navigation](/patterns/navigation) | The sidebar shell's two nav pieces - primary icon rail + contextual sidebar (side nav) and the persistent header bar (top nav). |
| [Tree selection](/patterns/tree-view) | Multi-select file/folder tree composed from Tree view + the base Checkbox - cascading selection and indeterminate parents. |
| [Banners](/patterns/banners) | The one full-width notice under the header - one fact about the screen, one next step, one close control - and the explainer card for how something works. Explore's data-access notice and the Nominations explainer use them. |
| [Filters](/patterns/filters) | The one filter for every table that can be filtered: a Filter button that opens a contextual menu of the attributes, each opening its values beside it (searchable when the list grows with the data), with the filters that are on shown as chips under the toolbar. |
| [Report toolbar](/patterns/report-toolbar) | One row above a report's table: the search, a Parameters button (a popover of what the report is run on, with what is set shown beside it), the Filter and the Columns chooser, so the table gets the screen. Every report uses it. |
| [Audit log](/patterns/audit-log) | The Audit Log tab of a record page - one sentence per status move, newest first, with the person, the status badge and the date, a Current chip on the newest move, and same-person runs under one header. |
| [Map list card](/patterns/map-list-card) | A card that floats over the map and lists what is on it (Explore's results, Map visualise's errors): tabs, a list of result cards that fades out at its foot with one pinned Show N more, no scrollbar, a summary card whose facts are rows, and the key. |
| [Empty states](/patterns/empty-states) | 🚧 Documentation coming soon. |
| [Loading states](/patterns/loading-states) | 🚧 Documentation coming soon. |
| [Feedback](/patterns/feedback) | 🚧 Documentation coming soon. |

Individual components/pages can be toggled on or off in the sidebar via `/config`, backed by `config/design-system.config.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
