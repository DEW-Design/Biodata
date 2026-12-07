"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/application/toast/toast";
import { useRoleHref } from "@/lib/use-role-href";
import { RdaNotFound } from "../../rda-detail";
import { RdaForm } from "../../rda-form";
import { isRdaEditable } from "../../rda-data";
import { saveRda, useRda, useRdasHydrated } from "../../rda-store";
import { LAB_ROOT, RdaShell } from "../../rda-shell";

// LAB: /proto/dla/<id>/edit - the same form, opened on an existing request or draft. A request past On hold has been decided, so the route refuses it as the Edit action does.
export default function EditRdaPage() {
  return (
    <Suspense fallback={null}>
      <EditRda />
    </Suspense>
  );
}

function EditRda() {
  const { id } = useParams<{ id: string }>();
  const rda = useRda(id);
  const hydrated = useRdasHydrated();
  const router = useRouter();
  const roleHref = useRoleHref();
  const detailHref = roleHref(`${LAB_ROOT}/${id}`);

  useEffect(() => {
    if (rda && !isRdaEditable(rda.status)) {
      toast.warning("This request can't be edited anymore", { description: "It has already been decided. Submit a new request instead." });
      router.replace(detailHref);
    }
  }, [rda, detailHref, router]);

  return (
    <RdaShell breadcrumbCurrent={`Edit ${id}`} formSidebar>
      {rda && isRdaEditable(rda.status) ? (
        <RdaForm
          key={rda.id}
          initial={rda}
          onBack={() => router.push(detailHref)}
          onSaveDraft={(draft) => {
            saveRda(draft, "draft", rda.id);
            toast.success("Draft saved", { description: rda.id });
            router.push(detailHref);
          }}
          onSubmit={(draft) => {
            saveRda(draft, "submit", rda.id);
            toast.success(rda.status === "draft" ? "Request submitted" : "Request updated", { description: rda.id });
            router.push(detailHref);
          }}
        />
      ) : hydrated && !rda ? (
        <RdaNotFound id={id} />
      ) : null}
    </RdaShell>
  );
}
