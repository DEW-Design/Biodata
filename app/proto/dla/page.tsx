"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useDlaScope } from "@/app/pages/_shared/dla/dla-scope";
import { RdaBanner, RdaList } from "./rda-list";
import { rdaStatusOrder, type RdaStatus } from "./rda-data";
import { RdaShell } from "./rda-shell";

// LAB: /proto/dla - the Restricted data access request (DLA), with the request form simplified to what the business now asks (the designer, 7 Dec 2026).
// The list, the form (/proto/dla/new), a request's page and its approval (/proto/dla/<id>) are the product's DLA screens (/pages/dla) with the locations and the
// access level taken out and the requester's questions reduced; see rda-data.ts for what changed and why. Open it as a Registered User to request, or as a
// BioData Admin to review and approve. Lab only (CONTRACTS 5.4).
export default function RdaListPage() {
  return (
    <Suspense fallback={null}>
      <RdaListRoute />
    </Suspense>
  );
}

function RdaListRoute() {
  const params = useSearchParams();
  const { scope } = useDlaScope();
  const statusParam = params.get("status") ?? "";
  const initialStatuses = statusParam.split(",").filter((s): s is RdaStatus => (rdaStatusOrder as string[]).includes(s));

  return (
    <RdaShell>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {/* key: switching scope or following a status link starts a fresh search, filter and page. */}
        <RdaList key={`${scope}:${statusParam}`} scope={scope} initialStatuses={initialStatuses} banner={<RdaBanner scope={scope} />} />
      </div>
    </RdaShell>
  );
}
