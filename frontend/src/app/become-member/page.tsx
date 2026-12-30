"use client";

import { Suspense } from "react";
import BecomeMemberWizard from "./BecomeMemberWizard";

export default function BecomeMemberPage() {
  return (
    <Suspense fallback={<main className="px-4 py-16 text-center">Loading membership…</main>}>
      <BecomeMemberWizard />
    </Suspense>
  );
}
