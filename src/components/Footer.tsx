import { Link } from "react-router-dom";
import { SITE_CONFIG, telLink, whatsappLink } from "../config/site";
import Logo from "./Logo";
import { WhatsAppIcon } from "./Navbar";

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-200 mt-20">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo variant="light" />
            <p className="mt-4 text-sm text-navy-300 leading-relaxed max-w-xs">
              {SITE_CONFIG.name} — a trusted vehicle importer and general commerce
              company serving Uyo, Akwa Ibom and beyond, with {SITE_CONFIG.experienceYears}{" "}
              years of experience.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/vehicles" className="hover:text-white transition-colors">Vehicles for Sale</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.services.map((s) => (
                <li key={s.slug}>
                  <Link to="/services" className="hover:text-white transition-colors">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h2>
            <address className="mt-4 not-italic text-sm space-y-2.5 text-navy-300">
              <p>{SITE_CONFIG.address.street}<br />{SITE_CONFIG.address.city}, {SITE_CONFIG.address.state}<br />{SITE_CONFIG.address.country}</p>
              {SITE_CONFIG.phones.map((p) => (
                <p key={p}>
                  <a href={telLink(p)} className="hover:text-white transition-colors">{p}</a>
                </p>
              ))}
              <p>
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-white transition-colors break-all">
                  {SITE_CONFIG.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={whatsappLink("Hello Fidelity Motors, I'd like to enquire about your vehicles.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#25D366] hover:text-[#1da851] transition-colors font-medium"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy-400">
          <p>&copy; {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</p>
          <p className="flex items-center gap-3">
            <Link to="/vehicles" className="hover:text-white transition-colors">Browse vehicles</Link>
            <span aria-hidden="true" className="text-navy-700">·</span>
            <Link to="/contact" className="hover:text-white transition-colors">Get directions</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
