"use client";

import { Suspense, useMemo, useState, type ReactNode } from "react";
import { Database01, SearchLg, Tag01 } from "@untitledui/icons";
import { Badge, CountBadge } from "@/components/base/badges/badges";
import {
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "@/components/application/tabs/tabs";
import { Table, TableCard } from "@/components/application/table/table";
import { SectionHeader } from "@/components/application/section-headers/section-headers";
import { PrototypeTools } from "@/app/_prototype-tools/prototype-tools";
import {
  AttributeFilterChips,
  useAttributeFilter,
  type Attribute,
} from "@/app/pages/_shared/attribute-filter";
import { FilterMenu } from "@/app/pages/_shared/filter-menu";
import { ListEmptyState } from "@/app/pages/_shared/list-empty-state";
import { RecordBackLink } from "@/app/pages/_shared/record-hero";
import { ToolbarSearch } from "@/app/pages/_shared/toolbar-search";
import { optionsFromValues } from "@/app/pages/_shared/list-filter";
import { useRoleHref } from "@/lib/use-role-href";
import {
  BCM_CONCEPTS,
  BCM_VOCABS,
  FIT_LABEL,
  fitOf,
  type BcmConcept,
  type BcmVocab,
  type Fit,
} from "@/app/pages/_shared/bcm/bcm-concepts";
import { placementsOf } from "@/app/pages/_shared/bcm/bcm-rows";
import "@/app/pages/_shared/bcm/bcm-seed";

// LAB: the BCM concept sheet, traced. Every row of "BCMConceptsinBiodata.xlsx" with the sheet's own answer (a BioData concept that exists, new,
// not needed, archive, or a question), and where the mock project (/proto/bcm-project) put it, or nothing where the sheet says it is not
// needed. The words in the BCM field, BioData level, sheet's answer, vocabulary and notes columns are the sheet's and are not re-worded (CONTRACTS 0.3);
// the "Fit" badge only reads the sheet's answer, and "On the mock project" is read from the placements the seed made, not typed here.
//
// The job: someone checking the sheet against the build finds a BCM field and sees what happened to it. Principles first (0.10): 4 Tell the truth
// (the sheet's words and the build's placements, side by side), 6 Reveal in steps (the concepts, then the BCM's vocabulary tables on their own
// tab), 3 One system (the list pattern: search, the one Filter, a fixed table). Where they pull apart: Say less wants fewer columns and Tell the
// truth wants the sheet's every column; the table keeps them and scrolls sideways under a fixed first column rather than dropping one.
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this folder.

const sentence = (s: string) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

interface Row extends BcmConcept {
  id: string;
  fit: Fit;
  placed: ReturnType<typeof placementsOf>;
}

const ROWS: Row[] = BCM_CONCEPTS.map((c, i) => ({
  ...c,
  id: String(i),
  fit: fitOf(c),
  placed: placementsOf(c),
}));

const FIT_COLOR: Record<Fit, "success" | "brand" | "gray" | "warning"> = {
  maps: "success",
  new: "brand",
  "not-needed": "gray",
  archive: "gray",
  question: "warning",
};

const FIT_COUNT: Record<Fit, string> = {
  maps: "map to a BioData concept",
  new: "new",
  "not-needed": "not needed",
  archive: "archive",
  question: "to confirm",
};

const attributes: Attribute<Row>[] = [
  {
    id: "category",
    label: "BCM category",
    kind: "options",
    options: optionsFromValues(ROWS.map((r) => r.category)),
    get: (r) => r.category,
  },
  {
    id: "fit",
    label: "Sheet's answer",
    kind: "options",
    options: (Object.keys(FIT_LABEL) as Fit[]).map((f) => ({
      id: f,
      label: FIT_LABEL[f],
    })),
    get: (r) => r.fit,
  },
  {
    id: "level",
    label: "BioData level",
    kind: "options",
    options: optionsFromValues(ROWS.map((r) => r.level)),
    get: (r) => r.level,
  },
  {
    id: "placed",
    label: "On the mock project",
    kind: "options",
    options: [
      { id: "yes", label: "Drawn" },
      { id: "no", label: "Not drawn" },
    ],
    get: (r) => (r.placed.length ? "yes" : "no"),
  },
  {
    id: "scoring",
    label: "Feeds a score",
    kind: "options",
    options: [
      { id: "yes", label: "Yes" },
      { id: "no", label: "No" },
    ],
    get: (r) => (r.scoring ? "yes" : "no"),
  },
];

function Cell({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return (
    <span className={muted ? "text-sm text-tertiary" : "text-sm text-primary"}>
      {children}
    </span>
  );
}

function ConceptsTab() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const filter = useAttributeFilter<Row>(attributes, () => setPage(1));
  const query = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      ROWS.filter(
        (r) =>
          filter.matches(r) &&
          (!query ||
            [
              r.category,
              r.field,
              r.inBioData,
              r.level,
              r.notes,
              r.bcmVocab,
              r.suVocab,
            ].some((v) => v.toLowerCase().includes(query))),
      ),
    [filter, query],
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paged = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const reset = () => {
    setSearch("");
    filter.clear();
    setPage(1);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
      <div className="flex shrink-0 items-center gap-3">
        <ToolbarSearch
          label="Search the concept sheet"
          placeholder="Search a field, level or note"
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
        />
        <FilterMenu filter={filter} />
      </div>
      <AttributeFilterChips filter={filter} />
      {rows.length === 0 ? (
        <ListEmptyState
          icon={SearchLg}
          title="No sheet rows match"
          description="Nothing in the sheet fits that search and those filters."
          action={{ label: "Show every row", onPress: reset }}
        />
      ) : (
        <TableCard.Root className="flex min-h-48 flex-1 flex-col">
          <Table
            aria-label="BCM concept sheet"
            layout="fixed"
            bodyScrollable
            className="min-w-[1840px]"
          >
            <Table.Header sticky>
              <Table.Head
                id="category"
                label="BCM category"
                isRowHeader
                className="w-[150px]"
              />
              <Table.Head id="field" label="BCM field" className="w-[220px]" />
              <Table.Head
                id="level"
                label="BioData level"
                className="w-[190px]"
              />
              <Table.Head
                id="answer"
                label="Sheet's answer"
                className="w-[250px]"
              />
              <Table.Head id="fit" label="Fit" className="w-[170px]" />
              <Table.Head
                id="placed"
                label="On the mock project"
                className="w-[300px]"
              />
              <Table.Head id="type" label="Data type" className="w-[130px]" />
              <Table.Head id="vocab" label="Vocabulary" className="w-[220px]" />
              <Table.Head id="notes" label="Notes" className="w-[210px]" />
            </Table.Header>
            <Table.Body items={paged}>
              {(r) => (
                <Table.Row id={r.id} textValue={`${r.category} ${r.field}`}>
                  <Table.Cell>
                    <Cell muted>{sentence(r.category)}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-wrap items-center gap-2">
                      <Cell>{sentence(r.field)}</Cell>
                      {r.scoring && (
                        <Badge size="sm" color="brand">
                          Score
                        </Badge>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{r.level}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell>{sentence(r.inBioData) || "No answer"}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge size="sm" color={FIT_COLOR[r.fit]}>
                      {FIT_LABEL[r.fit]}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    {r.placed.length === 0 ? (
                      <Cell muted>Not drawn</Cell>
                    ) : (
                      <div className="flex flex-col">
                        <Cell>
                          {r.placed[0].host}, {r.placed[0].section}
                        </Cell>
                        <span className="text-xs text-tertiary">
                          {r.placed[0].label}
                          {r.placed.length > 1
                            ? `, and ${r.placed.length - 1} more`
                            : ""}
                        </span>
                      </div>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{r.dataType}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-col">
                      {r.bcmVocab && <Cell>{r.bcmVocab}</Cell>}
                      {r.suVocab && (
                        <span className="text-xs text-tertiary">
                          {r.suVocab}
                        </span>
                      )}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{r.notes}</Cell>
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
  );
}

interface VocabRow extends BcmVocab {
  id: string;
  used: number;
}

const VOCAB_ROWS: VocabRow[] = BCM_VOCABS.map((v, i) => {
  const key = v.table.replace(/\?$/, "").toLowerCase();
  return {
    ...v,
    id: String(i),
    used: BCM_CONCEPTS.filter((c) => c.bcmVocab.toLowerCase() === key).length,
  };
});

function VocabulariesTab() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const query = search.trim().toLowerCase();
  const rows = VOCAB_ROWS.filter(
    (v) =>
      !query ||
      v.table.toLowerCase().includes(query) ||
      v.definition.toLowerCase().includes(query),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paged = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
      <div className="flex shrink-0 items-center gap-3">
        <ToolbarSearch
          label="Search the BCM vocabularies"
          placeholder="Search a table or its definition"
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
        />
      </div>
      {rows.length === 0 ? (
        <ListEmptyState
          icon={SearchLg}
          title="No vocabulary tables match"
          description="Nothing in the sheet fits that search."
          action={{
            label: "Show every table",
            onPress: () => {
              setSearch("");
              setPage(1);
            },
          }}
        />
      ) : (
        <TableCard.Root className="flex min-h-48 flex-1 flex-col">
          <Table
            aria-label="BCM controlled vocabularies"
            layout="fixed"
            bodyScrollable
            className="min-w-[860px]"
          >
            <Table.Header sticky>
              <Table.Head
                id="table"
                label="Table"
                isRowHeader
                className="w-[260px]"
              />
              <Table.Head
                id="definition"
                label="Definition"
                className="w-[360px]"
              />
              <Table.Head
                id="used"
                label="Fields that use it"
                className="w-[140px]"
              />
              <Table.Head
                id="flag"
                label="Sheet's mark"
                className="w-[100px]"
              />
            </Table.Header>
            <Table.Body items={paged}>
              {(v) => (
                <Table.Row id={v.id} textValue={v.table}>
                  <Table.Cell>
                    <Cell>{v.table}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{v.definition}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{v.used || ""}</Cell>
                  </Table.Cell>
                  <Table.Cell>
                    <Cell muted>{v.flag}</Cell>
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
  );
}

function Trace() {
  const roleHref = useRoleHref();
  const counts = (Object.keys(FIT_LABEL) as Fit[]).map((f) => ({
    f,
    n: ROWS.filter((r) => r.fit === f).length,
  }));
  const drawn = ROWS.filter((r) => r.placed.length > 0).length;
  const [tab, setTab] = useState<"concepts" | "vocabularies">("concepts");
  return (
    <div className="font-barlow relative flex h-screen flex-col overflow-hidden bg-primary">
      <RecordBackLink href={roleHref("/proto/bcm-project")}>
        Back to the mock project
      </RecordBackLink>
      <SectionHeader.Root className="shrink-0 p-6 pb-4">
        <SectionHeader.Group>
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <SectionHeader.Heading>BCM concept trace</SectionHeader.Heading>
              <CountBadge count={ROWS.length} color="brand" />
            </div>
            <SectionHeader.Subheading>
              {counts.map((c) => `${c.n} ${FIT_COUNT[c.f]}`).join(", ")}.{" "}
              {drawn} drawn on the mock project.
            </SectionHeader.Subheading>
          </div>
        </SectionHeader.Group>
      </SectionHeader.Root>
      <Tabs
        selectedKey={tab}
        onSelectionChange={(k) => setTab(k as typeof tab)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabList
          type="underline"
          aria-label="BCM sheet"
          className="shrink-0 px-6"
        >
          <Tab id="concepts" icon={Database01} badge={ROWS.length}>
            Concepts
          </Tab>
          <Tab id="vocabularies" icon={Tag01} badge={VOCAB_ROWS.length}>
            Vocabularies
          </Tab>
        </TabList>
        <TabPanel id="concepts" className="flex min-h-0 flex-1 flex-col">
          <ConceptsTab />
        </TabPanel>
        <TabPanel id="vocabularies" className="flex min-h-0 flex-1 flex-col">
          <VocabulariesTab />
        </TabPanel>
      </Tabs>
      <PrototypeTools />
    </div>
  );
}

export default function BcmTracePage() {
  return (
    <Suspense fallback={null}>
      <Trace />
    </Suspense>
  );
}
