"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "@/components/application/toast/toast";
import { useRoleHref } from "@/lib/use-role-href";
import { RdaForm } from "../rda-form";
import { saveRda, useRda } from "../rda-store";
import { LAB_ROOT, RdaShell } from "../rda-shell";

// LAB: /proto/dla/new - the request form. `?renewFrom=<id>` (from a closed agreement's "Renew licence") carries the purpose, the requestor and the key contact into a new request.
export default function NewRdaPage() {
  return (
    <Suspense fallback={null}>
      <NewRda />
    </Suspense>
  );
}

function NewRda() {
  const router = useRouter();
  const roleHref = useRoleHref();
  const renewFrom = useRda(useSearchParams().get("renewFrom") ?? undefined);

  return (
    <RdaShell breadcrumbCurrent={renewFrom ? `Renew ${renewFrom.id}` : "New request"} formSidebar>
      <RdaForm
        renewFrom={renewFrom}
        onBack={() => router.push(roleHref(LAB_ROOT))}
        onSaveDraft={(draft) => {
          const record = saveRda(draft, "draft");
          toast.success("Draft saved", { description: record.id });
          router.push(roleHref(`${LAB_ROOT}/${record.id}`));
        }}
        onSubmit={(draft) => {
          const record = saveRda(draft, "submit");
          toast.success("Request submitted", { description: record.id });
          router.push(roleHref(`${LAB_ROOT}/${record.id}`));
        }}
      />
    </RdaShell>
  );
}
