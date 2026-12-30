"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { syncCartStockFromApi } from "@/lib/syncCartStock";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const subtotal = useCartStore((s) => s.subtotal);
  const currency = items[0]?.currency ?? "INR";
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    syncCartStockFromApi()
      .then(({ removed }) => {
        if (removed.length > 0) {
          setNotice(`Removed out-of-stock items: ${removed.join(", ")}`);
        }
      })
      .catch(() => setNotice("Could not refresh stock levels."));
  }, []);

  if (items.length === 0) {
    return (
      <div className="cosmos-glass mx-auto max-w-[640px] px-5 py-16 text-center">
        <h1 className="font-serif text-[36px] font-bold tracking-tight text-[var(--maroon)]">Your cart</h1>
        <p className="mt-4 text-[15px] text-[var(--text-secondary)]">Your cart is empty.</p>
        <Link href="/shop" className="btn-gold mt-8 inline-flex rounded-full px-8 py-3 text-[15px] font-medium">
          Browse store
        </Link>
      </div>
    );
  }

  return (
    <div className="cosmos-glass mx-auto max-w-[720px] px-5 py-12 lg:px-8">
      <Link href="/shop" className="text-[13px] font-medium text-[var(--maroon)] hover:underline">
        ← Continue shopping
      </Link>
      <h1 className="mt-6 font-serif text-[36px] font-bold tracking-tight text-[var(--maroon)]">Your cart</h1>
      {notice && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900">{notice}</p>}

      <ul className="mt-8 space-y-4">
        {items.map((item) => (
          <li
            key={item.productId}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[var(--shadow-soft)]"
          >
            <div>
              <p className="font-medium text-[#1d1d1f]">{item.name}</p>
              <p className="text-[14px] text-[#6e6e73]">
                {item.currency} {item.price.toLocaleString()} each · {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity(item.productId, item.quantity - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.12]"
              >
                −
              </button>
              <span className="min-w-[2rem] text-center font-semibold tabular-nums">{item.quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(item.productId, item.quantity + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.12]"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeItem(item.productId)}
                className="ml-2 text-[13px] font-medium text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-2xl bg-[#f5f5f7] p-6">
        <p className="flex justify-between text-[17px] font-semibold text-[#1d1d1f]">
          <span>Subtotal</span>
          <span className="tabular-nums">
            {currency} {subtotal().toLocaleString()}
          </span>
        </p>
        <Link
          href="/store/checkout?from=cart"
          className="btn-gold mt-6 flex w-full items-center justify-center rounded-full py-4 text-[16px] font-medium"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
