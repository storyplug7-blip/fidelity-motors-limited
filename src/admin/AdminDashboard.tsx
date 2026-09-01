import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Review, Vehicle } from "../types";
import { reviewService } from "../services/reviewService";
import { vehicleService } from "../services/vehicleService";
import { formatPrice, statusClass, statusLabel } from "../utils/format";

export default function AdminDashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [vehicleData, reviewData] = await Promise.all([
        vehicleService.getAll(),
        reviewService.getAll(),
      ]);

      setVehicles(vehicleData);
      setReviews(reviewData);
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const available = vehicles.filter(
    (vehicle) => vehicle.status === "available"
  ).length;

  const reserved = vehicles.filter(
    (vehicle) => vehicle.status === "reserved"
  ).length;

  const sold = vehicles.filter(
    (vehicle) => vehicle.status === "sold"
  ).length;

  const pendingReviews = reviews.filter(
    (review) => review.status === "pending"
  ).length;

  const approvedReviews = reviews.filter(
    (review) => review.status === "approved"
  ).length;

  const rejectedReviews = reviews.filter(
    (review) => review.status === "rejected"
  ).length;

  const recentVehicles = [...vehicles]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const recentReviews = [...reviews]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Overview
          </h1>
          <p className="text-sm text-navy-500 mt-1">
            Loading your Fidelity Motors data...
          </p>
        </div>

        <div className="card p-8 text-center">
          <p className="text-sm text-navy-500">
            Loading vehicles and reviews from Supabase...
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
            Overview
          </h1>
          <p className="text-sm text-navy-500 mt-1">
            Unable to load dashboard data.
          </p>
        </div>

        <div className="card p-6 border border-rose-200 bg-rose-50">
          <p className="text-sm text-rose-800">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadDashboard()}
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
            Overview
          </h1>
          <p className="text-sm text-navy-500 mt-1">
            Live dashboard data from Supabase.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="btn-secondary"
          >
            Refresh
          </button>

          <Link
            to="/admin/vehicles/new"
            className="btn-primary"
          >
            + Add vehicle
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total vehicles"
          value={vehicles.length}
          tone="navy"
        />
        <StatCard
          label="Available"
          value={available}
          tone="emerald"
        />
        <StatCard
          label="Reserved"
          value={reserved}
          tone="amber"
        />
        <StatCard
          label="Sold"
          value={sold}
          tone="rose"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total reviews"
          value={reviews.length}
          tone="navy"
        />
        <StatCard
          label="Pending"
          value={pendingReviews}
          tone="amber"
        />
        <StatCard
          label="Approved"
          value={approvedReviews}
          tone="emerald"
        />
        <StatCard
          label="Rejected"
          value={rejectedReviews}
          tone="rose"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-navy-950">
              Recently updated vehicles
            </h2>

            <Link
              to="/admin/vehicles"
              className="text-sm text-brand-700 hover:text-brand-800"
            >
              View all →
            </Link>
          </div>

          {recentVehicles.length === 0 ? (
            <p className="text-sm text-navy-500">
              No vehicles yet.
            </p>
          ) : (
            <ul className="divide-y divide-navy-100">
              {recentVehicles.map((vehicle) => (
                <li
                  key={vehicle.id}
                  className="py-3 flex items-center gap-3"
                >
                  <div className="h-12 w-16 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                    {vehicle.images[0] && (
                      <img
                        src={vehicle.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-navy-950 truncate">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </p>

                    <p className="text-xs text-navy-500">
                      {formatPrice(
                        vehicle.price,
                        vehicle.currency
                      )}
                    </p>
                  </div>

                  <span className={statusClass(vehicle.status)}>
                    {statusLabel(vehicle.status)}
                  </span>

                  <Link
                    to={`/admin/vehicles/${vehicle.id}/edit`}
                    className="text-xs font-medium text-brand-700 hover:text-brand-800"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-navy-950">
              Recent reviews
            </h2>

            <Link
              to="/admin/reviews"
              className="text-sm text-brand-700 hover:text-brand-800"
            >
              Manage →
            </Link>
          </div>

          {recentReviews.length === 0 ? (
            <p className="text-sm text-navy-500">
              No reviews yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentReviews.map((review) => (
                <li
                  key={review.id}
                  className="border-b border-navy-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-navy-900">
                      {review.authorName}
                    </p>

                    <span
                      className={
                        review.status === "approved"
                          ? "badge-success"
                          : review.status === "pending"
                            ? "badge-warning"
                            : "badge-demo"
                      }
                    >
                      {review.status}
                    </span>
                  </div>

                  <div
                    className="mt-1 text-amber-500 text-sm"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(Math.min(5, review.rating))}
                    {"☆".repeat(Math.max(0, 5 - review.rating))}
                  </div>

                  <p className="mt-1 text-xs text-navy-500 line-clamp-2">
                    {review.comment}
                  </p>

                  <p className="mt-1 text-[11px] text-navy-400">
                    {new Date(review.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="card p-5 bg-emerald-50 border-emerald-200">
        <p className="text-sm text-emerald-900">
          <strong>LIVE DATA.</strong> Vehicle and review information
          shown on this dashboard is loaded directly from Supabase.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "navy" | "emerald" | "amber" | "rose";
}) {
  const toneClass = {
    navy: "bg-navy-50 text-navy-700 border-navy-100",
    emerald:
      "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber:
      "bg-amber-50 text-amber-700 border-amber-100",
    rose:
      "bg-rose-50 text-rose-700 border-rose-100",
  }[tone];

  return (
    <div className={`card p-4 sm:p-5 border ${toneClass}`}>
      <p className="text-xs font-medium uppercase tracking-wider opacity-70">
        {label}
      </p>

      <p className="mt-1 text-2xl sm:text-3xl font-bold">
        {value}
      </p>
    </div>
  );
}