import { Suspense } from "react";
import PhonesContent from "./PhonesContent";

export default function PhonesPage() {
  return (
    <Suspense
      fallback={<div className="py-20 text-center">Loading smartphones...</div>}
    >
      <PhonesContent />
    </Suspense>
  );
}
