"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogTrigger } from "react-aria-components";
import { Bell01, Check, ClipboardCheck, Inbox01 } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { CountBadge } from "@/components/base/badges/badges";
import { Popover } from "@/components/base/select/popover";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { Tab, TabList, TabPanel, Tabs } from "@/components/application/tabs/tabs";
import { whenLabel } from "@/app/pages/_shared/audit-feed";
import { useRoleHref } from "@/lib/use-role-href";
import { useUserRole } from "@/lib/use-user-role";
import { isBiodataAdmin, type UserRole } from "@/lib/user-role";
import { hasFeatureAccess } from "@/config/role-access.config";
import { useAlerts, type AlertEntry } from "./alerts-store";
import type { Alert } from "./alerts-data";

// The header bell and the list it opens. The bell sits in the header's `activity` slot (AppHeader), beside the account control; nothing in the
// product passes that slot yet, so no header changes until the designer decides. The row is the one the Activity lab built, which is Home's
// task row put in a list: a FeaturedIcon leading, a 14/500 primary title with a 14/400 tertiary line under it, the date under that as the
// audit feed writes it (`whenLabel`), and the whole row is the link, with the unread dot at the right. The count on the bell is the
// rail's own badge. The section label ("To do", "Updates") is column 2's section label. Every line of copy is Proposed, for the designer.
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this file.

export type AlertsLayout = "list" | "tabs";

// The whole row is the link (as the notifications popover in /proto/post-6-oct draws its rows): the row names what happened, and pressing it goes there. No text button repeats it.
const ROW_LINK = "flex w-full items-start gap-3 px-4 py-4 text-left outline-focus-ring hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2";

function AlertRow({ alert, onOpen }: { alert: Alert & { unread?: boolean }; onOpen: () => void }) {
  const roleHref = useRoleHref();
  return (
    <li>
      <Link href={roleHref(alert.action.href)} onClick={onOpen} className={ROW_LINK}>
        <FeaturedIcon icon={alert.icon} color={alert.tone} theme="light" size="sm" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm font-medium text-primary text-balance">{alert.title}</span>
          {alert.detail && <span className="line-clamp-2 text-sm text-tertiary text-balance">{alert.detail}</span>}
          {alert.at && <span className="text-xs text-tertiary tabular-nums">{whenLabel(alert.at)}</span>}
        </span>
        {alert.unread && (
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-solid">
            <span className="sr-only">Unread</span>
          </span>
        )}
      </Link>
    </li>
  );
}

const LIST = "m-0 flex list-none flex-col p-0 [&>li]:border-t [&>li]:border-secondary [&>li:first-child]:border-t-0";

function SectionLabel({ children, count }: { children: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 border-t border-secondary bg-secondary px-4 py-2 first:border-t-0">
      <p className="text-xs font-semibold tracking-wide text-quaternary uppercase">{children}</p>
      {count ? <CountBadge count={count} /> : null}
    </div>
  );
}

/** What this role will be told once it has something, said as what to expect rather than "No alerts". */
function expectLine(role: UserRole, part: "todo" | "updates" | "both"): string {
  const reviewer = isBiodataAdmin(role) || hasFeatureAccess("dlaApproval", role) || hasFeatureAccess("nominationReview", role) || hasFeatureAccess("datasetReview", role);
  if (part === "todo") return reviewer ? "A request, nomination or dataset waiting for your review will appear here." : "A draft to finish, or a request that needs your answer, will appear here.";
  if (part === "updates") return "News about your requests, nominations and datasets will appear here.";
  return reviewer ? "What is waiting for your review, and news about your own requests, will appear here." : "A draft to finish, or news about your requests and datasets, will appear here.";
}

function Empty({ title, line }: { title: string; line: string }) {
  return (
    <div className="flex flex-col items-center gap-1 p-8 text-center">
      <p className="text-sm font-medium text-primary">{title}</p>
      <p className="max-w-xs text-sm text-balance text-tertiary">{line}</p>
    </div>
  );
}

