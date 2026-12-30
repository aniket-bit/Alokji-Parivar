"use client";

import { StoreCatalog } from "@/components/store/StoreCatalog";

export default function ShopPage() {
  return (
    <main className="min-h-screen pb-20 pt-6">
      <StoreCatalog standalone />
    </main>
  );
}
