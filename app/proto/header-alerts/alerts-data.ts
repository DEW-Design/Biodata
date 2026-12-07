import type { FC } from "react";
import { Feather, FileCheck02, Flag01, FileLock01, SwitchHorizontal01, UploadCloud02 } from "@untitledui/icons";
import { CURRENT_USER_NAME } from "@/app/pages/_shared/agreement-scope";
import { dlaStatusMeta, requestorName, type Dla } from "@/app/pages/_shared/dla/dla-data";
import type { Dataset } from "@/app/pages/_shared/dataset-upload/dataset-data";
import { NOMINATION_ROOT, nominationStatusMeta, type Nomination } from "@/app/pages/_shared/nominations/nomination-data";
import { projectTabPath } from "@/app/pages/_shared/project-routes";
import { SOURCE_LABEL, VM_ROOT, type VmBatch } from "@/app/pages/_shared/vouchers/vm-data";
import type { BatchSummary } from "@/app/pages/_shared/vouchers/vm-store";
import { hasFeatureAccess } from "@/config/role-access.config";
import { isBiodataAdmin, type UserRole } from "@/lib/user-role";

// The alerts behind the header bell, worked out from what the product already holds. Nothing here is invented (CONTRACTS 0.3): an alert
// is a record's own status or its own history, read the way the record's page reads it. There is no alert engine and none is built.
//
// Two kinds, told apart because they behave differently (principle 5, make it obvious):
//   action  Something is waiting on this person. It stays until the record moves on, so it cannot be "read" or dismissed: opening it
//           and doing nothing leaves it there. Read from a record's CURRENT status.
//   update  Something happened to a record of theirs. It is news, so it can be read. Read from the LATEST move in the record's history
//           that someone else made, for a record that is not an action for them.
//
// Who gets which is decided from the role-access matrix (`hasFeatureAccess`, 3.4), never from a role name here:
//   everyone signed in   their own DLA requests, nominations and datasets (dlaAccess, nominationAccess, datasetUpload)
//   dlaApproval          DLA requests waiting for review
//   nominationReview     nominations waiting for review
//   datasetReview        datasets under review, waiting for approval
//   BioData Admin        open flagged concepts (the queue Home already shows them)
//   voucherManagement    voucher batches with a difference still to decide (the Super Admin alone)
// A signed-out visitor has no alerts: there is nothing of theirs to be told about.
//
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this file.

export type AlertKind = "action" | "update";
export type AlertTone = "brand" | "warning" | "success" | "error" | "gray";

export interface Alert {
  /** Stable across renders and unique: the record, and the status it is at. An update that moves on is a new alert. */
  key: string;
  kind: AlertKind;
  tone: AlertTone;
  icon: FC<{ className?: string }>;
  title: string;
  detail?: string;
  /** `YYYY-MM-DD`. */
  at: string;
  action: { label: string; href: string };
}

/** Past this many of one kind of action, the rows are rolled into one that opens the list: a queue of 40 is a screen, not a popover. */
export const ROLL_UP_AFTER = 3;

export interface AlertSources {
  dlas: Dla[];
  nominations: Nomination[];
  datasets: Dataset[];
  /** Datasets an admin has approved, by id: an approval wins over the status the dataset was stored with. */
  approvals: Record<string, { at: string; by: string }>;
  /** Open flagged concepts across every project, the ones waiting longest first. */
  flagged: { projectCode: string; daysWaiting: number | null }[];
  batches: VmBatch[];
  summaries: Map<string, BatchSummary>;
}

const DLA_ROOT = "/pages/dla";
const FLAGGED_PATH = "/pages/flagged-concepts";

/** The newest history move that someone other than the viewer made. */
function lastMoveByOthers<E extends { by: string; at: string }>(history: E[]): E | undefined {
  return [...history].reverse().find((e) => e.by !== CURRENT_USER_NAME);
}

