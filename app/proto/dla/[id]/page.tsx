"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/application/toast/toast";
import { useRoleHref } from "@/lib/use-role-href";
import { RdaDetail, RdaNotFound } from "../rda-detail";
import { approveRda, cancelRda, deleteRda, holdRdaReview, rejectRda, resumeRdaReview, startRdaReview, useRda, useRdasHydrated } from "../rda-store";
import { LAB_ROOT, RdaShell } from "../rda-shell";

// LAB: /proto/dla/<id> - one request's page, with its actions and the approval.
export default function RdaRecordPage() {
  return (
    <Suspense fallback={null}>
      <RdaRecord />
    </Suspense>
  );
}

function RdaRecord() {
  const { id } = useParams<{ id: string }>();
  const rda = useRda(id);
  const hydrated = useRdasHydrated();
  const router = useRouter();
  const roleHref = useRoleHref();

  return (
    <RdaShell recordId={id} breadcrumbCurrent={id}>
      {rda ? (
        <RdaDetail
          key={rda.id}
          rda={rda}
          onEdit={() => router.push(roleHref(`${LAB_ROOT}/${rda.id}/edit`))}
          onDeleteDraft={() => {
            deleteRda(rda.id);
            toast.success("Draft deleted", { description: rda.id });
            router.push(roleHref(`${LAB_ROOT}?status=draft`));
          }}
          onStartReview={() => {
            startRdaReview(rda.id);
            toast.success("Review started", { description: `${rda.id} is now under review.` });
          }}
          onHold={() => {
            holdRdaReview(rda.id);
            toast.success("Review on hold", { description: rda.id });
          }}
          onResume={() => {
            resumeRdaReview(rda.id);
            toast.success("Review resumed", { description: `${rda.id} is under review again.` });
          }}
          onApprove={(input) => {
            approveRda(rda.id, input);
            toast.success("Request approved", { description: rda.id });
          }}
          onReject={(reason) => {
            rejectRda(rda.id, reason);
            toast.success("Request rejected", { description: rda.id });
          }}
          onCancel={() => {
            cancelRda(rda.id);
            toast.success("Cancelled", { description: `${rda.id} moved to Cancelled.` });
          }}
        />
      ) : hydrated ? (
        <RdaNotFound id={id} />
      ) : null}
    </RdaShell>
  );
}
