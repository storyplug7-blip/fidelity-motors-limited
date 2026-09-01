import { useEffect, useState } from "react";
import { reviewService } from "../services/reviewService";
import type { Review } from "../types";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReviews() {
    try {
      setLoading(true);
      setError("");

      const data = await reviewService.getAll();
      setReviews(data);
    } catch (err) {
      console.error("Failed to load reviews:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReviews();
  }, []);

  const sorted = [...reviews].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  async function handleApprove(id: string) {
    try {
      await reviewService.approve(id);

      setReviews((current) =>
        current.map((review) =>
          review.id === id
            ? { ...review, status: "approved" }
            : review
        )
      );
    } catch (err) {
      console.error("Failed to approve review:", err);
      alert("Could not approve the review.");
    }
  }

  async function handleReject(id: string) {
    try {
      await reviewService.reject(id);

      setReviews((current) =>
        current.map((review) =>
          review.id === id
            ? { ...review, status: "rejected" }
            : review
        )
      );
    } catch (err) {
      console.error("Failed to reject review:", err);
      alert("Could not reject the review.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this review? This cannot be undone.")) {
      return;
    }

    try {
      await reviewService.remove(id);

      setReviews((current) =>
        current.filter((review) => review.id !== id)
      );
    } catch (err) {
      console.error("Failed to delete review:", err);
      alert("Could not delete the review.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Reviews
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            Loading reviews from Supabase...
          </p>
        </div>

        <div className="card p-10 text-center">
          <p className="text-sm text-navy-500">
            Loading customer reviews...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Reviews
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            Unable to load reviews.
          </p>
        </div>

        <div className="card p-6 border border-rose-200 bg-rose-50">
          <p className="text-sm text-rose-800">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadReviews()}
            className="btn-primary mt-4"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Reviews
          </h1>

          <p className="text-sm text-navy-500 mt-1">
            {reviews.length} total review
            {reviews.length === 1 ? "" : "s"} · Live data from
            Supabase.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadReviews()}
          className="btn-secondary self-start sm:self-auto"
        >
          Refresh
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-navy-700 font-medium">
            No reviews yet.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {sorted.map((review) => (
            <li
              key={review.id}
              className="card p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-navy-950">
                      {review.authorName}
                    </p>

                    <span
                      className="flex gap-0.5 text-amber-500 text-sm"
                      aria-label={`${review.rating} of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map(
                        (_, index) => (
                          <span
                            key={index}
                            aria-hidden="true"
                          >
                            {index < review.rating
                              ? "★"
                              : "☆"}
                          </span>
                        )
                      )}
                    </span>

                    <StatusBadge status={review.status} />
                  </div>

                  <p className="mt-2 text-sm text-navy-700">
                    {review.comment}
                  </p>

                  <p className="mt-2 text-xs text-navy-400">
                    {new Date(
                      review.createdAt
                    ).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                  {review.status !== "approved" && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleApprove(review.id)
                      }
                      className="btn bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-2 text-sm"
                    >
                      Approve
                    </button>
                  )}

                  {review.status !== "rejected" && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleReject(review.id)
                      }
                      className="btn bg-amber-50 text-amber-700 hover:bg-amber-100 px-3 py-2 text-sm"
                    >
                      Reject
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      void handleDelete(review.id)
                    }
                    className="btn bg-rose-50 text-rose-700 hover:bg-rose-100 px-3 py-2 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="card p-5 bg-emerald-50 border-emerald-200">
        <p className="text-sm text-emerald-900">
          <strong>LIVE DATA.</strong> Reviews are loaded and
          moderated directly through Supabase.
        </p>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: "pending" | "approved" | "rejected";
}) {
  if (status === "approved") {
    return (
      <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="badge bg-rose-50 text-rose-700 border border-rose-200">
        Rejected
      </span>
    );
  }

  return (
    <span className="badge bg-amber-50 text-amber-700 border border-amber-200">
      Pending
    </span>
  );
}