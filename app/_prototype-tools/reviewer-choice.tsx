"use client";

// A reviewer's choice between versions of one section (the BCM lab: "BCM Current" or "BCM Proposed").
//
// Scaffold, not product (CONTRACTS 1.5, 3.8): the choice is for the person reviewing the designs, it is not a field and it is never saved with a record. So it is drawn the way the Prototype tools
// bar is, as a tool laid over the product: Geist, Flinders Violet, a dashed edge, a label that says whose it is, and built from react-aria primitives, never DEW components. A section opts in with
// `reviewerChoice` (its options and the one it opens on); a row says which option it belongs to with `variant` (a row with none is in every option). The record holds every row of every option, so a
// value typed under one option is kept when the other is looked at; the view, the edit card and the "Manage concepts" menu are given the rows of the chosen option only (`useChosenSection`).
//
// One choice per `reviewerChoice.id`, shared by every record that has it: a reviewer sets "BCM Proposed" once and sees it on both Visits. It is kept for the session and is not persisted.

import { create } from "zustand";
import { Radio, RadioGroup } from "react-aria-components";
import type { MetaSection } from "@/app/pages/project-detail/survey-data";

const useChoices = create<{ chosen: Record<string, string> }>()(() => ({
  chosen: {},
}));

/** The section as the chosen option shows it: only the rows that belong to it, or to every option. A section with no choice is returned as it is. */
export function useChosenSection(section: MetaSection): MetaSection {
  const def = section.reviewerChoice;
  const picked = useChoices((s) => (def ? s.chosen[def.id] : undefined));
  if (!def) return section;
  const value = picked ?? def.initial;
  return {
    ...section,
    rows: section.rows?.filter((r) => !r.variant || r.variant === value),
  };
}

/** The radios, for a section that has a choice; nothing for one that has not. */
export function ReviewerChoiceSwitch({ section }: { section: MetaSection }) {
  const def = section.reviewerChoice;
  const picked = useChoices((s) => (def ? s.chosen[def.id] : undefined));
  if (!def) return null;
  const value = picked ?? def.initial;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-dashed border-[var(--color-flinders-violet-400)] bg-[var(--color-flinders-violet-50)] px-3 font-sans text-[var(--color-flinders-violet-800)]">
      <span className="text-xs font-semibold tracking-wide uppercase">
        Reviewer view
      </span>
      <RadioGroup
        aria-label="Reviewer view"
        orientation="horizontal"
        value={value}
        onChange={(next) =>
          useChoices.setState((s) => ({
            chosen: { ...s.chosen, [def.id]: next },
          }))
        }
        className="flex flex-wrap gap-x-4"
      >
        {def.options.map((o) => (
          <Radio
            key={o.id}
            value={o.id}
            className="group/radio flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium outline-none"
          >
            <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-[var(--color-flinders-violet-600)] bg-primary group-data-[selected]/radio:border-[var(--color-flinders-violet-800)] group-data-[focus-visible]/radio:outline-2 group-data-[focus-visible]/radio:outline-offset-2 group-data-[focus-visible]/radio:outline-[var(--color-flinders-violet-800)] group-data-[focus-visible]/radio:outline-solid">
              <span className="size-2 rounded-full bg-[var(--color-flinders-violet-800)] opacity-0 transition-opacity duration-150 group-data-[selected]/radio:opacity-100" />
            </span>
            {o.label}
          </Radio>
        ))}
      </RadioGroup>
    </div>
  );
}
