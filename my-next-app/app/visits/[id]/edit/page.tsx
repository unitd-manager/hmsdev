import { Suspense } from "react";
import { VisitFormPage } from "@/app/components/visit-form";

async function EditVisitContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VisitFormPage visitId={id} />;
}

export default function EditVisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="standalone-page"><div className="standalone-content">Loading visit…</div></main>}>
      <EditVisitContent params={params} />
    </Suspense>
  );
}