/**
 * The header bell. `layout` is the lab's two ways of drawing the list: "list" puts To do over Updates in one scroll, "tabs" gives each its own
 * tab. A signed-out visitor has no bell: there is nothing of theirs to be told about.
 */
export function AlertsBell({ layout }: { layout: AlertsLayout }) {
  const role = useUserRole();
  const { actions, updates, unread, count, markRead, markAllRead } = useAlerts(role);
  const [tab, setTab] = useState<"todo" | "updates" | null>(null);
  if (role === "public-user") return null;

  const shownTab = tab ?? (actions.length ? "todo" : "updates");
  const label = count ? `Alerts, ${actions.length} to do, ${unread} unread` : "Alerts";
  const nothing = actions.length === 0 && updates.length === 0;

  return (
    <DialogTrigger>
      <span className="relative flex">
        <ButtonUtility icon={Bell01} size="sm" color="tertiary" tooltip="Alerts" aria-label={label} />
        {count > 0 && (
          <span aria-hidden="true" className="pointer-events-none absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-error-solid text-[10px] font-semibold tabular-nums text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
      <Popover size="auto" placement="bottom end" offset={8} className="w-[min(92vw,440px)] rounded-xl py-0">
        <Dialog aria-label="Alerts" className="flex max-h-[min(72vh,560px)] flex-col outline-hidden">
          {({ close }) => {
            const open = (a: Alert & { unread?: boolean }) => () => {
              if (a.kind === "update") markRead(a.key);
              close();
            };
            const todo = actions.length ? (
              <ul className={LIST}>
                {actions.map((a) => (
                  <AlertRow key={a.key} alert={a} onOpen={open(a)} />
                ))}
              </ul>
            ) : (
              <Empty title="Nothing needs you" line={expectLine(role, "todo")} />
            );
            const news = updates.length ? (
              <ul className={LIST}>
                {updates.map((u: AlertEntry) => (
                  <AlertRow key={u.key} alert={u} onOpen={open(u)} />
                ))}
              </ul>
            ) : (
              <Empty title="No updates" line={expectLine(role, "updates")} />
            );
            return (
              <>
                <div className={`flex shrink-0 items-center justify-between gap-3 px-4 py-4${layout === "tabs" ? "" : " border-b border-secondary"}`}>
                  <h2 className="text-base font-semibold text-primary">Alerts</h2>
                  {unread > 0 && (
                    <Button color="link-gray" size="sm" iconLeading={Check} onPress={markAllRead}>
                      Mark all as read
                    </Button>
                  )}
                </div>
                {layout === "tabs" ? (
                  <Tabs selectedKey={shownTab} onSelectionChange={(k) => setTab(k === "updates" ? "updates" : "todo")} className="flex min-h-0 flex-1 flex-col">
                    <div className="shrink-0 px-4">
                      <TabList aria-label="Alerts" type="underline" size="sm">
                        <Tab id="todo" label="To do" icon={ClipboardCheck} badge={actions.length} />
                        <Tab id="updates" label="Updates" icon={Inbox01} badge={unread} />
                      </TabList>
                    </div>
                    <TabPanel id="todo" className="min-h-0 flex-1 overflow-y-auto">
                      {todo}
                    </TabPanel>
                    <TabPanel id="updates" className="min-h-0 flex-1 overflow-y-auto">
                      {news}
                    </TabPanel>
                  </Tabs>
                ) : nothing ? (
                  <Empty title="Nothing needs you" line={expectLine(role, "both")} />
                ) : (
                  <div className="min-h-0 flex-1 overflow-y-auto">
                    {actions.length > 0 && <SectionLabel count={actions.length}>To do</SectionLabel>}
                    {actions.length > 0 && todo}
                    {updates.length > 0 && <SectionLabel count={unread}>Updates</SectionLabel>}
                    {updates.length > 0 && news}
                  </div>
                )}
              </>
            );
          }}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