/** "Approved by Jane"; a move the clock made has no person to name, so it has no line. */
const byLine = (label: string, by: string) => (by === "System" ? undefined : `${label} by ${by}`);

const newest = (a: Alert, b: Alert) => b.at.localeCompare(a.at) || a.key.localeCompare(b.key);

/** More than `ROLL_UP_AFTER` rows of one kind become one row that says how many and opens the list. */
function rolled(rows: Alert[], summary: (n: number) => { title: string; detail?: string; label: string; href: string }): Alert[] {
  if (rows.length <= ROLL_UP_AFTER) return rows;
  const s = summary(rows.length);
  return [{ ...rows[0], key: `${rows[0].key.split(":")[0]}:all`, title: s.title, detail: s.detail, action: { label: s.label, href: s.href } }];
}

// ── Actions ──

function reviewActions(role: UserRole, src: AlertSources): Alert[] {
  const out: Alert[] = [];
  if (hasFeatureAccess("dlaApproval", role)) {
    const rows = src.dlas
      .filter((d) => d.status === "submitted" || d.status === "under_review")
      .map<Alert>((d) => ({
        key: `dla:${d.id}:${d.status}`,
        kind: "action",
        tone: "warning",
        icon: FileLock01,
        title: `DLA request ${d.id} is waiting for review`,
        detail: `${requestorName(d.requestor)}, ${d.requestor.organisation}`,
        at: d.submittedAt,
        action: { label: "Review request", href: `${DLA_ROOT}/${d.id}` },
      }))
      .sort(newest);
    out.push(...rolled(rows, (n) => ({ title: `${n} DLA requests are waiting for review`, detail: "Submitted or under review", label: "Open DLA requests", href: DLA_ROOT })));
  }
  if (hasFeatureAccess("nominationReview", role)) {
    const rows = src.nominations
      .filter((n) => n.status === "submitted" || n.status === "under_review")
      .map<Alert>((n) => ({
        key: `nomination:${n.id}:${n.status}`,
        kind: "action",
        tone: "warning",
        icon: Feather,
        title: `Nomination ${n.id} is waiting for review`,
        detail: `${n.kind === "location" ? n.location?.name : n.speciesId}, nominated by ${n.nominator.name}`,
        at: n.updatedAt,
        action: { label: "Review nomination", href: `${NOMINATION_ROOT}/${n.id}` },
      }))
      .sort(newest);
    out.push(...rolled(rows, (n) => ({ title: `${n} nominations are waiting for review`, detail: "Submitted or under review", label: "Open nominations", href: NOMINATION_ROOT })));
  }
  if (hasFeatureAccess("datasetReview", role)) {
    const rows = src.datasets
      .filter((d) => d.status === "under_review" && !src.approvals[d.id])
      .map<Alert>((d) => ({
        key: `dataset:${d.id}:${d.status}`,
        kind: "action",
        tone: "warning",
        icon: UploadCloud02,
        title: `Dataset ${d.id} is waiting for approval`,
        detail: `${d.projectCode}, uploaded by ${d.uploadedBy}`,
        at: d.uploadedAt,
        action: { label: "Review dataset", href: projectTabPath(d.projectId, "datasets") },
      }))
      .sort(newest);
    out.push(...rolled(rows, (n) => ({ title: `${n} datasets are waiting for approval`, detail: "Under review", label: "Open projects", href: "/pages/project-list" })));
  }
  if (isBiodataAdmin(role) && src.flagged.length) {
    const projects = new Set(src.flagged.map((f) => f.projectCode)).size;
    const longest = Math.max(0, ...src.flagged.map((f) => f.daysWaiting ?? 0));
    out.push({
      key: "flagged:all",
      kind: "action",
      tone: "warning",
      icon: Flag01,
      title: src.flagged.length === 1 ? "1 flagged concept is open" : `${src.flagged.length} flagged concepts are open`,
      detail: `${projects === 1 ? "1 project" : `${projects} projects`}, the longest waiting ${longest} ${longest === 1 ? "day" : "days"}`,
      at: "",
      action: { label: "Review flagged concepts", href: FLAGGED_PATH },
    });
  }
  if (hasFeatureAccess("voucherManagement", role)) {
    const toReview = (b: VmBatch) => src.summaries.get(b.id)?.toReview ?? 0;
    const rows = src.batches
      .filter((b) => src.summaries.get(b.id)?.status === "review")
      .map<Alert>((b) => ({
        key: `voucher:${b.id}`,
        kind: "action",
        tone: "warning",
        icon: SwitchHorizontal01,
        title: `Voucher batch ${b.id} has ${toReview(b)} ${toReview(b) === 1 ? "record" : "records"} to review`,
        detail: `${SOURCE_LABEL[b.source]} scan`,
        at: b.ranOn,
        action: { label: "Review batch", href: `${VM_ROOT}/${b.id}` },
      }))
      .sort(newest);
    out.push(...rolled(rows, (n) => ({ title: `${n} voucher batches have records to review`, label: "Open Voucher Management", href: VM_ROOT })));
  }
  return out;
}

