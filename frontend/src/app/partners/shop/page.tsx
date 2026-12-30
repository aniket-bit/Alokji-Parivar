"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { partnerApi } from "@/lib/partnerApiClient";
import { PartnerAuthGuard } from "@/components/partners/PartnerAuthGuard";

type Product = {
  id: string;
  name: string;
  image_url?: string | null;
  retail_price: number;
  partner_price: number;
  stock: number;
};

type CartLine = { product: Product; qty: number };

function ShopInner() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [minOrder, setMinOrder] = useState(4000);
  const [address, setAddress] = useState({ name: "", phone: "", line1: "", city: "", state: "", pincode: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    partnerApi.get("/api/v1/partners/shop/products").then((res) => {
      const d = res.data.data as { products: Product[]; min_order_inr: number };
      setProducts(d.products ?? []);
      setMinOrder(d.min_order_inr ?? 4000);
    });
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.product.partner_price * line.qty, 0),
    [cart],
  );

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  async function checkout(e: FormEvent) {
    e.preventDefault();
    if (subtotal < minOrder) {
      setError(`Minimum order is ₹${minOrder.toLocaleString("en-IN")} after partner discount.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data } = await partnerApi.post("/api/v1/partners/shop/orders", {
        lines: cart.map((l) => ({ product_id: l.product.id, quantity: l.qty })),
        delivery_address: address,
      });
      const orderId = data.data.order_id as string;
      router.push(`/partners/shop/payment/${orderId}`);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(msg ?? "Could not place order.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Link href="/partners/dashboard" className="text-[14px] text-[#0071e3] hover:underline">
        ← Dashboard
      </Link>
      <h1 className="mt-4 text-[28px] font-semibold tracking-tight">Partner shop</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">
        20% off retail prices · minimum order ₹{minOrder.toLocaleString("en-IN")}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} className="rounded-2xl border border-black/[0.06] bg-white p-4">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" className="mb-3 h-36 w-full rounded-xl object-cover" />
            ) : null}
            <p className="font-semibold">{p.name}</p>
            <p className="mt-1 text-[13px] text-[#86868b] line-through">₹{p.retail_price.toLocaleString("en-IN")}</p>
            <p className="text-[18px] font-bold text-[#FF9500]">₹{p.partner_price.toLocaleString("en-IN")}</p>
            <button
              type="button"
              disabled={p.stock < 1}
              onClick={() => addToCart(p)}
              className="mt-3 w-full rounded-full bg-[#1d1d1f] py-2 text-[13px] font-medium text-white disabled:opacity-40"
            >
              Add to cart
            </button>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <form onSubmit={checkout} className="mt-10 rounded-2xl border border-black/[0.06] bg-white p-6">
          <h2 className="text-[17px] font-semibold">Checkout</h2>
          <ul className="mt-3 space-y-2 text-[14px]">
            {cart.map((l) => (
              <li key={l.product.id} className="flex justify-between">
                <span>
                  {l.product.name} × {l.qty}
                </span>
                <span>₹{(l.product.partner_price * l.qty).toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[16px] font-bold">
            Total: ₹{subtotal.toLocaleString("en-IN")}
            {subtotal < minOrder ? (
              <span className="ml-2 text-[13px] font-normal text-amber-700">
                (add ₹{(minOrder - subtotal).toLocaleString("en-IN")} more)
              </span>
            ) : null}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input required className="rounded-xl border px-3 py-2.5 text-[14px]" placeholder="Full name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} />
            <input required className="rounded-xl border px-3 py-2.5 text-[14px]" placeholder="Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            <input required className="sm:col-span-2 rounded-xl border px-3 py-2.5 text-[14px]" placeholder="Address line" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
            <input required className="rounded-xl border px-3 py-2.5 text-[14px]" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <input required className="rounded-xl border px-3 py-2.5 text-[14px]" placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            <input required className="rounded-xl border px-3 py-2.5 text-[14px]" placeholder="PIN code" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
          </div>
          {error && <p className="mt-3 text-[13px] text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy || subtotal < minOrder}
            className="mt-4 rounded-full bg-[#FF9500] px-8 py-3 text-[15px] font-bold disabled:opacity-50"
          >
            {busy ? "Placing order…" : "Place order & pay"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function PartnerShopPage() {
  return (
    <PartnerAuthGuard>
      <ShopInner />
    </PartnerAuthGuard>
  );
}
