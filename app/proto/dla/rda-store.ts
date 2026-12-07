"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { autoTransitions } from "@/app/pages/_shared/agreement-status";
import { browserStorage, useHydrated, useRehydrate } from "@/app/pages/_shared/zustand-persist";
import { CURRENT_USER_NAME } from "@/app/pages/_shared/agreement-scope";
import { nextRdaId, REVIEWING_ADMIN_NAME, requestorName, seedRdas, todayIso, type Rda, type RdaApproveInput, type RdaDraft, type RdaPerson, type RdaStatus } from "./rda-data";

// LAB store: the Restricted data access requests, in localStorage under a key of their own, so the lab never touches the product's DLA records (CONTRACTS 5.4).
// The same transitions as the product's (dla-store.ts): Save draft, Submit, Start review, Put on hold and Resume, Approve (straight to Active when the
// agreement's start has arrived), Reject, Cancel. Approved to Active and Active to Closed are made by the clock, at read time.

function actorName(p: RdaPerson): string {
  return requestorName(p) || CURRENT_USER_NAME;
}

function resolve(list: Rda[]): Rda[] {
  const today = todayIso();
  return list.map((r) => {
    const system = autoTransitions(r.status, r.validFrom, r.validTo, today);
    return system.length ? { ...r, status: system[system.length - 1].status, history: [...r.history, ...system] } : r;
  });
}

const useRdaStore = create<{ rdas: Rda[] }>()(
  persist(() => ({ rdas: seedRdas }), {
    name: "biodata-proto-dla-restricted",
    version: 1,
    storage: createJSONStorage(browserStorage),
    skipHydration: true,
  }),
);

export function useRdasHydrated(): boolean {
  useRehydrate(useRdaStore);
  return useHydrated(useRdaStore);
}

function commit(next: Rda[]) {
  useRdaStore.setState({ rdas: next });
}

function transition(id: string, status: RdaStatus, by: string, patch: Partial<Rda> = {}, note?: string) {
  const now = todayIso();
  commit(
    useRdaStore.getState().rdas.map((r) => {
      if (r.id !== id) return r;
      const base = resolve([r])[0];
      return { ...base, ...patch, status, updatedAt: now, history: [...base.history, { status, at: now, by, ...(note ? { note } : {}) }] };
    }),
  );
}

export function useRdas(): Rda[] {
  useRehydrate(useRdaStore);
  const rdas = useRdaStore((s) => s.rdas);
  return useMemo(() => resolve(rdas), [rdas]);
}

export function useRda(id: string | undefined): Rda | undefined {
  const all = useRdas();
  return id ? all.find((r) => r.id === id) : undefined;
}

/** Save draft stays a Draft. Submit moves a new request or a draft to Submitted; a request already past Draft keeps its status when it is edited. */
export function saveRda(draft: RdaDraft, intent: "draft" | "submit", existingId?: string): Rda {
  const rdas = useRdaStore.getState().rdas;
  const now = todayIso();
  const existing = existingId ? resolve(rdas).find((r) => r.id === existingId) : undefined;
  const status: RdaStatus = intent === "draft" ? "draft" : existing && existing.status !== "draft" ? existing.status : "submitted";
  const changed = !existing || existing.status !== status;
  const history = [...(existing?.history ?? []), ...(changed ? [{ status, at: now, by: actorName(draft.requestor) }] : [])];
  const record: Rda = existing ? { ...existing, ...draft, status, updatedAt: now, history } : { ...draft, id: nextRdaId(rdas), status, submittedAt: now, updatedAt: now, history };
  commit(existing ? rdas.map((r) => (r.id === record.id ? record : r)) : [...rdas, record]);
  return record;
}

export const startRdaReview = (id: string) => transition(id, "under_review", REVIEWING_ADMIN_NAME);
export const holdRdaReview = (id: string) => transition(id, "on_hold", REVIEWING_ADMIN_NAME);
export const resumeRdaReview = (id: string) => transition(id, "under_review", REVIEWING_ADMIN_NAME);

/** Approve: sets the agreement's period, attaches the physical agreement, and records a Custom DLA's note. Active at once if the start has arrived, otherwise Approved until it does. */
export function approveRda(id: string, input: RdaApproveInput) {
  transition(id, input.validFrom && input.validFrom <= todayIso() ? "active" : "approved", REVIEWING_ADMIN_NAME, input);
}

export const rejectRda = (id: string, rejectionReason: string) => transition(id, "rejected", REVIEWING_ADMIN_NAME, { rejectionReason }, rejectionReason);

export function cancelRda(id: string) {
  const rda = useRdaStore.getState().rdas.find((r) => r.id === id);
  transition(id, "cancelled", rda ? actorName(rda.requestor) : REVIEWING_ADMIN_NAME);
}

export function deleteRda(id: string) {
  commit(useRdaStore.getState().rdas.filter((r) => r.id !== id));
}
