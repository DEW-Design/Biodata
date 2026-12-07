"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowNarrowRight } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { ActionsGroup, downloadCsv } from "@/app/pages/_shared/agreement-actions";
import { AgreementScopeNav, CURRENT_USER_NAME } from "@/app/pages/_shared/agreement-scope";
import { AppHeader } from "@/app/pages/_shared/app-header";
import { BreadcrumbSwitcher } from "@/app/pages/_shared/breadcrumb-switcher";
import { useDlaScope } from "@/app/pages/_shared/dla/dla-scope";
import { FormSidebarSlotContext } from "@/app/pages/_shared/form-section-list";
import { MobileNavTrigger } from "@/app/pages/_shared/mobile-nav";
import { sectionIcons } from "@/app/pages/_shared/nav-icons";
import { PrimaryRail } from "@/app/pages/_shared/primary-rail";
import { PrototypeTools } from "@/app/_prototype-tools/prototype-tools";
import { useFeatureAccess } from "@/lib/use-feature-access";
import { useRoleHref } from "@/lib/use-role-href";
import { useUserRole } from "@/lib/use-user-role";
import { DLA_SECTION_LABEL, keyHref, navForRole, type NavNode } from "@/lib/registered-user-nav";
import { RDA_NAME, rdaStatusMeta, requestorName } from "./rda-data";
import { useRdas } from "./rda-store";

// LAB shell: the header, the rail and column 2 of the DLA screens (the product's DlaShell, app/pages/_shared/dla/dla-shell.tsx), pointed at the lab's own routes
// (/proto/dla), and named as the business now names it (RDA_NAME). The rail still carries the product's own label (DLA_SECTION_LABEL), because the rail is shared; renaming it, the Add menu and the reports is for when this is folded in. Column 2 is the All requests / My requests switcher on the list, the form's section list on the form, and nothing on a request's own page
// (a record page has no column 2, CONTRACTS 3.7: its way around is the breadcrumb switcher). A rail click on another section goes to that section's page.
// Lab only (CONTRACTS 5.4).

export const LAB_ROOT = "/proto/dla";

function ScopeNav() {
  const rdas = useRdas();
  const canReview = useFeatureAccess("dlaApproval");
  const canAll = useFeatureAccess("dlaAllView");
  return (
    <div className="flex flex-col gap-1">
      <AgreementScopeNav heading="Requests" basePath={LAB_ROOT} defaultScope={canReview ? "all" : "mine"} myLabel="My requests" allLabel="All requests" allIcon={sectionIcons[DLA_SECTION_LABEL]} showAll={canAll} />
      <ActionsGroup
        showCreateReport={false}
        onExportCsv={() =>
          downloadCsv(
            "restricted-data-access-requests.csv",
            ["ID", "Requestor", "Organisation", "Status", "Valid to"],
            rdas.map((r) => [r.id, requestorName(r.requestor), r.organisation, rdaStatusMeta[r.status].label, r.validTo]),
          )
        }
      />
    </div>
  );
}

/** The section crumb of a request's page: a searchable switcher over the requests this role sees, like the product's DlaSwitcher. */
function RdaSwitcher({ currentId }: { currentId: string }) {
  const router = useRouter();
  const roleHref = useRoleHref();
  const rdas = useRdas();
  const { scope } = useDlaScope();
  const items = useMemo(
    () =>
      rdas
        .filter((r) => scope === "all" || requestorName(r.requestor) === CURRENT_USER_NAME)
        .sort((a, b) => a.id.localeCompare(b.id))
        .map((r) => ({ id: r.id, label: r.id, addon: r.organisation || undefined })),
    [rdas, scope],
  );
  return (
    <BreadcrumbSwitcher
      label={RDA_NAME}
      ariaLabel="Switch request"
      placeholder="Search requests"
      items={items}
      currentId={currentId}
      onSelect={(id) => router.push(roleHref(`${LAB_ROOT}/${id}`))}
      viewAllLabel="View all requests"
      onViewAll={() => router.push(roleHref(LAB_ROOT))}
    />
  );
}

export function RdaShell({
  breadcrumbCurrent,
  recordId,
  formSidebar = false,
  children,
}: {
  /** The final crumb (a request's ID, "New request"). When set, the section crumb links back to the list. */
  breadcrumbCurrent?: string;
  /** The request a record page shows: the section crumb becomes a switcher and column 2 goes. */
  recordId?: string;
  /** A form is rendered: column 2 is its section list (the form portals into it through `FormSidebar`). */
  formSidebar?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const role = useUserRole();
  const canAccess = useFeatureAccess("dlaAccess");
  const nav = navForRole(role);
  const roleHref = useRoleHref();
  const [formSlot, setFormSlot] = useState<HTMLElement | null>(null);

  const goToSection = (section: NavNode) => {
    const related = section.key ? section : section.items?.find((item) => item.key);
    if (related?.key === "dla") router.push(roleHref(LAB_ROOT));
    else if (related?.key) router.push(roleHref(keyHref(related.key)));
  };

  const main: ReactNode = canAccess ? (
    children
  ) : (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-12 text-center">
      <h1 className="text-lg font-semibold text-primary">{RDA_NAME}</h1>
      <p className="max-w-sm text-sm text-balance text-tertiary">Restricted data access requests need a free BioData SA account. Create one to request or manage your own.</p>
      <Button color="link-color" size="sm" href={roleHref("/pages/dashboard")} iconTrailing={ArrowNarrowRight}>
        Go to Home
      </Button>
    </div>
  );

  const recordPage = canAccess && !!recordId && !formSidebar;

  return (
    <div className="font-barlow relative flex h-screen flex-col overflow-hidden">
      <PrototypeTools />
      <AppHeader
        mobileNav={
          <MobileNavTrigger
            sections={nav}
            sectionIcons={sectionIcons}
            activeSection={DLA_SECTION_LABEL}
            onSelectSection={(label) => {
              const section = nav.find((s) => s.label === label);
              if (section) goToSection(section);
            }}
          >
            {canAccess && !formSidebar ? () => <ScopeNav /> : undefined}
          </MobileNavTrigger>
        }
        section={
          recordId && canAccess ? (
            <RdaSwitcher currentId={recordId} />
          ) : breadcrumbCurrent && canAccess ? (
            <Link href={roleHref(LAB_ROOT)} className="hit-area hover:text-primary">
              {RDA_NAME}
            </Link>
          ) : (
            RDA_NAME
          )
        }
        current={breadcrumbCurrent}
      />

      <div className="flex flex-1 overflow-hidden">
        <PrimaryRail sections={nav} activeSection={canAccess ? DLA_SECTION_LABEL : null} onSelectSection={goToSection} />

        {!recordPage && (
          <aside aria-label="Section" className="hidden w-[286px] shrink-0 flex-col justify-between gap-6 overflow-y-auto border-r border-secondary bg-secondary p-4 lg:flex">
            {canAccess && formSidebar ? (
              <div ref={setFormSlot} />
            ) : canAccess ? (
              <ScopeNav />
            ) : (
              <p className="mb-3 text-xs font-semibold tracking-wide text-quaternary uppercase">{RDA_NAME}</p>
            )}
          </aside>
        )}

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <FormSidebarSlotContext.Provider value={formSlot}>{main}</FormSidebarSlotContext.Provider>
        </main>
      </div>
    </div>
  );
}
