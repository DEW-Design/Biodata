"use client";

import { useRouter } from "next/navigation";
import { ArrowNarrowRight } from "@untitledui/icons";
import { AlertFullWidth } from "@/components/application/alerts/alerts";
import { ProjectDetailTemplate } from "@/app/pages/project-detail/project-detail-template";
import { useRoleHref } from "@/lib/use-role-href";
import { BCM_PROJECT_ID, bcmSeed } from "@/app/pages/_shared/bcm/bcm-seed";

// LAB: a Bushland Condition Monitoring (BCM) project, in the product's own project page.
//
// The job: someone who ran BCM in the BCM application and now has its data in BioData opens a project and finds each of the application's tabs
// where the concept sheet (BCMConceptsinBiodata.xlsx) says it goes, and can check any field against the sheet. This is the real project page
// (ProjectDetailTemplate) fed a BCM project (bcm-seed.ts): the records tree, the record panel, the Overview and the audit are the product's own,
// not drawn again, so what is judged here is the structure and the fields, not a lookalike screen. BCM is the project's Systematic methodology,
// which Add Project already offers.
//
// Principles first (0.10): 3 One system (the sheet's levels are the product's levels: Site, Visit, Occurrence, Observation, and no screen of
// its own), 4 Tell the truth (every BCM field on a record is a field of the sheet, checked when the lab loads; a value the sheet and the
// manual do not give is "Not provided", never made up), 6 Reveal in steps (a tab of the BCM application is a section of a record, not a screen).
// Where they pull apart: One system wants the BCM's indicator tabs to be nothing but records, and Make it obvious wants a person to see "Plant
// diversity" as a place; here each record says its category in its summary and its section title, and the tree stays the product's.
//
// The trace of every sheet row (where it was put, or why it was not) is /proto/bcm-project/trace.
// Lab only (CONTRACTS 5.4): nothing outside app/proto imports this folder.
export default function BcmProjectLab() {
  const router = useRouter();
  const roleHref = useRoleHref();
  return (
    <ProjectDetailTemplate
      projectId={BCM_PROJECT_ID}
      basePath="/proto/bcm-project"
      seed={bcmSeed}
      notice={
        <AlertFullWidth
          contained
          inline
          color="gray"
          actionType="link"
          title="A mock BCM project."
          description="Every BCM field on its records is a row of the concept sheet."
          confirmLabel="See where each row went"
          confirmIcon={ArrowNarrowRight}
          confirmIconPosition="trailing"
          hideDismissButton
          onConfirm={() => router.push(roleHref("/proto/bcm-project/trace"))}
        />
      }
    />
  );
}
