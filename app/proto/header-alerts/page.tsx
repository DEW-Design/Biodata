"use client";

import { Suspense, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell01, PieChart03, User01 } from "@untitledui/icons";
import { PrototypeTools } from "@/app/_prototype-tools/prototype-tools";
import { useRegisterTool } from "@/app/_prototype-tools/tools";
import { Tab, TabList, Tabs } from "@/components/application/tabs/tabs";
import { AppHeader } from "@/app/pages/_shared/app-header";
import { HomeDashboardContent } from "@/app/pages/_shared/home-dashboard";
import { GuestAboutAside } from "@/app/pages/_shared/guest-home";
import { LayoutOptionSwitcher } from "@/app/pages/_shared/layout-option-switcher";
import { MobileNavTrigger } from "@/app/pages/_shared/mobile-nav";
import { sectionIcons } from "@/app/pages/_shared/nav-icons";
import { PrimaryRail } from "@/app/pages/_shared/primary-rail";
import { keyHref, navForRole, type NavNode } from "@/lib/registered-user-nav";
import { useRoleHref } from "@/lib/use-role-href";
import { useUserRole } from "@/lib/use-user-role";
import { useAlerts } from "./alerts-store";
import { AlertsBell, type AlertsLayout } from "./alerts-ui";

// LAB: the alert bell in the header, for every persona. A person finds out, from any screen, that something is waiting on them (a to do)
// or that something has happened to a record of theirs (an update), and goes straight to it.
//
// The job (the designer, 3 Dec 2026): "in the current header we want the alert icon. Add alerts persona wise for notifications and actions to
// be performed." So there are two kinds: an action waits on you and stays until the record moves on; an update is news and can be read. Both
// are read from what the product already holds (DLA requests, nominations, datasets, flagged concepts, voucher batches), through the
// role-access matrix, so each persona gets what its role can act on (alerts-data.ts says who gets which). Switch "Viewing as" to see each.
// There is no alert engine: an alert is a record's own status or its own history.
//
// Principles first (0.10): 1 Say less (a row says one thing and offers one next step; more than three of a kind roll into one row),
// 5 Make it obvious (a to do looks different from news, and only news can be read), 6 Reveal in steps (a count on the bell, the list one press
// away), 7 Design every state (nothing, one, many, each persona, a signed-out visitor who has no bell), 3 One system (the header's own
// `activity` slot, the rail's badge, Home's task row). Where they pull apart: Say less against Make it obvious, since one scroll is the
// least to look at and two tabs tell the kinds apart most clearly.
//   A  To do over Updates in one scroll: nothing hidden, the to do first
//   B  Two tabs, To do and Updates: each kind on its own, a count on each
// It builds on /proto/activity-notifications, whose option C was this bell for one example (a dataset's approval).
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this file.

const OPTIONS: { id: AlertsLayout; label: string; description: string }[] = [
  { id: "list", label: "A: One list", description: "1 Say less: To do over Updates, one scroll" },
  { id: "tabs", label: "B: Two tabs", description: "5 Make it obvious, 6 Reveal in steps: To do and Updates apart" },
];

const HREF = (id: AlertsLayout) => `/proto/header-alerts?option=${id}`;

function LabShell({ layout, children }: { layout: AlertsLayout; children: ReactNode }) {
  const router = useRouter();
  const roleHref = useRoleHref();
  const role = useUserRole();
  const nav = navForRole(role);
  const goTo = (s: NavNode) => {
    const key = s.key ?? s.items?.find((i) => i.key)?.key;
    if (key) router.push(roleHref(keyHref(key)));
  };
  return (
    <div className="font-barlow relative flex h-screen flex-col overflow-hidden">
      <PrototypeTools />
      <AppHeader
        mobileNav={<MobileNavTrigger sections={nav} sectionIcons={sectionIcons} activeSection="Home" onSelectSection={(l) => { const s = nav.find((n) => n.label === l); if (s) goTo(s); }} />}
        activity={<AlertsBell layout={layout} />}
      />
      <div className="flex flex-1 overflow-hidden">
        <PrimaryRail sections={nav} activeSection="Home" onSelectSection={goTo} />
        {role === "public-user" ? (
          <GuestAboutAside sectionLabel="Home" />
        ) : (
          <aside aria-label="Section" className="hidden w-[286px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-secondary bg-secondary p-4 lg:flex">
            <div className="flex flex-col gap-1">
              <p className="mb-3 text-xs font-semibold tracking-wide text-quaternary uppercase">Home</p>
              <Tabs orientation="vertical" selectedKey="mine" onSelectionChange={() => {}}>
                <TabList aria-label="Home" orientation="vertical" type="button-brand" fullWidth className="w-full">
                  <Tab id="mine" label="My BioData" icon={User01} />
                  <Tab id="fauna" label="Flora and Fauna Dashboard" icon={PieChart03} />
                </TabList>
              </Tabs>
            </div>
          </aside>
        )}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable]">{children}</main>
      </div>
    </div>
  );
}

function Lab() {
  const params = useSearchParams();
  const role = useUserRole();
  const layout: AlertsLayout = params.get("option") === "tabs" ? "tabs" : "list";
  const { actions, unread, unreadAgain } = useAlerts(role);

  // A way to see the unread state again after reading everything: this is the lab's, not the product's.
  useRegisterTool({
    id: "alerts",
    label: "Alerts",
    barLabel: "Alerts",
    barValue: `${actions.length} to do, ${unread} unread`,
    icon: Bell01,
    options: [{ id: "unread", label: "Mark every update unread", description: "Start again with nothing read" }],
    value: "",
    onChange: () => unreadAgain(),
  });

  return (
    <>
      <LayoutOptionSwitcher ariaLabel="How the alerts list is drawn" options={OPTIONS.map((o) => ({ ...o, href: HREF(o.id) }))} current={layout} />
      <LabShell layout={layout}>
        <HomeDashboardContent />
      </LabShell>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Lab />
    </Suspense>
  );
}
