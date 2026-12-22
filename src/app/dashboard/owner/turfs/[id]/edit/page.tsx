import { Suspense, use } from "react";
import { TurfForm } from "@/components/dashboard/turf-form";
import { turfs } from "@/mocks/data";

function EditTurfInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const turf = turfs.find((t) => t.id === id) ?? turfs[0];
  return <TurfForm initial={turf} />;
}

export default function OwnerEditTurfPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <EditTurfInner params={params} />
    </Suspense>
  );
}
