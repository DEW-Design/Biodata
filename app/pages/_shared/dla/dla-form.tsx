"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { parseDate } from "@internationalized/date";
import { ArrowLeft, Trash01 } from "@untitledui/icons";
import { AlertFullWidth } from "@/components/application/alerts/alerts";
import { DestructiveModal } from "@/components/application/modals/modal";
import { Input } from "@/components/base/input/input";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import { InputDatePicker } from "@/components/custom/date-picker/input-date-picker";
import { useSampleContent } from "@/app/_prototype-tools/sample-content";
import { CURRENT_USER_NAME } from "@/app/pages/_shared/agreement-scope";
import { FormPage } from "@/app/pages/_shared/form-page";
import { FormRow } from "@/app/pages/_shared/form-row";
import { deriveSectionStatus, FormSectionList, FormSidebar } from "@/app/pages/_shared/form-section-list";
import { NESTED_FIELDS } from "@/app/pages/_shared/nested-fields";
import { PARTNER_ORGANISATIONS } from "@/app/pages/project-registration/organisations";
import { fullName } from "@/app/pages/_shared/user-management/um-data";
import { useUsers } from "@/app/pages/_shared/user-management/um-store";
import { useRoleHref } from "@/lib/use-role-href";
import { DLA_ROOT, emptyDlaDraft, errorGroup, validateDla, type Dla, type DlaDraft, type DlaErrors, type DlaGroup } from "@/app/pages/_shared/dla/dla-data";
import { DLA_SECTION_LABEL } from "@/lib/registered-user-nav";
import { sampleDla } from "@/app/pages/_shared/dla/dla-sample";

// The Restricted data access request form, one page (it was three steps until 7 Dec 2026). Step 1 (the locations
// and their access levels) and step 3 (the review and the terms) are gone; what is left is step 2, with less asked of the requester (the designer, 7 Dec 2026):
//
//   Purpose of Data Use  mandatory, and asks for the reason for the access, or that it is legislative compliance.
//   Agreement Period     one optional date, the start the person needs the access by. No end date: the agreement runs for one year from the start the
//                        business sets on approval.
//   Your Information     filled in from the person's account, for them to confirm or change for this request. The organisation is required, and so is a key
//                        contact at it, the person who agrees to the licence: a request is only made for an organisation with a key contact.
//
// Principles first (CONTRACTS 0.10): 1 Say less (three questions, no terms step, no end date), 4 Tell the truth (the details are the account's own, not asked
// again), 5 Make it obvious (what is required is marked, the key contact is a choice with its fields under it, 2.19), 7 Design every state (a new request, a draft,
// a request being edited, a renewal of a closed one, a person with no organisation on their account).
// Borrowed from: the earlier DLA form (the fields, the draft and discard rules) and Add Project's organisation combo box (a list to search, or a name typed).
//
// "Save draft" and the section list in column 2 work as they do on every form (CONTRACTS 4.1): any section can be opened at any time. All three sections are on
// one page, so choosing one scrolls to it.

type Attempt = null | "draft" | "submit";

const SECTIONS: { id: DlaGroup; title: string }[] = [
  { id: "purpose", title: "Purpose of Data Use" },
  { id: "period", title: "Agreement Period" },
  { id: "you", title: "Your Information" },
];

/** A section's anchor on the page: the row's spacing and divider live here, because `FormRow` styles itself as the first and last of its siblings. */
function Section({ id, onFocus, children }: { id: DlaGroup; onFocus: (id: DlaGroup) => void; children: ReactNode }) {
  return (
    <div data-dla-section={id} onFocusCapture={() => onFocus(id)} className="scroll-mt-6 border-b border-secondary pt-6 first:pt-0 last:border-b-0">
      {children}
    </div>
  );
}

