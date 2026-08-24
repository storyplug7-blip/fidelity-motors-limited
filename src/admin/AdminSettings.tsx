import { usePreviewStore } from "../hooks/usePreviewStore";
import { reviewService } from "../services/reviewService";
import { SITE_CONFIG } from "../config/site";
import { resetDemoData } from "../services/store";

export default function AdminSettings() {
  const { vehicles, reviews } = usePreviewStore();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Settings</h1>
        <p className="text-sm text-navy-500 mt-1">Demo business information shown across the public website.</p>
      </div>

      <section className="card p-5 sm:p-6">
        <h2 className="font-semibold text-navy-950 mb-4">Business information</h2>
        <dl className="grid sm:grid-cols-2 gap-4 text-sm">
          <Info label="Business name" value={SITE_CONFIG.name} />
          <Info label="Experience" value={`${SITE_CONFIG.experienceYears} years`} />
          <Info label="Address" value={SITE_CONFIG.address.full} />
          <Info label="Phones" value={SITE_CONFIG.phones.join(", ")} />
          <Info label="WhatsApp" value={SITE_CONFIG.whatsapp} />
          <Info label="Email" value={SITE_CONFIG.email} />
        </dl>
        <p className="mt-4 text-xs text-navy-500">
          This information is defined in the site configuration and is shared across the public site,
          structured data and footer. Update the configuration file to change business details.
        </p>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-semibold text-navy-950 mb-4">Demo data</h2>
        <div className="grid sm:grid-cols-3 gap-3 text-sm mb-4">
          <Info label="Vehicles" value={String(vehicles.length)} />
          <Info label="Reviews" value={String(reviews.length)} />
          <Info label="Approved reviews" value={String(reviewService.getApproved().length)} />
        </div>
        <p className="text-xs text-navy-500 mb-3">
          All demo data is stored locally in this browser. Resetting restores the original seed
          vehicles and reviews.
        </p>
        <button
          onClick={() => {
            if (confirm("Reset all demo data to seed values?")) resetDemoData();
          }}
          className="btn-secondary"
        >
          Reset demo data
        </button>
      </section>

      <section className="card p-5 sm:p-6 bg-amber-50 border-amber-200">
        <h2 className="font-semibold text-amber-900 mb-2">Preview notice</h2>
        <p className="text-sm text-amber-800">
          This admin dashboard is a prototype. Authentication, data storage and image handling are
          isolated client-side services designed to be replaced with Supabase after export — without
          redesigning the interface.
        </p>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-navy-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy-900 break-words">{value}</dd>
    </div>
  );
}
