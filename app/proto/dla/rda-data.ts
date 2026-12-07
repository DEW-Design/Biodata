import { agreementStatusMeta, agreementStatusOrder, localIsoDate, type AgreementEvent, type AgreementStatus } from "@/app/pages/_shared/agreement-status";
import { REVIEWING_ADMIN_NAME } from "@/app/pages/_shared/agreement-scope";
import { formatShortDate, seedDlas, todayIso, type DlaAgreementFile } from "@/app/pages/_shared/dla/dla-data";

// LAB data: the Restricted data access request (DLA), with the form cut down to what the business now asks (the designer, 7 Dec 2026).
//
// The product's DLA (app/pages/_shared/dla/dla-data.ts) asks for locations and an access level (step 1), then details (step 2), then a review and the terms
// (step 3). The business has simplified the request: only step 2 stays, and what it asks is reduced:
//   - Purpose of Data Use is mandatory, and asks for the reason for the access or whether it is legislative compliance.
//   - Agreement Period is a proposed start date, optional: "do they have any critical start dates". There is no end date to ask; the agreement is granted for one
//     year from its start date, which the business sets on approval.
//   - Your Information is filled in from the signed-in person's account, to confirm or edit. The organisation is required, and so is a key contact at it:
//     a request can only be made for an organisation with a key contact to agree to the licence.
// The reviewer reads the request, attaches the physical (signed) agreement and approves. The statuses, the audit trail and the approval flow are the product's.
//
// Honest (CONTRACTS 0.3): the seed is the product's own seed requests (same IDs, people, organisations, purposes, dates and trails) with the locations left out;
// the key contacts named for the few requests made on someone else's behalf are placeholder people with example.org addresses.
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this file.

export const RDA_NAME = "Restricted data access request (DLA)";

export type RdaStatus = AgreementStatus;
export type RdaEvent = AgreementEvent;
export const rdaStatusOrder = agreementStatusOrder;
export const rdaStatusMeta = agreementStatusMeta;
export { formatShortDate, todayIso };
export type { DlaAgreementFile as RdaAgreementFile } from "@/app/pages/_shared/dla/dla-data";
export { MAX_AGREEMENT_FILE_BYTES } from "@/app/pages/_shared/dla/dla-data";

