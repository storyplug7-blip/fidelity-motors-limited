import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import Breadcrumbs from "../components/Breadcrumbs";
import { organizationJsonLd, breadcrumbJsonLd } from "../components/JsonLd";
import { SITE_CONFIG } from "../config/site";

export default function AboutPage() {
  const jsonLd = [organizationJsonLd(), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ])];

  return (
    <>
      <Seo
        title={`About Fidelity Motors Limited | ${SITE_CONFIG.experienceYears} Years in Uyo`}
        description={`${SITE_CONFIG.name} is an automobile business at ${SITE_CONFIG.address.street}, Uyo, Akwa Ibom, with ${SITE_CONFIG.experienceYears} years of experience in vehicle sales, importation, exportation and spare parts.`}
        path="/about"
        jsonLd={jsonLd}
      />

      <div className="bg-navy-950 text-white py-10 lg:py-14">
        <div className="container-page">
          <div className="text-navy-300 mb-4">
            <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "About" }]} />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
            About Fidelity Motors Limited
          </h1>
          <p className="mt-3 text-navy-200 max-w-2xl">
            A trusted vehicle importer and general commerce company serving Uyo, Akwa Ibom and beyond.
          </p>
        </div>
      </div>

      <div className="container-page py-12 lg:py-16">
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10 lg:gap-16 items-start">
          <div className="prose-fidelity max-w-none">
            <p className="text-navy-700 leading-relaxed">
              {SITE_CONFIG.name} is an automobile business based at {SITE_CONFIG.address.street},
              Uyo, Akwa Ibom. For {SITE_CONFIG.experienceYears} years, we have served buyers and
              partners across Uyo and beyond, with a focus on honest descriptions, clear pricing
              and reliable communication.
            </p>
            <p className="text-navy-700 leading-relaxed mt-4">
              Our work spans motor vehicle sales, vehicle importation and exportation, spare parts
              and general commerce. Whether you are buying a vehicle from our Uyo inventory, sourcing
              a specific model through our importation service, or looking for a particular spare
              part, our team is ready to help.
            </p>
            <p className="text-navy-700 leading-relaxed mt-4">
              We believe buying a vehicle should be straightforward. Our listings include accurate
              mileage, transmission, fuel, engine and body-type details so you can compare options
              with confidence before arranging a viewing on Ikot Ekpene Road.
            </p>

            <h2 className="text-xl font-semibold mt-10 mb-4">What we do</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose">
              {SITE_CONFIG.businessActivities.map((a) => (
                <li key={a} className="flex items-center gap-2.5 text-sm text-navy-700">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-brand-700" aria-hidden="true">✓</span>
                  {a}
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-semibold mt-10 mb-4">Our location</h2>
            <p className="text-navy-700 leading-relaxed">
              You'll find us at {SITE_CONFIG.address.full}. Visit during a viewing or contact us by
              phone or WhatsApp to discuss the vehicle you're looking for.
            </p>
          </div>

          <aside className="card p-6">
            <h2 className="font-semibold text-navy-950">Contact details</h2>
            <address className="not-italic mt-4 space-y-3 text-sm text-navy-700">
              <p>{SITE_CONFIG.address.full}</p>
              {SITE_CONFIG.phones.map((p) => (
                <p key={p}><a href={`tel:${p}`} className="hover:text-brand-700">{p}</a></p>
              ))}
              <p><a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-brand-700 break-all">{SITE_CONFIG.email}</a></p>
            </address>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link to="/contact" className="btn-primary w-full">Get directions →</Link>
              <Link to="/services" className="btn-secondary w-full">Our services →</Link>
              <Link to="/vehicles" className="btn-secondary w-full">Browse vehicles →</Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
