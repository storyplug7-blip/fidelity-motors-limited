import Seo from "../components/Seo";
import Breadcrumbs from "../components/Breadcrumbs";
import { WhatsAppIcon } from "../components/Navbar";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../components/JsonLd";
import { SITE_CONFIG, telLink, whatsappLink } from "../config/site";

export default function ContactPage() {
  const mapsQuery = encodeURIComponent(
    `${SITE_CONFIG.address.street}, ${SITE_CONFIG.address.city}, ${SITE_CONFIG.address.state}, ${SITE_CONFIG.address.country}`
  );
  const jsonLd = [localBusinessJsonLd(), breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ])];

  return (
    <>
      <Seo
        title="Contact Fidelity Motors Limited | Uyo, Akwa Ibom"
        description={`Contact ${SITE_CONFIG.name} at ${SITE_CONFIG.address.street}, Uyo, Akwa Ibom. Phone ${SITE_CONFIG.phones[0]}, WhatsApp ${SITE_CONFIG.whatsapp}, email ${SITE_CONFIG.email}.`}
        path="/contact"
        jsonLd={jsonLd}
      />

      <div className="bg-navy-950 text-white py-10 lg:py-14">
        <div className="container-page">
          <div className="text-navy-300 mb-4">
            <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Contact" }]} />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance">
            Contact Fidelity Motors Limited in Uyo
          </h1>
          <p className="mt-3 text-navy-200 max-w-2xl">
            Visit us on Ikot Ekpene Road, call, or message us on WhatsApp.
          </p>
        </div>
      </div>

      <div className="container-page py-12 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <h2 className="text-xl font-semibold text-navy-950 mb-5">Business details</h2>
            <dl className="space-y-5 text-sm">
              <div>
                <dt className="text-navy-500 font-medium">Address</dt>
                <dd className="mt-1 text-navy-800">
                  {SITE_CONFIG.address.street}<br />
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}<br />
                  {SITE_CONFIG.address.country}
                </dd>
              </div>
              <div>
                <dt className="text-navy-500 font-medium">Phone</dt>
                <dd className="mt-1 space-y-1">
                  {SITE_CONFIG.phones.map((p) => (
                    <p key={p}><a href={telLink(p)} className="text-navy-800 hover:text-brand-700 font-medium">{p}</a></p>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-navy-500 font-medium">WhatsApp</dt>
                <dd className="mt-1"><a href={whatsappLink("Hello Fidelity Motors, I'd like to enquire about your vehicles.")} target="_blank" rel="noopener noreferrer" className="text-navy-800 hover:text-brand-700 font-medium">{SITE_CONFIG.whatsapp}</a></dd>
              </div>
              <div>
                <dt className="text-navy-500 font-medium">Email</dt>
                <dd className="mt-1"><a href={`mailto:${SITE_CONFIG.email}`} className="text-navy-800 hover:text-brand-700 font-medium break-all">{SITE_CONFIG.email}</a></dd>
              </div>
              <div>
                <dt className="text-navy-500 font-medium">Experience</dt>
                <dd className="mt-1 text-navy-800">{SITE_CONFIG.experienceYears} years serving Uyo and beyond</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col sm:flex-row gap-2.5">
              <a href={telLink(SITE_CONFIG.phones[0])} className="btn-primary">
                Call Us
              </a>
              <a
                href={whatsappLink("Hello Fidelity Motors, I'd like to enquire about your vehicles.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Get Directions
              </a>
            </div>
          </div>

          <div className="card overflow-hidden">
            <iframe
              title="Map of Fidelity Motors Limited, Ikot Ekpene Road, Uyo"
              src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
              className="w-full h-64 sm:h-80 lg:h-full min-h-[320px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </>
  );
}
