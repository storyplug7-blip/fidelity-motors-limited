import { Link } from "react-router-dom";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { getState } from "../services/store";
import { formatPrice, statusClass, statusLabel } from "../utils/format";

export default function AdminDashboard() {
  const { vehicles, reviews, activities } = usePreviewStore();
  const available = vehicles.filter((v) => v.status === "available").length;
  const reserved = vehicles.filter((v) => v.status === "reserved").length;
  const sold = vehicles.filter((v) => v.status === "sold").length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const approvedReviews = reviews.filter((r) => r.status === "approved").length;

  const recent = [...vehicles]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const log = activities.length > 0 ? activities : getState().activities;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Overview</h1>
          <p className="text-sm text-navy-500 mt-1">Demo dashboard — changes appear instantly on the public site.</p>
        </div>
        <Link to="/admin/vehicles/new" className="btn-primary self-start sm:self-auto">+ Add vehicle</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total vehicles" value={vehicles.length} tone="navy" />
        <StatCard label="Available" value={available} tone="emerald" />
        <StatCard label="Reserved" value={reserved} tone="amber" />
        <StatCard label="Sold" value={sold} tone="rose" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Demo reviews" value={reviews.length} tone="navy" />
        <StatCard label="Pending" value={pendingReviews} tone="amber" />
        <StatCard label="Approved" value={approvedReviews} tone="emerald" />
        <StatCard label="Recent activity" value={log.length} tone="navy" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-navy-950">Recently updated vehicles</h2>
            <Link to="/admin/vehicles" className="text-sm text-brand-700 hover:text-brand-800">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-navy-500">No vehicles yet.</p>
          ) : (
            <ul className="divide-y divide-navy-100">
              {recent.map((v) => (
                <li key={v.id} className="py-3 flex items-center gap-3">
                  <div className="h-12 w-16 rounded bg-navy-100 overflow-hidden flex-shrink-0">
                    {v.images[0] && <img src={v.images[0].url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-navy-950 truncate">{v.year} {v.make} {v.model}</p>
                    <p className="text-xs text-navy-500">{formatPrice(v.price, v.currency)}</p>
                  </div>
                  <span className={statusClass(v.status)}>{statusLabel(v.status)}</span>
                  <Link to={`/admin/vehicles/${v.id}/edit`} className="text-xs font-medium text-brand-700 hover:text-brand-800">Edit</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <h2 className="font-semibold text-navy-950 mb-4">Recent activity</h2>
          {log.length === 0 ? (
            <p className="text-sm text-navy-500">No activity yet. Try adding or editing a vehicle.</p>
          ) : (
            <ul className="space-y-2.5">
              {log.slice(0, 8).map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="text-navy-800">
                    <span className="font-medium">{a.action}</span>
                    <span className="text-navy-500"> — {a.detail}</span>
                  </p>
                  <p className="text-xs text-navy-400">{new Date(a.createdAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="card p-5 bg-amber-50 border-amber-200">
        <p className="text-sm text-amber-900">
          <strong>PREVIEW ONLY.</strong> All data is stored locally in this browser for demo purposes.
          After export, the isolated services will be swapped for Supabase without redesigning the UI.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone: "navy" | "emerald" | "amber" | "rose" }) {
  const toneClass = {
    navy: "bg-navy-50 text-navy-700 border-navy-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    rose: "bg-rose-50 text-rose-700 border-rose-100",
  }[tone];
  return (
    <div className={`card p-4 sm:p-5 border ${toneClass}`}>
      <p className="text-xs font-medium uppercase tracking-wider opacity-70">{label}</p>
      <p className="mt-1 text-2xl sm:text-3xl font-bold">{value}</p>
    </div>
  );
}
