"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { browserStorage, useRehydrate } from "@/app/pages/_shared/zustand-persist";
import { useDlas } from "@/app/pages/_shared/dla/dla-store";
import { useNominations } from "@/app/pages/_shared/nominations/nomination-store";
import { useDatasetApprovals, useDatasets } from "@/app/pages/_shared/dataset-upload/dataset-store";
import { SAMPLE_DATASETS } from "@/app/pages/_shared/dataset-upload/sample-datasets";
import { BATCHES } from "@/app/pages/_shared/vouchers/vm-data";
import { useBatchSummaries } from "@/app/pages/_shared/vouchers/vm-store";
import { useOpenFlaggedConcepts } from "@/app/pages/project-detail/flagged-home-queue";
import type { UserRole } from "@/lib/user-role";
import { alertsFor, type Alert } from "./alerts-data";

// What the person has read, in this browser. Only an update can be read: an action stays until its record moves on (alerts-data.ts), so
// it is never stored here. One browser is one person at a time, and the person is the role being viewed, so the read set is shared by
// roles: an alert key names a record and its status, which the roles that see it read the same way. Lab only (CONTRACTS 5.4).
interface AlertsLabState {
  read: Record<string, true>;
}

const useAlertsLab = create<AlertsLabState>()(
  persist(() => ({ read: {} as Record<string, true> }), {
    name: "biodata-alerts-lab",
    version: 1,
    storage: createJSONStorage(browserStorage),
    skipHydration: true,
  }),
);

export type AlertEntry = Alert & { unread: boolean };

/** The role's alerts, read from the same stores the pages read, with which updates are unread and how to read one or all. */
export function useAlerts(role: UserRole) {
  useRehydrate(useAlertsLab);
  const read = useAlertsLab((s) => s.read);
  const dlas = useDlas();
  const nominations = useNominations();
  const stored = useDatasets();
  const approvals = useDatasetApprovals();
  const flagged = useOpenFlaggedConcepts();
  const summaries = useBatchSummaries();

  // The project's sample uploads are listed beside the ones uploaded here (project-detail/datasets-view.tsx), so an alert reads both.
  const datasets = useMemo(() => [...SAMPLE_DATASETS, ...stored], [stored]);
  const { actions, updates } = useMemo(
    () => alertsFor(role, { dlas, nominations, datasets, approvals, flagged, batches: BATCHES, summaries }),
    [role, dlas, nominations, datasets, approvals, flagged, summaries],
  );

  const entries: AlertEntry[] = useMemo(() => updates.map((u) => ({ ...u, unread: !read[u.key] })), [updates, read]);
  const unread = entries.filter((e) => e.unread).length;
  const markRead = (key: string) => useAlertsLab.setState((s) => (s.read[key] ? s : { read: { ...s.read, [key]: true } }));
  const markAllRead = () => useAlertsLab.setState((s) => ({ read: { ...s.read, ...Object.fromEntries(updates.map((u) => [u.key, true as const])) } }));
  const unreadAgain = () => useAlertsLab.setState({ read: {} });

  return { actions, updates: entries, unread, count: actions.length + unread, markRead, markAllRead, unreadAgain };
}