export interface RdaPerson {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

/** The person at the organisation who agrees to the licence: the requestor, or someone else. */
export interface RdaKeyContact {
  isRequestor: boolean;
  /** Only read when `isRequestor` is false. */
  name: string;
  email: string;
}

export interface Rda {
  /** The display ID (DLA-2026-00502), also the unique key. */
  id: string;
  status: RdaStatus;
  /** Why the access is needed, or the legislative compliance it is for. */
  purpose: string;
  /** A date the access is needed by. "" when none is critical: the business then sets the start when it approves. */
  proposedStart: string;
  requestor: RdaPerson;
  organisation: string;
  keyContact: RdaKeyContact;
  /** The agreement's period, set by the reviewer on approval: its start, and one year on. "" until approved. */
  validFrom: string;
  validTo: string;
  /** The physical (signed) agreement the reviewer attaches on approval. */
  agreementFile: DlaAgreementFile | null;
  isCustom: boolean;
  customNote: string;
  rejectionReason: string;
  submittedAt: string;
  updatedAt: string;
  history: RdaEvent[];
}

/** What the request form edits. */
export type RdaDraft = Omit<Rda, "id" | "status" | "submittedAt" | "updatedAt" | "history">;

/** What the Approve request modal collects: the start date (the end follows, one year on) and the signed agreement. */
export interface RdaApproveInput {
  validFrom: string;
  validTo: string;
  agreementFile: DlaAgreementFile | null;
  isCustom: boolean;
  customNote: string;
}

export const requestorName = (p: Pick<RdaPerson, "firstName" | "lastName">) => `${p.firstName} ${p.lastName}`.trim();

/** The key contact as a name and an address, whoever it is. */
export function keyContactOf(r: Pick<Rda, "requestor" | "keyContact">): { name: string; email: string; isRequestor: boolean } {
  return r.keyContact.isRequestor
    ? { name: requestorName(r.requestor), email: r.requestor.email, isRequestor: true }
    : { name: r.keyContact.name, email: r.keyContact.email, isRequestor: false };
}

/** The agreement runs for one year: the day before the same date next year (a start on 1 Dec 2026 ends 30 Nov 2027). */
export function oneYearFrom(startIso: string): string {
  if (!startIso) return "";
  const [y, m, d] = startIso.split("-").map(Number);
  return localIsoDate(new Date(y + 1, m - 1, d - 1));
}

/** Draft through On Hold the request is still being decided, so it can be edited (the product's own rule, `isDlaEditable`). */
export function isRdaEditable(status: RdaStatus): boolean {
  return status === "draft" || status === "submitted" || status === "under_review" || status === "on_hold";
}

export function nextRdaId(existing: Rda[]): string {
  const highest = existing.reduce((max, r) => Math.max(max, Number(r.id.split("-")[2]) || 0), 0);
  return `DLA-${new Date().getFullYear()}-${String(highest + 1).padStart(5, "0")}`;
}

const emptyPerson = (): RdaPerson => ({ firstName: "", lastName: "", email: "", phone: "" });

/** A blank request. The person's own details are put in by the form (`fromAccount`), so a draft starts as theirs. The start date is empty on purpose: a date
 *  here would say a start is critical when nobody said so (the one start-type date that does not open as today, CONTRACTS 2.11, see the decision file). */
export function emptyRdaDraft(): RdaDraft {
  return {
    purpose: "",
    proposedStart: "",
    requestor: emptyPerson(),
    organisation: "",
    keyContact: { isRequestor: true, name: "", email: "" },
    validFrom: "",
    validTo: "",
    agreementFile: null,
    isCustom: false,
    customNote: "",
    rejectionReason: "",
  };
}

// ---- Validation ----

export type RdaErrors = Record<string, string>;
export type RdaGroup = "purpose" | "period" | "you";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field errors by path. A draft only needs the organisation (what identifies it, the product's own rule); a submitted request needs the rest. */
export function validateRda(draft: RdaDraft, mode: "draft" | "submit" = "submit"): RdaErrors {
  const errors: RdaErrors = {};
  if (mode === "draft") {
    if (!draft.organisation.trim()) errors.organisation = "Enter your organisation";
    return errors;
  }

  // In the order the form asks them, so the first error is the first thing on the page that needs an answer.
  if (!draft.purpose.trim()) errors.purpose = "Say why you need this access, or that it is for legislative compliance";
  if (!draft.requestor.firstName.trim()) errors["requestor.firstName"] = "Enter a first name";
  if (!draft.requestor.lastName.trim()) errors["requestor.lastName"] = "Enter a last name";
  if (!draft.requestor.email.trim()) errors["requestor.email"] = "Enter an email address";
  else if (!EMAIL.test(draft.requestor.email.trim())) errors["requestor.email"] = "Enter a valid email address";
  if (!draft.organisation.trim()) errors.organisation = "Enter your organisation";

  if (!draft.keyContact.isRequestor) {
    if (!draft.keyContact.name.trim()) errors["keyContact.name"] = "Enter the key contact's name";
    if (!draft.keyContact.email.trim()) errors["keyContact.email"] = "Enter the key contact's email address";
    else if (!EMAIL.test(draft.keyContact.email.trim())) errors["keyContact.email"] = "Enter a valid email address";
  }
  return errors;
}

export function errorGroup(path: string): RdaGroup {
  return path === "purpose" ? "purpose" : "you";
}

// ---- Seed ----
// The product's own seed requests, re-shaped: the locations and the requested end date are gone, a proposed start date and a key contact are in.

const proposedStartNone = new Set(["DLA-2026-00515", "DLA-2026-00487"]);

const keyContactFor: Record<string, RdaKeyContact> = {
  "DLA-2026-00502": { isRequestor: false, name: "Lana Steiner", email: "lana.steiner@example.org" },
  "DLA-2026-00498": { isRequestor: false, name: "Olivia Wyatt", email: "olivia.wyatt@example.org" },
};

export const seedRdas: Rda[] = seedDlas.map((d) => {
  // One year from the start, for every agreement (the product's 2-year approved seed is brought in line).
  const validTo = d.validFrom ? oneYearFrom(d.validFrom) : "";
  return {
    id: d.id,
    status: d.status,
    purpose: d.purpose,
    proposedStart: proposedStartNone.has(d.id) ? "" : d.requestPeriodFrom,
    requestor: { firstName: d.requestor.firstName, lastName: d.requestor.lastName, email: d.requestor.email, phone: d.requestor.phone },
    organisation: d.requestor.organisation,
    keyContact: keyContactFor[d.id] ?? { isRequestor: true, name: "", email: "" },
    validFrom: d.validFrom,
    validTo,
    agreementFile: d.agreementFile,
    isCustom: d.isCustom,
    customNote: d.customNote,
    rejectionReason: d.rejectionReason,
    submittedAt: d.submittedAt,
    updatedAt: d.updatedAt,
    history: d.history,
  };
});

export { REVIEWING_ADMIN_NAME };