/** The person's own records that wait on them: a draft to finish, a request on hold or returned, an upload that failed. */
function ownActions(role: UserRole, src: AlertSources): Alert[] {
  const out: Alert[] = [];
  if (hasFeatureAccess("dlaAccess", role) || isBiodataAdmin(role)) {
    for (const d of src.dlas) {
      if (requestorName(d.requestor) !== CURRENT_USER_NAME) continue;
      if (d.status !== "draft" && d.status !== "on_hold") continue;
      const hold = d.status === "on_hold";
      out.push({
        key: `dla:${d.id}:${d.status}`,
        kind: "action",
        tone: "warning",
        icon: FileLock01,
        title: hold ? `DLA request ${d.id} is on hold` : `DLA request ${d.id} is still a draft`,
        detail: hold ? ([...d.history].reverse().find((e) => e.status === "on_hold")?.note ?? "The reviewer is waiting for information from you") : undefined,
        at: d.updatedAt,
        action: { label: hold ? "Respond" : "Continue request", href: `${DLA_ROOT}/${d.id}` },
      });
    }
  }
  if (hasFeatureAccess("nominationAccess", role) || isBiodataAdmin(role)) {
    for (const n of src.nominations) {
      if (n.nominator.name !== CURRENT_USER_NAME) continue;
      if (n.status !== "draft" && n.status !== "returned") continue;
      const returned = n.status === "returned";
      out.push({
        key: `nomination:${n.id}:${n.status}`,
        kind: "action",
        tone: "warning",
        icon: Feather,
        title: returned ? `Nomination ${n.id} was returned to you` : `Nomination ${n.id} is still a draft`,
        detail: returned ? n.decisionNote : undefined,
        at: n.updatedAt,
        action: { label: returned ? "Respond" : "Continue nomination", href: `${NOMINATION_ROOT}/${n.id}` },
      });
    }
  }
  if (hasFeatureAccess("datasetUpload", role) || isBiodataAdmin(role)) {
    for (const d of src.datasets) {
      if (d.uploadedBy !== CURRENT_USER_NAME) continue;
      if (d.status !== "validation_failed" && d.status !== "draft_saved") continue;
      const failed = d.status === "validation_failed";
      out.push({
        key: `dataset:${d.id}:${d.status}`,
        kind: "action",
        tone: failed ? "error" : "warning",
        icon: UploadCloud02,
        title: failed ? `Validation failed for dataset ${d.id}` : `Dataset ${d.id} is a saved draft`,
        detail: d.projectCode,
        at: d.uploadedAt,
        action: { label: failed ? "Fix and upload again" : "Continue upload", href: projectTabPath(d.projectId, "datasets") },
      });
    }
  }
  return out;
}

