import { usePreviewStore } from "../hooks/usePreviewStore";
import { reviewService } from "../services/reviewService";

export default function AdminReviews() {
  const { reviews } = usePreviewStore();
  const sorted = [...reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Reviews</h1>
        <p className="text-sm text-navy-500 mt-1">Moderate demo customer reviews. All reviews are clearly labelled as demo.</p>
      </div>

      {sorted.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-navy-700 font-medium">No reviews yet.</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {sorted.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-navy-950">{r.authorName}</p>
                    <span className="flex gap-0.5 text-amber-500 text-sm" aria-label={`${r.rating} of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} aria-hidden="true">{i < r.rating ? "★" : "☆"}</span>
                      ))}
                    </span>
                    <StatusBadge status={r.status} />
                    <span className="badge-demo">Demo</span>
                  </div>
                  <p className="mt-2 text-sm text-navy-700">{r.comment}</p>
                  <p className="mt-2 text-xs text-navy-400">{new Date(r.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {r.status !== "approved" && (
                    <button onClick={() => reviewService.approve(r.id)} className="btn bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-2 text-sm">Approve</button>
                  )}
                  {r.status !== "rejected" && (
                    <button onClick={() => reviewService.reject(r.id)} className="btn bg-amber-50 text-amber-700 hover:bg-amber-100 px-3 py-2 text-sm">Reject</button>
                  )}
                  <button onClick={() => { if (confirm("Delete this demo review?")) reviewService.remove(r.id); }} className="btn bg-rose-50 text-rose-700 hover:bg-rose-100 px-3 py-2 text-sm">Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: "pending" | "approved" | "rejected" }) {
  if (status === "approved") return <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">Approved</span>;
  if (status === "rejected") return <span className="badge bg-rose-50 text-rose-700 border border-rose-200">Rejected</span>;
  return <span className="badge bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
}
