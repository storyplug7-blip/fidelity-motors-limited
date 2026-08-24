import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo";
import Breadcrumbs from "../components/Breadcrumbs";
import VehicleCard from "../components/VehicleCard";
import { WhatsAppIcon } from "../components/Navbar";
import { breadcrumbJsonLd } from "../components/JsonLd";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { vehicleService } from "../services/vehicleService";
import { SITE_CONFIG, telLink, whatsappLink, siteUrl } from "../config/site";
import { formatMileage, formatPrice, statusClass, statusLabel } from "../utils/format";
import type { Vehicle } from "../types";

export default function VehicleDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { vehicles } = usePreviewStore();
  const vehicle = useMemo(() => vehicles.find((v) => v.slug === slug), [vehicles, slug]);

  if (!vehicle) {
    return (
      <div className="container-page py-20 text-center">
        <Seo title="Vehicle not found | Fidelity Motors" description="The vehicle you are looking for could not be found." path={`/vehicles/${slug ?? ""}`} noindex />
        <h1 className="text-2xl font-bold">Vehicle not found</h1>
        <p className="mt-2 text-navy-600">This vehicle may have been sold or removed.</p>
        <Link to="/vehicles" className="btn-primary mt-6">Browse all vehicles</Link>
      </div>
    );
  }

  return <VehicleDetails vehicle={vehicle} />;
}