export function DlaForm({
  initial,
  renewFrom,
  onBack,
  onSaveDraft,
  onSubmit,
}: {
  /** The request being edited; omit for a new one. */
  initial?: Dla;
  /** A closed agreement being renewed: its purpose, the requestor and the key contact carry over into a new request. */
  renewFrom?: Dla;
  onBack: () => void;
  onSaveDraft: (draft: DlaDraft) => void;
  onSubmit: (draft: DlaDraft) => void;
}) {
  const users = useUsers();
  const account = users.find((u) => fullName(u) === CURRENT_USER_NAME);
  const roleHref = useRoleHref();
  const router = useRouter();

  const [draft, setDraft] = useState<DlaDraft>(() => {
    const blank = emptyDlaDraft();
    if (initial) {
      const { purpose, proposedStart, requestor, keyContact, validFrom, validTo, agreementFile, isCustom, customNote, rejectionReason } = initial;
      return structuredClone({ purpose, proposedStart, requestor, keyContact, validFrom, validTo, agreementFile, isCustom, customNote, rejectionReason });
    }
    if (renewFrom) {
      return { ...blank, purpose: renewFrom.purpose, requestor: { ...renewFrom.requestor }, keyContact: { ...renewFrom.keyContact } };
    }
    // A new request opens with the person's own details, to confirm or change. A registered user's account has no organisation, so that is asked.
    return {
      ...blank,
      requestor: { firstName: account?.firstName ?? "", lastName: account?.lastName ?? "", organisation: account?.organisation ?? "", email: account?.email ?? "", phone: account?.phone ?? "" },
    };
  });
  const [attempt, setAttempt] = useState<Attempt>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmBack, setConfirmBack] = useState(false);
  const [current, setCurrent] = useState<DlaGroup>("purpose");
  const [visited, setVisited] = useState<Set<DlaGroup>>(new Set());
  const [sent, setSent] = useState(false);
  const page = useRef<HTMLDivElement>(null);

  const isEditingLive = !!initial && initial.status !== "draft";
  const requestLabel = renewFrom ? `Renew ${renewFrom.id}` : initial ? (isEditingLive ? `Edit ${initial.id}` : `Edit draft ${initial.id}`) : "New request";

  // Inline errors appear only once the person has tried to submit (or save a draft): a section is never red while they are still on their first answer.
  const found: DlaErrors = validateDla(draft, "submit");
  const errors: DlaErrors = attempt ? validateDla(draft, attempt) : {};
  const problemsByGroup: Record<DlaGroup, number> = { purpose: 0, period: 0, you: 0 };
  for (const path of Object.keys(found)) problemsByGroup[errorGroup(path)] += 1;
  const submitPressed = attempt === "submit";

  const focusSection = (id: DlaGroup) => {
    setVisited((v) => (current === id ? v : new Set(v).add(current)));
    setCurrent(id);
  };
  const goToSection = (id: DlaGroup) => {
    focusSection(id);
    page.current?.querySelector(`[data-dla-section="${id}"]`)?.scrollIntoView({ block: "start" });
  };

  const sectionItems = SECTIONS.map(({ id, title }) => ({
    id,
    title,
    status: deriveSectionStatus({ isCurrent: id === current, isValid: problemsByGroup[id] === 0, visited: visited.has(id), attempted: submitPressed }),
    detail: submitPressed && problemsByGroup[id] > 0 && id !== current ? `${problemsByGroup[id]} to fix` : undefined,
  }));

  const update = (patch: Partial<DlaDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const updateRequestor = (patch: Partial<DlaDraft["requestor"]>) => update({ requestor: { ...draft.requestor, ...patch } });
  const updateKeyContact = (patch: Partial<DlaDraft["keyContact"]>) => update({ keyContact: { ...draft.keyContact, ...patch } });

  // The Pre-fill sample content switch (Prototype tools bar, CONTRACTS 3.14): every question, with the key contact as someone else so their fields are asked. Only a new request has it.
  const sampleKey = useSampleContent({
    value: { draft },
    onChange: (s) => {
      setDraft(s.draft);
      setDirty(true);
    },
    sample: sampleDla,
    enabled: !initial && !renewFrom && !sent,
  });

  // A refused submit goes to the top of the page, where the "Details missing" alert names what is missing; a refused draft goes to the field it needs (the organisation).
  // Column 2 moves to the first section that needs an answer. The scroll waits a frame, for the errors to be drawn.
  const showProblems = (first: string, to: "alert" | "field") => {
    setVisited((v) => new Set(v).add(current));
    setCurrent(errorGroup(first));
    requestAnimationFrame(() => {
      if (to === "field") page.current?.querySelector(`[data-dla-section="${errorGroup(first)}"]`)?.scrollIntoView({ block: "start" });
      else page.current?.closest<HTMLElement>(".overflow-y-auto")?.scrollTo({ top: 0 });
    });
  };

  const submit = () => {
    setAttempt("submit");
    const first = Object.keys(found)[0];
    if (first) {
      showProblems(first, "alert");
      return;
    }
    setSent(true);
    onSubmit(draft);
  };

  const saveDraft = () => {
    setAttempt("draft");
    const missing = Object.keys(validateDla(draft, "draft"))[0];
    if (missing) {
      showProblems(missing, "field");
      return;
    }
    setSent(true);
    onSaveDraft(draft);
  };

  const goBack = () => (dirty ? setConfirmBack(true) : onBack());

  const problems = submitPressed ? [...new Set(Object.values(found))] : [];
  const orgQuery = draft.requestor.organisation.trim().toLowerCase();
  // Typing narrows the list; a name already chosen shows the whole list again when the field is opened (Add Project's organisation field).
  const listedOrganisations = PARTNER_ORGANISATIONS.includes(draft.requestor.organisation) ? PARTNER_ORGANISATIONS : PARTNER_ORGANISATIONS.filter((o) => o.toLowerCase().includes(orgQuery));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <FormSidebar>
        <FormSectionList
          heading="Data access request"
          groups={[{ sections: sectionItems }]}
          progress={{ done: sectionItems.filter((i) => i.status === "complete").length, total: SECTIONS.length }}
          onSelect={(id) => goToSection(id as DlaGroup)}
        />
      </FormSidebar>

      <FormPage
        eyebrow={requestLabel}
        title={DLA_SECTION_LABEL}
        subtitle="Fields marked * are required to submit; a draft only needs your organisation."
        onCancel={goBack}
        onSaveDraft={isEditingLive ? undefined : saveDraft}
        problems={problems.length > 0 ? { items: problems } : undefined}
        primaryLabel={isEditingLive ? "Save changes" : "Submit"}
        onPrimary={submit}
      >
        <div ref={page}>
          <Section id="purpose" onFocus={focusSection}>
            <FormRow title="Purpose of Data Use" required description="The reason for this access, or whether it is for legislative compliance." error={errors.purpose}>
              <TextArea
                label="Describe your intended use"
                hideRequiredIndicator
                isRequired
                isInvalid={!!errors.purpose}
                rows={4}
                placeholder="Describe how this data supports your research or decision-making. E.g. monitoring biodiversity health, assessing threatened species distribution, etc"
                value={draft.purpose}
                onChange={(v) => update({ purpose: v })}
              />
            </FormRow>
          </Section>

          <Section id="period" onFocus={focusSection}>
            <FormRow title="Agreement Period" description="Tell us if there is a date you need access by.">
              <InputDatePicker
                key={`start-${sampleKey}`}
                label="Proposed start date"
                isDisabled={isEditingLive}
                value={draft.proposedStart ? parseDate(draft.proposedStart) : null}
                onChange={(v) => update({ proposedStart: v ? v.toString() : "" })}
                hint="Optional. Access is granted for one year from the agreement start date, which the business confirms on approval."
              />
              {isEditingLive && (
                <AlertFullWidth
                  wrap
                  color="gray"
                  title="Proposed start date locked"
                  description="Set when this request was submitted and can't be changed here."
                  confirmLabel="Submit a new request"
                  onConfirm={() => router.push(roleHref(`${DLA_ROOT}/new`))}
                />
              )}
            </FormRow>
          </Section>

          <Section id="you" onFocus={focusSection}>
            <FormRow title="Your Information" required description="Taken from your account. Confirm it, or change it for this request.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="First Name"
                  isRequired
                  value={draft.requestor.firstName}
                  onChange={(v) => updateRequestor({ firstName: v })}
                  isInvalid={!!errors["requestor.firstName"]}
                  hint={errors["requestor.firstName"]}
                />
                <Input
                  label="Last Name"
                  isRequired
                  value={draft.requestor.lastName}
                  onChange={(v) => updateRequestor({ lastName: v })}
                  isInvalid={!!errors["requestor.lastName"]}
                  hint={errors["requestor.lastName"]}
                />
                <Input
                  label="Email"
                  isRequired
                  type="email"
                  value={draft.requestor.email}
                  onChange={(v) => updateRequestor({ email: v })}
                  isInvalid={!!errors["requestor.email"]}
                  hint={errors["requestor.email"]}
                />
                <Input label="Contact No." value={draft.requestor.phone} onChange={(v) => updateRequestor({ phone: v })} />
                <Select.ComboBox
                  label="Organisation"
                  isRequired
                  placeholder="Search, or type a name"
                  allowsCustomValue
                  validationBehavior="aria"
                  className="sm:col-span-2"
                  items={listedOrganisations.map((name) => ({ id: name, label: name }))}
                  inputValue={draft.requestor.organisation}
                  onInputChange={(v) => updateRequestor({ organisation: v })}
                  onSelectionChange={(k) => k != null && updateRequestor({ organisation: String(k) })}
                  isInvalid={!!errors["requestor.organisation"]}
                  hint={errors["requestor.organisation"]}
                >
                  {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                </Select.ComboBox>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <p id="dla-key-contact" className="text-sm font-medium text-secondary">
                    Key contact<span className="text-brand-tertiary"> *</span>
                  </p>
                  <p className="text-sm text-balance text-tertiary">The person at your organisation who agrees to the licence.</p>
                </div>
                <RadioGroup aria-labelledby="dla-key-contact" value={draft.keyContact.isRequestor ? "me" : "other"} onChange={(v) => updateKeyContact({ isRequestor: v === "me" })}>
                  <RadioButton value="me" label="I am the key contact" />
                  <RadioButton value="other" label="Someone else at my organisation" />
                  {!draft.keyContact.isRequestor && (
                    <div className={NESTED_FIELDS}>
                      <Input
                        label="Key contact name"
                        isRequired
                        value={draft.keyContact.name}
                        onChange={(v) => updateKeyContact({ name: v })}
                        isInvalid={!!errors["keyContact.name"]}
                        hint={errors["keyContact.name"]}
                      />
                      <Input
                        label="Key contact email"
                        isRequired
                        type="email"
                        value={draft.keyContact.email}
                        onChange={(v) => updateKeyContact({ email: v })}
                        isInvalid={!!errors["keyContact.email"]}
                        hint={errors["keyContact.email"]}
                      />
                    </div>
                  )}
                </RadioGroup>
              </div>
            </FormRow>
          </Section>
        </div>
      </FormPage>

      <DestructiveModal
        confirmIcon={Trash01}
        cancelIcon={ArrowLeft}
        isOpen={confirmBack}
        onOpenChange={setConfirmBack}
        title="Discard your request?"
        description={isEditingLive ? "You have unsaved changes to this request. Leaving now will lose them." : "You have unsaved changes to this request. Save a draft to keep them, or discard them."}
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        secondaryLabel={isEditingLive ? undefined : "Save draft"}
        onSecondary={() => {
          setConfirmBack(false);
          saveDraft();
        }}
        onConfirm={() => {
          setConfirmBack(false);
          onBack();
        }}
      />
    </div>
  );
}