// ── Updates ──

function ownUpdates(role: UserRole, src: AlertSources, actionKeys: Set<string>): Alert[] {
  const out: Alert[] = [];
  const admin = isBiodataAdmin(role);
  if (hasFeatureAccess("dlaAccess", role) || admin) {
    const WORDS: Partial<Record<Dla["status"], { text: string; tone: AlertTone }>> = {
      approved: { text: "was approved", tone: "success" },
      active: { text: "is now active", tone: "success" },
      rejected: { text: "was rejected", tone: "error" },
      closed: { text: "has closed", tone: "gray" },
    };
    for (const d of src.dlas) {
      if (requestorName(d.requestor) !== CURRENT_USER_NAME || actionKeys.has(`dla:${d.id}:${d.status}`)) continue;
      const move = lastMoveByOthers(d.history);
      const word = move && WORDS[move.status];
      if (!move || !word) continue;
      out.push({
        key: `dla:${d.id}:${move.status}`,
        kind: "update",
        tone: word.tone,
        icon: FileCheck02,
        title: `DLA request ${d.id} ${word.text}`,
        detail: move.note ?? byLine(dlaStatusMeta[move.status].label, move.by),
        at: move.at,
        action: { label: "View request", href: `${DLA_ROOT}/${d.id}` },
      });
    }
  }
  if (hasFeatureAccess("nominationAccess", role) || admin) {
    const WORDS: Partial<Record<Nomination["status"], { text: string; tone: AlertTone }>> = {
      under_review: { text: "is under review", tone: "brand" },
      accepted: { text: "was accepted", tone: "success" },
      rejected: { text: "was rejected", tone: "error" },
    };
    for (const n of src.nominations) {
      if (n.nominator.name !== CURRENT_USER_NAME || actionKeys.has(`nomination:${n.id}:${n.status}`)) continue;
      const move = lastMoveByOthers(n.history);
      const word = move && WORDS[move.status];
      if (!move || !word) continue;
      out.push({
        key: `nomination:${n.id}:${move.status}`,
        kind: "update",
        tone: word.tone,
        icon: Feather,
        title: `Nomination ${n.id} ${word.text}`,
        detail: move.note ?? byLine(nominationStatusMeta[move.status].label, move.by),
        at: move.at,
        action: { label: "View nomination", href: `${NOMINATION_ROOT}/${n.id}` },
      });
    }
  }
  if (hasFeatureAccess("datasetUpload", role) || admin) {
    for (const d of src.datasets) {
      if (d.uploadedBy !== CURRENT_USER_NAME) continue;
      const approval = src.approvals[d.id];
      const move = approval ? { status: "approved" as const, at: approval.at, by: approval.by } : lastMoveByOthers(d.history);
      if (!move || move.by === "System" || (move.status !== "approved" && move.status !== "rejected")) continue;
      const ok = move.status === "approved";
      out.push({
        key: `dataset:${d.id}:${move.status}`,
        kind: "update",
        tone: ok ? "success" : "error",
        icon: UploadCloud02,
        title: `Dataset ${d.id} on ${d.projectCode} ${ok ? "has been approved" : "was rejected"}`,
        detail: `${ok ? "Approved" : "Rejected"} by ${move.by}`,
        at: move.at,
        action: { label: "View project", href: projectTabPath(d.projectId, "datasets") },
      });
    }
  }
  return out;
}

/** What a role is told, as two lists: what waits on it, and what has happened. A signed-out visitor is told nothing. */
export function alertsFor(role: UserRole, src: AlertSources): { actions: Alert[]; updates: Alert[] } {
  if (role === "public-user") return { actions: [], updates: [] };
  const actions = [...reviewActions(role, src), ...ownActions(role, src)];
  const updates = ownUpdates(role, src, new Set(actions.map((a) => a.key))).sort(newest);
  return { actions, updates };
}
