"use client";

import { useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { StarRating } from "@/components/store/StarRating";

type Props = {
  productId: string;
  initialRating: number | null;
  initialCount: number;
  initialUserRating?: number | null;
};

export function ProductRatingBlock({
  productId,
  initialRating,
  initialCount,
  initialUserRating = null,
}: Props) {
  const user = useAuthStore((s) => s.user);
  const { openSignIn } = useAuthUi();
  const [rating, setRating] = useState(initialRating);
  const [count, setCount] = useState(initialCount);
  const [userRating, setUserRating] = useState<number | null>(initialUserRating);
  const [busy, setBusy] = useState(false);

  async function handleRate(stars: number) {
    if (!user) {
      openSignIn();
      return;
    }
    setBusy(true);
    try {
      const { data } = await apiClient.post(`/api/v1/ecommerce/products/${productId}/rate`, { stars });
      const row = data.data as { rating: number | null; rating_count: number; user_rating: number };
      setRating(row.rating);
      setCount(row.rating_count);
      setUserRating(row.user_rating);
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  }

  return (
    <StarRating
      value={rating}
      count={count}
      interactive
      userValue={userRating}
      onRate={(stars) => void handleRate(stars)}
      disabled={busy}
      className="mt-3"
    />
  );
}