function VehicleDetails({ vehicle }: { vehicle: Vehicle }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [related, setRelated] = useState<Vehicle[]>([]);

useEffect(() => {
  let cancelled = false;

  async function loadRelated() {
    const result = await vehicleService.getRelated(vehicle, 3);

    if (!cancelled) {
      setRelated(result);
    }
  }

  loadRelated();

  return () => {
    cancelled = true;
  };
}, [vehicle]);
  const primary = vehicle.images[activeIdx] ?? vehicle.images.find((img) => img.isPrimary) ?? vehicle.images[0];
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const priceFormatted = formatPrice(vehicle.price, vehicle.currency);
  const availabilityUrl =
    vehicle.status === "available"
      ? "https://schema.org/InStock"
      : vehicle.status === "reserved"
      ? "https://schema.org/Reserved"
      : "https://schema.org/SoldOut";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Vehicles", path: "/vehicles" },
    { name: `${vehicle.make} ${vehicle.model}`, path: `/vehicles/${vehicle.slug}` },
  ];

  const vehicleJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    name,
    image: vehicle.images.map((img) => img.url),
    description: vehicle.description,
    brand: { "@type": "Brand", name: vehicle.make },
    model: vehicle.model,
    vehicleConfiguration: vehicle.bodyType,
    vehicleTransmission: vehicle.transmission,
    fuelType: vehicle.fuel,
    vehicleEngine: { "@type": "EngineSpecification", name: vehicle.engine },
    mileageFromOdometer: { "@type": "QuantitativeValue", value: vehicle.mileage, unitCode: "KMT" },
    offers: {
      "@type": "Offer",
      price: vehicle.price,
      priceCurrency: vehicle.currency,
      availability: availabilityUrl,
      seller: { "@type": "AutomotiveBusiness", name: SITE_CONFIG.name },
    },
  };

  return (
    <>
      <Seo
        title={`${name} for Sale in Uyo | Fidelity Motors`}
        description={`${name} for sale in Uyo, Akwa Ibom through Fidelity Motors Limited. ${vehicle.bodyType}, ${vehicle.transmission}, ${vehicle.fuel}, ${formatMileage(vehicle.mileage)}. ${statusLabel(vehicle.status)}.`}
        path={`/vehicles/${vehicle.slug}`}
        image={primary?.url}
        type="article"
        jsonLd={[vehicleJsonLd, breadcrumbJsonLd(breadcrumbs)]}
      />

      <div className="bg-navy-950 text-white py-8 lg:py-10">
        <div className="container-page">
          <div className="text-navy-300 mb-3">
            <BreadcrumbsLight items={breadcrumbs} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
              {name} for Sale in Uyo
            </h1>
            <span className={statusClass(vehicle.status)}>{statusLabel(vehicle.status)}</span>
            <span className="badge-demo">Demo</span>
          </div>
          <p className="mt-2 text-navy-300 text-sm">
            {vehicle.bodyType} · {vehicle.location} · Available through Fidelity Motors Limited
          </p>
        </div>
      </div>

      <div className="container-page py-8 lg:py-12">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-12">
          <div>
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-navy-50 border border-navy-100">
              {primary && (
                <img
                  src={primary.url}
                  alt={primary.alt}
                  className="h-full w-full object-cover"
                  width={800}
                  height={600}
                />
              )}
            </div>

            {vehicle.images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {vehicle.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                      i === activeIdx ? "border-brand-600" : "border-transparent hover:border-navy-200"
                    }`}
                    aria-label={`View image ${i + 1} of ${vehicle.images.length}: ${img.alt}`}
                    aria-pressed={i === activeIdx}
                  >
                    <img src={img.url} alt={img.alt} loading="lazy" className="h-full w-full object-cover" width={120} height={90} />
                  </button>
                ))}
              </div>
            )}

            <section className="mt-10" aria-labelledby="description-heading">
              <h2 id="description-heading" className="text-xl font-semibold mb-3">Overview</h2>
              <p className="text-navy-700 leading-relaxed">{vehicle.description}</p>
            </section>

            {vehicle.features.length > 0 && (
              <section className="mt-8" aria-labelledby="features-heading">
                <h2 id="features-heading" className="text-xl font-semibold mb-3">Features</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {vehicle.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-navy-700">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-brand-700 text-xs" aria-hidden="true">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-5 sm:p-6">
              <p className="text-sm text-navy-500">Price</p>
              <p className="font-display text-3xl font-bold text-navy-950 mt-1">{priceFormatted}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className={statusClass(vehicle.status)}>{statusLabel(vehicle.status)}</span>
                <span className="badge bg-navy-50 text-navy-700 border border-navy-200">{vehicle.location}</span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm border-t border-navy-100 pt-5">
                <SpecRow label="Year" value={String(vehicle.year)} />
                <SpecRow label="Mileage" value={formatMileage(vehicle.mileage)} />
                <SpecRow label="Body type" value={vehicle.bodyType} />
                <SpecRow label="Transmission" value={vehicle.transmission} />
                <SpecRow label="Fuel" value={vehicle.fuel} />
                <SpecRow label="Engine" value={vehicle.engine} />
                <SpecRow label="Make" value={vehicle.make} />
                <SpecRow label="Model" value={vehicle.model} />
              </dl>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={whatsappLink(`Hello Fidelity Motors, I'm interested in the ${name} listed on your website.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp w-full"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Enquire on WhatsApp
                </a>
                <a href={telLink(SITE_CONFIG.phones[0])} className="btn-primary w-full">
                  Call {SITE_CONFIG.phones[0]}
                </a>
                <a href={telLink(SITE_CONFIG.phones[1])} className="btn-secondary w-full">
                  Call {SITE_CONFIG.phones[1]}
                </a>
              </div>

              <p className="mt-4 text-xs text-navy-500 text-center">
                Viewing at {SITE_CONFIG.address.street}, Uyo.
              </p>
            </div>
          </aside>
        </div>

        <section className="mt-14" aria-labelledby="specs-heading">
          <h2 id="specs-heading" className="text-xl font-semibold mb-4">Specifications</h2>
          <div className="card overflow-hidden">
            <dl className="divide-y divide-navy-100">
              <SpecRowFull label="Make" value={vehicle.make} />
              <SpecRowFull label="Model" value={vehicle.model} />
              <SpecRowFull label="Year" value={String(vehicle.year)} />
              <SpecRowFull label="Body type" value={vehicle.bodyType} />
              <SpecRowFull label="Transmission" value={vehicle.transmission} />
              <SpecRowFull label="Fuel type" value={vehicle.fuel} />
              <SpecRowFull label="Engine" value={vehicle.engine} />
              <SpecRowFull label="Mileage" value={formatMileage(vehicle.mileage)} />
              <SpecRowFull label="Location" value={vehicle.location} />
              <SpecRowFull label="Availability" value={statusLabel(vehicle.status)} />
            </dl>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-14" aria-labelledby="related-heading">
            <h2 id="related-heading" className="text-xl sm:text-2xl font-semibold mb-5">Related vehicles</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      </div>

      {/* keep siteUrl referenced for canonical consistency */}
      <span className="hidden" aria-hidden="true">{siteUrl(`/vehicles/${vehicle.slug}`)}</span>
    </>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-navy-400 uppercase tracking-wide">{label}</dt>
      <dd className="font-medium text-navy-900 mt-0.5">{value}</dd>
    </div>
  );
}

function SpecRowFull({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-2 px-4 py-3 sm:px-5 text-sm">
      <dt className="text-navy-500">{label}</dt>
      <dd className="font-medium text-navy-900 text-right sm:text-left">{value}</dd>
    </div>
  );
}

function BreadcrumbsLight({ items }: { items: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-navy-400">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.path && !isLast ? (
                <Link to={item.path} className="hover:text-white transition-colors">{item.name}</Link>
              ) : (
                <span aria-current="page" className="text-white font-medium">{item.name}</span>
              )}
              {!isLast && <span aria-hidden="true" className="text-navy-600">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
