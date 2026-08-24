import { Link } from "react-router-dom";
import type { Vehicle } from "../types";
import { formatMileage, formatPrice, statusClass, statusLabel } from "../utils/format";

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const primary = vehicle.images.find((img) => img.isPrimary) ?? vehicle.images[0];
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  return (
    <Link
      to={`/vehicles/${vehicle.slug}`}
      className="group card overflow-hidden flex flex-col transition-all duration-300 hover:shadow-cardHover hover:-translate-y-0.5 focus-visible:shadow-cardHover"
      aria-label={`${name} for sale in Uyo — ${statusLabel(vehicle.status)}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-50">
        {primary ? (
          <img
            src={primary.url}
            alt={primary.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            width={600}
            height={450}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-navy-300">
            <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 17h18M5 13l1.5-5h11L19 13M5 13h14v4H5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={statusClass(vehicle.status)}>{statusLabel(vehicle.status)}</span>
          <span className="badge-demo">Demo</span>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="font-display text-base sm:text-lg font-semibold text-navy-950 leading-snug">
            {name}
          </h3>
          <p className="text-sm text-navy-500 mt-0.5">{vehicle.bodyType} · {vehicle.location}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-navy-600">
          <div className="flex justify-between gap-2">
            <dt className="text-navy-400">Mileage</dt>
            <dd className="font-medium text-navy-800">{formatMileage(vehicle.mileage)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-navy-400">Fuel</dt>
            <dd className="font-medium text-navy-800">{vehicle.fuel}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-navy-400">Transmission</dt>
            <dd className="font-medium text-navy-800">{vehicle.transmission}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-navy-400">Engine</dt>
            <dd className="font-medium text-navy-800 truncate" title={vehicle.engine}>{vehicle.engine}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-3 border-t border-navy-100 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-navy-950">
            {formatPrice(vehicle.price, vehicle.currency)}
          </span>
          <span className="text-sm font-medium text-brand-700 group-hover:translate-x-0.5 transition-transform">
            View details →
          </span>
        </div>
      </div>
    </Link>
  );
}
