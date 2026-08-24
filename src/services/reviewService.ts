// PREVIEW ONLY — REPLACE WITH SUPABASE AFTER EXPORT
// Review service — the only module that touches review data.

import { getState, logActivity, setState, subscribe } from "./store";
import type { Review } from "../types";

export const reviewService = {
  subscribe,

  getAll(): Review[] {
    return [...getState().reviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getApproved(): Review[] {
    return this.getAll().filter((r) => r.status === "approved");
  },

  approve(id: string): void {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, status: "approved" } : r)),
    }));
    logActivity("Review approved", id);
  },

  reject(id: string): void {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, status: "rejected" } : r)),
    }));
    logActivity("Review rejected", id);
  },

  remove(id: string): void {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== id),
    }));
    logActivity("Review deleted", id);
  },

  create(input: Omit<Review, "id" | "createdAt" | "isDemo" | "status">): Review {
    const review: Review = {
      ...input,
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: "pending",
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
    logActivity("Review submitted", review.authorName);
    return review;
  },
};
