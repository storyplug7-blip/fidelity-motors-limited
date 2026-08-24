import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { usePreviewAuth } from "../hooks/usePreviewAuth";
import { authService } from "../services/authService";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { resetDemoData } from "../services/store";
import { SITE_CONFIG } from "../config/site";
import { useState } from "react";

const NAV = [
  { to: "/admin", label: "Overview", end: true, icon: IconDashboard },
  { to: "/admin/vehicles", label: "Vehicles", end: false, icon: IconVehicles },
  { to: "/admin/reviews", label: "Reviews", end: false, icon: IconReviews },
  { to: "/admin/settings", label: "Settings", end: false, icon: IconSettings },
];

export default function AdminLayout() {
  const session = usePreviewAuth();
  const { vehicles, reviews } = usePreviewStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!session) {
    return <Navigate to="/preview-login" replace />;
  }

  function handleLogout() {
    authService.logout();
    navigate("/preview-login");
  }

  function handleReset() {
    if (confirm("Reset all demo data to the original seed inventory and reviews? This cannot be undone in this preview session.")) {
      resetDemoData();
      alert("Demo data reset to seed values.");
    }
  }

  const pendingReviews = reviews.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen bg-navy-50">
      <header className="sticky top-0 z-40 bg-navy-950 text-white">
        <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden btn-ghost text-white hover:bg-white/10 p-2 -ml-2"
              aria-label="Toggle menu"
              aria-expanded={sidebarOpen}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" /></svg>
            </button>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 font-display font-bold text-sm text-white">FM</span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Fidelity Motors · Admin</p>
                <p className="text-[10px] text-navy-400 uppercase tracking-wider">Preview Dashboard</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" className="hidden sm:inline-flex btn-ghost text-navy-200 hover:text-white hover:bg-white/10 text-sm">View site →</a>
            <button onClick={handleLogout} className="btn bg-white/10 hover:bg-white/20 text-white px-3 py-2 text-sm">Logout</button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className={`fixed lg:sticky top-14 z-30 h-[calc(100vh-3.5rem)] w-60 bg-white border-r border-navy-100 overflow-y-auto transition-transform lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <nav className="p-3">
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive ? "bg-brand-50 text-brand-700" : "text-navy-700 hover:bg-navy-50"
                      }`
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                    {item.to === "/admin/reviews" && pendingReviews > 0 && (
                      <span className="ml-auto badge bg-amber-100 text-amber-700">{pendingReviews}</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="p-3 mt-4 border-t border-navy-100">
            <div className="px-3 py-2 text-xs text-navy-500">
              <p className="font-medium text-navy-700">{SITE_CONFIG.name}</p>
              <p className="mt-0.5">{vehicles.length} vehicles · {reviews.length} reviews</p>
            </div>
            <button onClick={handleReset} className="mt-2 w-full text-left px-3 py-2 text-xs text-navy-500 hover:text-navy-900 hover:bg-navy-50 rounded-lg">
              Reset demo data
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 top-14 z-20 bg-navy-950/40 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function IconDashboard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  );
}
function IconVehicles({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 17h14M5 13l1.5-5h11L19 13M5 13h14v4H5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconReviews({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconSettings({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
