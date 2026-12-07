"use client";

import { useState } from "react";
import type { SortDescriptor } from "react-aria-components";
import { SearchMd } from "@untitledui/icons";
import { Input } from "@/components/base/input/input";
import { CountBadge } from "@/components/base/badges/badges";
import { Table, TableCard } from "@/components/application/table/table";
import { SectionHeader } from "@/components/application/section-headers/section-headers";
import { sortRows, type SortValue } from "@/app/pages/_shared/agreement-scope";

// /proto index - a plain list of every prototype lab under app/proto/**, so opening /proto shows
// what's currently being explored instead of a 404. Per direct request: "borrow the same table as
// that in the design system" - this is the real `TableCard`/`Table`/`SectionHeader` combination
// every collection screen uses (see project-list-content.tsx), not a lookalike.
//
// This page itself is not a prototype and not a documented product screen - it's an index, the
// same "not added to lib/nav.ts, reached by direct URL" convention every /proto lab already
// follows. No shell (AppHeader/PrimaryRail): /proto labs are explicitly exempt from the
// three-column contract (CONTRACTS.md 3.1-3.5), and an index of them keeps that same exemption.
//
// The route list below is maintained by hand, the same way this file's own description column is
// a paraphrase of each lab's own header comment - it isn't generated from the filesystem, so a new
// lab needs one line added here when it's created.
interface ProtoEntry {
  route: string;
  description: string;
}

const PROTO_LABS: ProtoEntry[] = [
  {
    route: "activity-notifications",
    description: "Where a person is told something needs them or has happened to their request (Activity): a panel on Home, a page, or a bell in the header. A dataset submitted for approval tells the admin; its approval tells the uploader. Emulated.",
  },
  {
    route: "admin-dashboard-options",
    description: "What biodata-admin should see on Home, instead of the registered-user dashboard it gets by default.",
  },
  {
    route: "bcm-project",
    description: "A Bushland Condition Monitoring project, in the real project page: a Site, its Visits (the BCM assessments), and each BCM tab as records (red alert weeds, plant diversity, structural diversity, tree health, ferals, fauna), with the twelve visit scores worked out from them. BCM is its Systematic methodology. Traced row by row from the concept sheet at /proto/bcm-project/trace.",
  },
  {
    route: "collection-sidebar",
    description: "Column 2 for a List to deep dive collection (DSA, DLA): Actions, Status Tabs, My Items.",
  },
  {
    route: "column-2",
    description: "What column 2 holds once the actions sit on the page: label only, views and facets, grouped facets (chosen, now the Template Finder), chips with no column, and the rule drawn across five screens.",
  },
  {
    route: "dashboard-options",
    description: "How much more the registered-user dashboard should say beyond \"Hi, Olivia\" and three KPI numbers.",
  },
  {
    route: "data-provenance",
    description: "Dataset as a tree axis alongside Site. Superseded - the confirmed data model doesn't need it.",
  },
  {
    route: "dla",
    description: "The Restricted data access request (DLA) with its request form simplified: one page, no locations or access level, no review step. Purpose of data use is mandatory (the reason, or legislative compliance), the agreement period is an optional proposed start date (the agreement runs for one year), and your information comes from your account with a required organisation and key contact. The reviewer reads the request, attaches the signed agreement and approves.",
  },
  {
    route: "header-alerts",
    description: "An alert bell in the header for every persona: what waits on you (a draft to finish, a request to review, a dataset to approve) and what has happened to your records (approved, rejected, returned), read from the real DLA, nomination, dataset, flagged concept and voucher data through the role-access matrix. One list or two tabs.",
  },
  {
    route: "home-cleanup",
    description: "The registered user's Home, audited with the design foundations: today, cleaned (headings, duplicate counts, restated status, contrast), and leaner (no Quick actions, tighter lower blocks).",
  },
  {
    route: "layouts",
    description: "How much room the table gets on a report's record page: the gradient card, a slim header, a folding column 2, or a facet panel. Reads the table's real size.",
  },
  {
    route: "post-6-oct",
    description: "The layout locked at subtraction step 1: no header and no column 2, a quiet nested rail (account, search and Add at the top), open pages as tabs, one slim bar over an inset panel, views as tabs. Opens as the Super Admin, the largest scope.",
  },
  {
    route: "project-access",
    description: "What a Project Manager controls: access set on each person in Add Project's Project contacts, and a Project access tab on the project page to change it later.",
  },
  {
    route: "occurrence-add",
    description: "Adding an occurrence under an event: Occurrence details open, the rest folded; Temporal details, Observers and Location are inherited from the parent event (read from it, not stored), marked as inherited, and can be overridden. Methodology, parent and type emulated.",
  },
  {
    route: "project-detail",
    description: "project-detail's Overview tab and records tree, before both were folded into the real page.",
  },
  {
    route: "project-header",
    description: "Where a project's owner, contacts and record counts should live on the project-detail header.",
  },
  {
    route: "project-sidebar",
    description: "How project-detail's contextual sidebar should group a project's nested records at scale.",
  },
  {
    route: "public-user",
    description: "The signed-out guest Home landing: the gradient card, and what column 2 explains about BioData SA.",
  },
  {
    route: "public-user-explorations",
    description: "Turning the guest dashboard into an account-creation nudge. Superseded by /proto/public-user.",
  },
  {
    route: "site-map",
    description: "A Pages map for the Prototype tools bar: every screen laid out to jump to, as columns by area, a tree, or a search-first list. Shows which screens the viewed role can open.",
  },
  {
    route: "project-owners",
    description: "Data owners and their project officers for a project with several owners and many officers: accordions of owners that open to a line per officer or to names with a card, a table of who to contact with the officers in a dialog, or one directory with search and filter. Officers are marked Current or Not active.",
  },
  {
    route: "project-overview",
    description: "The whole project Overview rethought as a reflection of Add Project, on the project the flow itself creates from its sample answers: the page as it is, a one-column briefing in the flow's three chapters, a map-led layout, and folded chapters that say their answer while closed. Officers are marked Current or Not active.",
  },
  {
    route: "project-people",
    description: "How a person on the project Overview is drawn: as it is, the name leading, an avatar leading, or a card per person. The real Overview, with the number of people and the role as controls.",
  },
  {
    route: "tab-icons",
    description: "Icons on the underline tabs: text only, an icon on every tab, or an icon on the selected tab.",
  },
  {
    route: "typography",
    description: "Typography, before and after: Barlow throughout against Barlow headings with Aptos for the body and Aptos Mono (slashed zero) for numbers, on the real project page, Projects list and Add project, and as a specimen of real components side by side.",
  },
  {
    route: "tools",
    description: "One home for the preview tools (role, layout options, upload result). The status bar was chosen and is now on every screen; the dock and launcher stay for the record.",
  },
  {
    route: "dataset-ingestion",
    description: "Where a dataset's ingestion progress lives on the project page: a notice, a card in the records tree, or a chip. Simulated run.",
  },
  {
    route: "occurrence-add",
    description: "Adding an occurrence under an event: occurrence details open, the rest folded; Temporal details, Observers and Location inherited from the parent event (read from it, not stored).",
  },
  {
    route: "project-owners",
    description: "A project with several owners and many officers: accordions of owners, a table of owners, and the officer cards.",
  },
  {
    route: "project-overview",
    description: "The Overview rethought as a reflection of Add Project, on the project the flow itself creates from its sample answers.",
  },
  {
    route: "geographic-extent",
    description: "Four ways to capture a project's area in Add Project: the picker as it is, a list of areas, a coordinates table, one box.",
  },
  {
    route: "map-drawing",
    description: "The flow of choosing a shape, drawing it and seeing its coordinates: the areas variant as it is, a panel, everything on the map, and check it first.",
  },
  {
    route: "expand-and-draw",
    description: "The form holds a summary and one button; the drawing is done in a workspace that takes the window: the product's own expand, a map with a panel beside it, and everything on the map.",
  },
];

