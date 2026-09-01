import { supabase } from "../lib/supabase";
import type { Review } from "../types";

function mapReview(row: any): Review {
  return {
    id: row.id,
    authorName: row.author_name,
    rating: Number(row.rating ?? 0),
    comment: row.comment ?? "",
    vehicleId: row.vehicle_id ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    isDemo: row.is_demo ?? false,
  };
}

export const reviewService = {
  async getAll(): Promise<Review[]> {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map(mapReview);
  },

  async getApproved(): Promise<Review[]> {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map(mapReview);
  },

  async approve(id: string): Promise<void> {
    const { error } = await supabase
      .from("reviews")
      .update({ status: "approved" })
      .eq("id", id);

    if (error) {
      throw error;
    }
  },

  async reject(id: string): Promise<void> {
    const { error } = await supabase
      .from("reviews")
      .update({ status: "rejected" })
      .eq("id", id);

    if (error) {
      throw error;
    }
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", id);

    if (error) {
      throw error;
    }
  },

  async create(
    input: Omit<
      Review,
      "id" | "createdAt" | "isDemo" | "status"
    >
  ): Promise<Review> {
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        author_name: input.authorName,
        rating: input.rating,
        comment: input.comment,
        vehicle_id: input.vehicleId ?? null,
        status: "pending",
        is_demo: false,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return mapReview(data);
  },
};