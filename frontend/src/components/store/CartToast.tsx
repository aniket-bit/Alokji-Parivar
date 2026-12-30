"use client";

import { useEffect, useState } from "react";

let showHandler: ((msg: string) => void) | null = null;

export function showCartToast(message: string) {
  showHandler?.(message);
}

export function CartToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    showHandler = (msg) => {
      setMessage(msg);
      window.setTimeout(() => setMessage(null), 2800);
    };
    return () => {
      showHandler = null;
    };
  }, []);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-[var(--maroon)] px-5 py-3 text-[14px] font-medium text-white shadow-lg">
      {message}
    </div>
  );
}
