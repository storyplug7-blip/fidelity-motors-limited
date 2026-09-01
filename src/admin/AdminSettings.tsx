import { useEffect, useState } from "react";
import { reviewService } from "../services/reviewService";
import { vehicleService } from "../services/vehicleService";
import { SITE_CONFIG } from "../config/site";

export default function AdminSettings() {
  const [vehicleCount, setVehicleCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [approvedReviewCount, setApprovedReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadStats() {
      try {
        const [vehicles, reviews, approvedReviews] = await Promise.all([
          vehicleService.getAll(),
          reviewService.getAll(),
          reviewService.getApproved(),
        ]);

        if (!mounted) return;

        setVehicleCount(vehicles.length);
        setReviewCount(reviews.length);
        setApprovedReviewCount(approvedReviews.length);
      } catch (error) {
        console.error("Failed to load admin statistics:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Settings</h1>
        <p className="text-sm text-navy-500 mt-1">
          Business information shown across the public website.
        </p>
      </div>

      <section className="card p-5 sm:p-6">
        <h2 className="font-semibold text-navy-950 mb-4">
          Business information
        </h2>

        <dl className="grid sm:grid-cols-2 gap-4 text-sm">
          <Info label="Business name" value={SITE_CONFIG.name} />
          <Info
            label="Experience"
            value={`${SITE_CONFIG.experienceYears} years`}
          />
          <Info label="Address" value={SITE_CONFIG.address.full} />
          <Info label="Phones" value={SITE_CONFIG.phones.join(", ")} />
          <Info label="WhatsApp" value={SITE_CONFIG.whatsapp} />
          <Info label="Email" value={SITE_CONFIG.email} />
        </dl>

        <p className="mt-4 text-xs text-navy-500">
          This information is defined in the site configuration and is shared
          across the public site, structured data and footer.
        </p>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-semibold text-navy-950 mb-4">
          Business data
        </h2>

        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <Info
            label="Vehicles"
            value={loading ? "Loading..." : String(vehicleCount)}
          />

          <Info
            label="Reviews"
            value={loading ? "Loading..." : String(reviewCount)}
          />

          <Info
            label="Approved reviews"
            value={
              loading ? "Loading..." : String(approvedReviewCount)
            }
          />
        </div>

        <p className="text-xs text-navy-500 mt-4">
          These numbers are loaded directly from the live database.
        </p>
      </section>

      <section className="card p-5 sm:p-6 bg-amber-50 border-amber-200">
        <h2 className="font-semibold text-amber-900 mb-2">
          Database notice
        </h2>

        <p className="text-sm text-amber-800">
          This dashboard now uses Supabase for business data. Vehicles,
          reviews and other live records are no longer stored as browser-only
          demo data.
        </p>
      </section>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="text-xs text-navy-500 uppercase tracking-wide">
        {label}
      </dt>

      <dd className="mt-0.5 font-medium text-navy-900 break-words">
        {value}
      </dd>
    </div>
  );
}