const protoSortKeys: Record<string, (p: ProtoEntry) => SortValue> = {
  route: (p) => p.route,
};

export default function ProtoIndexPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sort, setSort] = useState<SortDescriptor>({ column: "route", direction: "ascending" });

  const query = search.trim().toLowerCase();
  const matching = PROTO_LABS.filter(
    (p) => !query || p.route.toLowerCase().includes(query) || p.description.toLowerCase().includes(query),
  );
  const rows = sortRows(matching, sort, protoSortKeys);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="font-barlow flex min-h-screen flex-col bg-primary">
      <div className="flex min-h-0 flex-1 flex-col">
        <SectionHeader.Root className="shrink-0 p-6">
          <SectionHeader.Group>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <SectionHeader.Heading>Prototype labs</SectionHeader.Heading>
                <CountBadge count={rows.length} color="brand" />
              </div>
              <SectionHeader.Subheading>
                Every exploration under /proto/** - throwaway routes, imported by nothing, kept as evidence of the directions considered.
              </SectionHeader.Subheading>
            </div>
          </SectionHeader.Group>
        </SectionHeader.Root>

        <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
          <div className="w-full max-w-sm shrink-0">
            <Input
              aria-label="Search prototype labs"
              size="sm"
              icon={SearchMd}
              placeholder="Search by route or description"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
            />
          </div>

          {rows.length === 0 ? (
            <p className="py-6 text-sm text-tertiary">No prototype labs match your search.</p>
          ) : (
            <TableCard.Root className="flex min-h-48 flex-1 flex-col">
              <Table
                aria-label="Prototype labs"
                bodyScrollable
                sortDescriptor={sort}
                onSortChange={(next) => {
                  setSort(next);
                  setPage(1);
                }}
              >
                <Table.Header sticky>
                  <Table.Head id="route" label="Route" allowsSorting isRowHeader />
                  <Table.Head id="description" label="Description" />
                </Table.Header>
                <Table.Body items={pagedRows}>
                  {(entry) => (
                    <Table.Row id={entry.route} href={`/proto/${entry.route}`} textValue={entry.route} className="group data-[href]:cursor-pointer">
                      <Table.Cell>
                        <span className="text-sm font-medium text-primary group-hover:text-brand-700 group-hover:underline">/proto/{entry.route}</span>
                      </Table.Cell>
                      <Table.Cell>
                        <span className="text-sm text-tertiary">{entry.description}</span>
                      </Table.Cell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table>
              <TableCard.PaginationNumbered
                page={currentPage}
                pageCount={pageCount}
                onPageChange={setPage}
                pageSize={pageSize}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
                totalCount={rows.length}
              />
            </TableCard.Root>
          )}
        </div>
      </div>
    </div>
  );
}
