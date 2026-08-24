import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import Breadcrumbs from "../components/Breadcrumbs";
import { WhatsAppIcon } from "../components/Navbar";
import { breadcrumbJsonLd } from "../components/JsonLd";
import { SITE_CONFIG, telLink, whatsappLink } from "../config/site";

export default function ServicesPage() {
  const jsonLd = [breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ])];

  return (
    <>
      <Seo
        title="Vehicle Sales, Importation & Spare Parts | Fidelity Motors Uyo"
        description={`Services from ${SITE_CONFIG.name} in Uyo, Akwa Ibom: vehicle sales, vehicle importation, vehicle exportation, spare parts and general commerce.`}
        path="/services"
        jsonLd={jsonLd}
      />

      <div className="bg-navy-950 text-white py-10 lg:py-14">
        <div className="container-page">
          <div className="text-navy-300 mb-4">
            <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Services" }]} />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
            Vehicle Sales, Importation &amp; Automotive Services in Uyo
          </h1>
          <p className="mt-3 text-navy-200 max-w-2xl">
            From our base on Ikot Ekpene Road, {SITE_CONFIG.name} supports buyers and partners across
            Akwa Ibom and Nigeria.
          </p>
        </div>
      </div>

      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {SITE_CONFIG.services.map((s) => (
            <article key={s.slug} className="card p-6 lg:p-7">
              <h2 className="font-display text-lg font-semibold text-navy-950">{s.title}</h2>
              <p className="mt-2 text-sm text-navy-600 leading-relaxed">{s.summary}</p>
              <p className="mt-3 text-sm text-navy-700 leading-relaxed">{s.details}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 card p-6 lg:p-8 bg-navy-50">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div>
              <h2 className="text-xl font-semibold text-navy-950">Looking for a specific vehicle?</h2>
              <p className="mt-2 text-navy-600 text-sm max-w-xl">
                Browse our current inventory in Uyo, or message us with the make, model and budget you have in mind.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 flex-shrink-0">
              <Link to="/vehicles" className="btn-primary">Browse vehicles</Link>
              <a
                href={whatsappLink("Hello Fidelity Motors, I'd like to discuss a vehicle I'm looking for.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <WhatsAppIcon className="h-5 w-5" />
                WhatsApp us
              </a>
              <a href={telLink(SITE_CONFIG.phones[0])} className="btn-secondary">Call {SITE_CONFIG.phones[0]}</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
