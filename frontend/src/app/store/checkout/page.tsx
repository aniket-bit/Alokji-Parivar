"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { useCartStore } from "@/store/useCartStore";
import { cartStockIssues, extractApiError, fetchLiveProducts, syncCartStockFromApi } from "@/lib/syncCartStock";

type Product = { id: string; name: string; price: number; currency: string; stock: number };

function CheckoutForm() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product") ?? "";
  const fromCart = searchParams.get("from") === "cart";
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { openSignIn } = useAuthUi();
  const cartItems = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerCodeHint, setPartnerCodeHint] = useState<string | null>(null);

  const [stockReady, setStockReady] = useState(false);
  const [stockWarning, setStockWarning] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadPartnerHint() {
      const code = partnerCode.trim().toUpperCase();
      if (!code || code.length < 4) {
        setPartnerCodeHint(null);
        return;
      }
      try {
        const { data } = await apiClient.post("/api/v1/membership/referral/lookup", { code });
        if (cancelled) return;
        const label = data.data?.display_name_masked || data.data?.type?.toUpperCase() || "Valid code";
        setPartnerCodeHint(`${label} — checkout allowed without membership`);
      } catch {
        if (!cancelled) setPartnerCodeHint(null);
      }
    }
    const t = setTimeout(loadPartnerHint, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [partnerCode]);

  useEffect(() => {
    let cancelled = false;
    async function loadStock() {
      setStockReady(false);
      setStockWarning(null);
      try {
        if (fromCart) {
          const { items: synced, removed } = await syncCartStockFromApi();
          if (cancelled) return;
          if (removed.length > 0) {
            setStockWarning(`Removed from cart (no longer in stock): ${removed.join(", ")}`);
          }
          const live = await fetchLiveProducts();
          const issues = cartStockIssues(synced, live);
          if (issues.length > 0) setStockWarning(issues.join(" "));
        } else if (productId) {
          const live = await fetchLiveProducts();
          if (cancelled) return;
          const found = live.find((p) => p.id === productId) ?? null;
          if (found && (found.quotation_only || (found.category || "").toUpperCase() === "GEMSSTONE")) {
            setProduct(null);
            setStockWarning(`${found.name} is quotation-only. Request a quotation from the product page.`);
            router.replace(`/store/product/${found.id}`);
            return;
          }
          setProduct(found);
          if (found && found.stock < 1) {
            setStockWarning(`${found.name} is currently out of stock.`);
          }
        }
      } catch {
        if (!cancelled) setStockWarning("Could not refresh stock. Try again in a moment.");
      } finally {
        if (!cancelled) setStockReady(true);
      }
    }
    void loadStock();
    return () => {
      cancelled = true;
    };
  }, [productId, fromCart]);

  const cartSubtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCurrency = cartItems[0]?.currency ?? "INR";
  const singleTotal = product ? product.price * quantity : 0;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      openSignIn();
      return;
    }

    if (fromCart) {
      if (cartItems.length === 0) {
        setError("Your cart is empty.");
        return;
      }
      const live = await fetchLiveProducts();
      const issues = cartStockIssues(cartItems, live);
      if (issues.length > 0) {
        setError(issues.join(" "));
        return;
      }
    } else if (!product || product.stock < 1) {
      setError(stockWarning ?? "This item is out of stock.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const address = {
        full_name: fullName,
        phone,
        line1,
        line2: line2 || undefined,
        city,
        state,
        postal_code: postalCode,
        country: "India",
      };

      const code = partnerCode.trim().toUpperCase() || undefined;
      const body = fromCart
        ? {
            items: cartItems.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
            delivery_address: address,
            partner_code: code,
          }
        : {
            product_id: product!.id,
            quantity,
            delivery_address: address,
            partner_code: code,
          };

      const { data } = await apiClient.post("/api/v1/ecommerce/orders", body);
      if (fromCart) clearCart();
      router.push(`/store/payment/${data.data.order_id}`);
    } catch (err: unknown) {
      setError(extractApiError(err, "Could not place your order. Check stock, sign in, and try again."));
    } finally {
      setBusy(false);
    }
  }

  if (!fromCart && !productId) {
    return (
      <p className="text-center text-[#6e6e73]">
        <Link href="/shop" className="text-[#0071e3]">
          Choose a product
        </Link>{" "}
        or{" "}
        <Link href="/store/cart" className="text-[#0071e3]">
          view your cart
        </Link>
        .
      </p>
    );
  }

  if (fromCart && cartItems.length === 0) {
    return (
      <p className="text-center text-[#6e6e73]">
        Your cart is empty.{" "}
        <Link href="/shop" className="text-[#0071e3]">
          Browse the store
        </Link>
        .
      </p>
    );
  }

  if (!fromCart && productId && !stockReady) {
    return <p className="text-center text-[#6e6e73]">Checking stock…</p>;
  }

  if (!fromCart && !product) {
    return <p className="text-center text-[#6e6e73]">Product not found or unavailable.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="cosmos-glass mx-auto max-w-[640px] px-6 py-10 sm:px-10">
      <Link href={fromCart ? "/store/cart" : "/shop"} className="text-[13px] font-medium text-[#0071e3] hover:underline">
        ← {fromCart ? "Cart" : "Store"}
      </Link>
      <h1 className="mt-6 text-[36px] font-semibold tracking-tight text-[#1d1d1f]">Checkout</h1>
      {error?.includes("membership") && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}{" "}
          Enter a valid <strong>CP</strong> or <strong>IN</strong> referral code below to shop without membership, or{" "}
          <Link href="/become-member" className="font-semibold text-[#e05a17] underline">
            become a member
          </Link>
          .
        </p>
      )}

      <div className="mt-8 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#86868b]">Order summary</h2>
        {fromCart ? (
          <ul className="mt-4 space-y-2 text-[14px] text-[#1d1d1f]">
            {cartItems.map((i) => (
              <li key={i.productId} className="flex justify-between gap-4">
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span className="tabular-nums">
                  {i.currency} {(i.price * i.quantity).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="mt-3 text-[15px] text-[#1d1d1f]">{product!.name}</p>
            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.12] text-lg"
              >
                −
              </button>
              <span className="min-w-[2rem] text-center text-[20px] font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product!.stock, q + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.12] text-lg"
              >
                +
              </button>
            </div>
          </>
        )}
        <p className="mt-4 border-t border-black/[0.06] pt-4 text-[17px] font-medium text-[#1d1d1f]">
          Total: {fromCart ? cartCurrency : product!.currency}{" "}
          {(fromCart ? cartSubtotal : singleTotal).toLocaleString()}
        </p>
      </div>

      <div className="mt-6 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#86868b]">Partner / referral code</h2>
        <p className="mt-2 text-[13px] text-[#6e6e73]">
          Enter your introducer&apos;s <strong>CP</strong> (channel partner) or <strong>IN</strong> (member) code to
          checkout <strong>without</strong> ₹2,100/₹4,500 membership. Active members can leave this blank.
        </p>
        <input
          className="mt-3 w-full rounded-xl border border-black/[0.12] px-4 py-3 font-mono text-[15px] uppercase"
          placeholder="CP033472 or IN234966"
          value={partnerCode}
          onChange={(e) => setPartnerCode(e.target.value)}
        />
        {partnerCodeHint && (
          <p className="mt-2 text-[13px] font-medium text-emerald-700">{partnerCodeHint}</p>
        )}
      </div>

      <div className="mt-6 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#86868b]">Delivery address</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">Full name</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">Phone</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">Address line 1</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={line1} onChange={(e) => setLine1(e.target.value)} required />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">Address line 2 (optional)</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={line2} onChange={(e) => setLine2(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">City</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={city} onChange={(e) => setCity(e.target.value)} required />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">State</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={state} onChange={(e) => setState(e.target.value)} required />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase text-[#86868b]">PIN code</span>
            <input className="mt-1 w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
          </label>
        </div>
      </div>

      {stockWarning && <p className="mt-4 text-center text-[14px] text-amber-700">{stockWarning}</p>}
      {error && <p className="mt-4 text-center text-[14px] text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy || !stockReady || (!fromCart && (!product || product.stock < 1)) || (fromCart && cartItems.length === 0)}
        className="mt-8 w-full rounded-full bg-[#0071e3] py-4 text-[17px] font-medium text-white hover:bg-[#0077ed] disabled:opacity-50"
      >
        {busy ? "Placing order…" : "Continue to payment"}
      </button>
      <p className="mt-3 text-center text-[13px] text-[#6e6e73]">
        Next step: pay with Razorpay, UPI QR, or bank transfer.{" "}
        <Link href="/refund" className="text-[#0071e3] underline-offset-2 hover:underline">
          Refund & Cancellation Policy
        </Link>
      </p>
    </form>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-[60vh] px-5 py-12 lg:px-8">
      <Suspense fallback={<p className="text-center text-[#6e6e73]">Loading…</p>}>
        <CheckoutForm />
      </Suspense>
    </div>
  );
}
