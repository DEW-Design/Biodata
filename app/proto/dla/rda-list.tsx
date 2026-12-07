"use client";

import { useState, type ReactNode } from "react";
import type { SortDescriptor } from "react-aria-components";
import { Building02, Calendar, Clock, Flag01, Plus, SearchLg, User01 } from "@untitledui/icons";
import { CURRENT_USER_NAME, sortRows, type AgreementScope, type SortValue } from "@/app/pages/_shared/agreement-scope";
import { nearestToExpiry } from "@/app/pages/_shared/agreement-status";
import { AttributeFilterChips } from "@/app/pages/_shared/attribute-filter";
import { FilterMenu } from "@/app/pages/_shared/filter-menu";
import { TaskItem } from "@/app/pages/_shared/home-dashboard";
import { ListEmptyState } from "@/app/pages/_shared/list-empty-state";
import { monthOptions, optionsFromValues, useListFilter, type FilterGetters, type FilterSection } from "@/app/pages/_shared/list-filter";
import { ToolbarSearch } from "@/app/pages/_shared/toolbar-search";
import { Badge, CountBadge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { SectionHeader } from "@/components/application/section-headers/section-headers";
import { Table, TableCard } from "@/components/application/table/table";
import { useFeatureAccess } from "@/lib/use-feature-access";
import { useRoleHref } from "@/lib/use-role-href";
import { formatShortDate, RDA_NAME, rdaStatusMeta, rdaStatusOrder, requestorName, type Rda, type RdaStatus } from "./rda-data";
import { useRdas } from "./rda-store";
import { LAB_ROOT } from "./rda-shell";

// LAB list: the product's DLA list (app/pages/_shared/dla/dla-list.tsx) for the simplified request. A request no longer has locations or an access level, so the
// Locations column and the Access level filter are gone; in the column's place is the proposed start date the requester gave (Not provided where no start is
// critical). The request's ID is the first column and the row is the link, as on every list (CONTRACTS 4.2i). Lab only (CONTRACTS 5.4).

/** Requests awaiting review (for a reviewer only), and the agreement nearest to its end, among the requests this list shows. A banner above the search, as on the product's list,
 *  which counts every request for every role and tells a requester that requests are "awaiting your decision". */
export function RdaBanner({ scope }: { scope: AgreementScope }) {
  const all = useRdas();
  const canReview = useFeatureAccess("dlaApproval");
  const roleHref = useRoleHref();
  const rdas = scope === "mine" ? all.filter((r) => requestorName(r.requestor) === CURRENT_USER_NAME) : all;
  const expiring = nearestToExpiry(rdas);
  const reviewCount = canReview ? rdas.filter((r) => r.status === "under_review").length : 0;
  if (reviewCount === 0 && !expiring) return null;
  return (
    <div className="flex flex-col gap-3">
      {reviewCount > 0 && (
        <TaskItem
          icon={Clock}
          title="Requests awaiting review"
          detail={`${reviewCount} request${reviewCount === 1 ? "" : "s"} awaiting your decision.`}
          status={rdaStatusMeta.under_review.label}
          statusColor={rdaStatusMeta.under_review.badgeColor}
          actionLabel="Review requests"
          actionHref={roleHref(`${LAB_ROOT}?status=under_review`)}
        />
      )}
      {expiring && (
        <TaskItem
          icon={Clock}
          title={expiring.id}
          detail={`${requestorName(expiring.requestor) || "No requestor set"} - expires ${formatShortDate(expiring.validTo)}.`}
          status={rdaStatusMeta[expiring.status].label}
          statusColor={rdaStatusMeta[expiring.status].badgeColor}
          actionLabel="View request"
          actionHref={roleHref(`${LAB_ROOT}/${expiring.id}`)}
        />
      )}
    </div>
  );
}

const sortKeys: Record<string, (r: Rda) => SortValue> = {
  organisation: (r) => r.organisation,
  status: (r) => rdaStatusOrder.indexOf(r.status),
  start: (r) => r.proposedStart,
  updated: (r) => r.updatedAt,
};

const filterGetters: FilterGetters<Rda> = {
  status: (r) => r.status,
  organisation: (r) => r.organisation,
  requestor: (r) => requestorName(r.requestor),
  updated: (r) => r.updatedAt.slice(0, 7),
};

export function RdaList({ scope, initialStatuses = [], banner }: { scope: AgreementScope; initialStatuses?: RdaStatus[]; banner?: ReactNode }) {
  const all = useRdas();
  const scoped = scope === "mine" ? all.filter((r) => requestorName(r.requestor) === CURRENT_USER_NAME) : all;
  const roleHref = useRoleHref();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sort, setSort] = useState<SortDescriptor>({ column: "updated", direction: "descending" });

  const filterSections: FilterSection[] = [
    { id: "status", label: "Status", icon: Flag01, options: rdaStatusOrder.map((id) => ({ id, label: rdaStatusMeta[id].label })) },
    { id: "organisation", label: "Organisation", icon: Building02, searchable: true, options: optionsFromValues(scoped.map((r) => r.organisation)) },
    { id: "requestor", label: "Requestor", icon: User01, searchable: true, options: optionsFromValues(scoped.map((r) => requestorName(r.requestor))) },
    { id: "updated", label: "Updated", icon: Calendar, options: monthOptions(scoped.map((r) => r.updatedAt)) },
  ];
  const filter = useListFilter(filterSections, filterGetters, () => setPage(1), { status: new Set<string>(initialStatuses) });

  const query = search.trim().toLowerCase();
  const matching = scoped.filter(filter.matches).filter((r) => !query || [r.id, r.organisation, requestorName(r.requestor)].some((v) => v.toLowerCase().includes(query)));
  const filtered = sortRows(matching, sort, sortKeys);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SectionHeader.Root className="shrink-0 p-6">
        <SectionHeader.Group>
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <SectionHeader.Heading>{RDA_NAME}</SectionHeader.Heading>
              <CountBadge count={filtered.length} color="brand" />
            </div>
            <SectionHeader.Subheading>{scope === "mine" ? "Requests you submitted, across every status." : "Every request, across every status."}</SectionHeader.Subheading>
          </div>
          <SectionHeader.Actions>
            <Button color="primary" iconLeading={Plus} href={roleHref(`${LAB_ROOT}/new`)}>
              New request
            </Button>
          </SectionHeader.Actions>
        </SectionHeader.Group>
      </SectionHeader.Root>
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
        {banner}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <ToolbarSearch
            label="Search requests"
            placeholder="Search ID, organisation or requestor"
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
          <FilterMenu filter={filter} />
        </div>
        <AttributeFilterChips filter={filter} />
        {filtered.length === 0 ? (
          <ListEmptyState
            icon={SearchLg}
            title="No requests match"
            description="Try a different search, or remove a filter."
            action={{
              label: "Show all requests",
              onPress: () => {
                setSearch("");
                filter.clear();
                setPage(1);
              },
            }}
          />
        ) : (
          <TableCard.Root className="flex min-h-48 flex-1 flex-col">
            <Table
              layout="fixed"
              className="min-w-[840px]"
              bodyScrollable
              aria-label={RDA_NAME}
              sortDescriptor={sort}
              onSortChange={(next) => {
                setSort(next);
                setPage(1);
              }}
            >
              <Table.Header sticky>
                <Table.Head id="id" label="Request" isRowHeader className="w-[19%]" />
                <Table.Head id="organisation" label="Organisation" allowsSorting className="w-[28%]" />
                <Table.Head id="status" label="Status" allowsSorting className="w-[18%]" />
                <Table.Head id="start" label="Proposed start" allowsSorting className="w-[20%]" />
                <Table.Head id="updated" label="Updated" allowsSorting className="w-[15%]" />
              </Table.Header>
              <Table.Body items={paged}>
                {(rda) => (
                  <Table.Row id={rda.id} href={roleHref(`${LAB_ROOT}/${rda.id}`)} textValue={rda.id} className="group data-[href]:cursor-pointer">
                    <Table.Cell>
                      <span className="text-sm font-medium whitespace-nowrap text-primary group-hover:text-brand-700 group-hover:underline">{rda.id}</span>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex flex-col">
                        <span className="text-sm text-secondary">{rda.organisation || <span className="text-quaternary">Not provided</span>}</span>
                        <span className="text-xs text-quaternary">{requestorName(rda.requestor)}</span>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge size="sm" color={rdaStatusMeta[rda.status].badgeColor}>
                        {rdaStatusMeta[rda.status].label}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      {rda.proposedStart ? <span className="text-sm whitespace-nowrap text-tertiary">{formatShortDate(rda.proposedStart)}</span> : <span className="text-sm text-quaternary">Not provided</span>}
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-sm whitespace-nowrap text-tertiary">{formatShortDate(rda.updatedAt)}</span>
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
              totalCount={filtered.length}
            />
          </TableCard.Root>
        )}
      </div>
    </div>
  );
}
