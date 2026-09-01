import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import VehicleCard from "../components/VehicleCard";
import { WhatsAppIcon } from "../components/Navbar";
import {
  localBusinessJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "../components/JsonLd";
import {
  SITE_CONFIG,
  telLink,
  whatsappLink,
} from "../config/site";
import { usePreviewStore } from "../hooks/usePreviewStore";
import type { Review } from "../types";

const HERO_IMAGE =
  "https://images.pexels.com/photos/5864164/pexels-photo-5864164.jpeg?auto=compress&cs=tinysrgb&w=1600";

export default function HomePage() {
  const { vehicles, reviews } = usePreviewStore();

  const featured = [...vehicles]
    .filter((vehicle) => vehicle.status !== "sold")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 6);

  const approvedReviews = reviews
    .filter((review) => review.status === "approved")
    .slice(0, 3);

  const jsonLd = [
    localBusinessJsonLd(),
    organizationJsonLd(),
    websiteJsonLd(),
  ];

  return (
    <>
      <Seo
        title="Fidelity Motors Limited | Car Dealer in Uyo, Akwa Ibom"
        description={`${SITE_CONFIG.name} is a trusted vehicle importer and general commerce company on Ikot Ekpene Road, Uyo, Akwa Ibom, with ${SITE_CONFIG.experienceYears} years of experience in vehicle sales, importation, exportation and spare parts.`}
        path="/"
        image={HERO_IMAGE}
        jsonLd={jsonLd}
      />

      <Hero />

      <SearchSection />

      {/* Featured Inventory */}
      <section
        className="py-16 lg:py-24 bg-white"
        aria-labelledby="featured-heading"
      >
        <div className="container-page">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="section-eyebrow">
                Featured Inventory
              </p>

              <h2
                id="featured-heading"
                className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-balance"
              >
                Cars &amp; Vehicles for Sale in Uyo
              </h2>

              <p className="mt-3 text-navy-600 max-w-2xl">
                Explore vehicles available through Fidelity
                Motors Limited in Uyo, Akwa Ibom.
              </p>
            </div>

            <Link
              to="/vehicles"
              className="btn-secondary self-start sm:self-auto"
            >
              View all vehicles →
            </Link>
          </div>

          {featured.length === 0 ? (
            <p className="text-navy-600">
              No vehicles currently available. Please check back
              soon.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ServicesPreview />

      <AboutPreview />

      {approvedReviews.length > 0 && (
        <ReviewsPreview reviews={approvedReviews} />
      )}

      <CtaBand />
    </>
  );
}

/* ============================================================
   HERO
============================================================ */

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <img
        src={HERO_IMAGE}
        alt="Premium vehicle at Fidelity Motors Limited dealership in Uyo"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
        fetchPriority="high"
        width={1600}
        height={900}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/40" />

      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent" />

      <div className="container-page relative py-20 sm:py-28 lg:py-36">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-300 animate-fade-up">
            {SITE_CONFIG.address.street} · Uyo · Akwa Ibom
          </p>

          <h1
            className="mt-4 text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.1] text-balance animate-fade-up"
            style={{ animationDelay: "0.05s" }}
          >
            Find Your Next Vehicle With Confidence.
          </h1>

          <p
            className="mt-5 text-base sm:text-lg text-navy-200 max-w-xl text-pretty animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            {SITE_CONFIG.name} is a trusted vehicle importer
            and general commerce company serving Uyo and beyond,
            with {SITE_CONFIG.experienceYears} years of experience.
          </p>

          <div
            className="mt-8 flex flex-col sm:flex-row gap-3 animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            <Link
              to="/vehicles"
              className="btn-primary px-6 py-3.5 text-base"
            >
              Explore Vehicles
            </Link>

            <a
              href={whatsappLink(
                "Hello Fidelity Motors, I'd like to enquire about your vehicles."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp px-6 py-3.5 text-base"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Chat on WhatsApp
            </a>
          </div>

          <div
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-navy-300 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            <a
              href={telLink(SITE_CONFIG.phones[0])}
              className="hover:text-white transition-colors"
            >
              Call {SITE_CONFIG.phones[0]}
            </a>

            <span
              aria-hidden="true"
              className="text-navy-600"
            >
              ·
            </span>

            <Link
              to="/about"
              className="hover:text-white transition-colors"
            >
              {SITE_CONFIG.experienceYears} years of experience
            </Link>

            <span
              aria-hidden="true"
              className="text-navy-600"
            >
              ·
            </span>

            <Link
              to="/services"
              className="hover:text-white transition-colors"
            >
              Import &amp; spare parts
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SEARCH
============================================================ */

function SearchSection() {
  const { vehicles } = usePreviewStore();

  const makes = Array.from(
    new Set(vehicles.map((vehicle) => vehicle.make))
  ).sort();

  return (
    <section
      className="relative -mt-10 sm:-mt-12 z-10"
      aria-labelledby="search-heading"
    >
      <div className="container-page">
        <div className="card p-5 sm:p-6 lg:p-8">
          <h2
            id="search-heading"
            className="text-lg sm:text-xl font-semibold text-navy-950"
          >
            Find your vehicle
          </h2>

          <p className="text-sm text-navy-500 mt-1">
            Search our Uyo inventory by make, price, year and more.
          </p>

          <form
            className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            action="/vehicles"
            method="get"
            role="search"
          >
            {/* Make */}
            <div>
              <label
                className="label"
                htmlFor="search-make"
              >
                Make
              </label>

              <select
                id="search-make"
                name="make"
                className="input"
                defaultValue=""
              >
                <option value="">Any make</option>

                {makes.map((make) => (
                  <option key={make} value={make}>
                    {make}
                  </option>
                ))}
              </select>
            </div>

            {/* Body type */}
            <div>
              <label
                className="label"
                htmlFor="search-body"
              >
                Body type
              </label>

              <select
                id="search-body"
                name="bodyType"
                className="input"
                defaultValue=""
              >
                <option value="">Any body type</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Crossover">Crossover</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Coupe">Coupe</option>
                <option value="Pickup">Pickup</option>
              </select>
            </div>

            {/* Fuel */}
            <div>
              <label
                className="label"
                htmlFor="search-fuel"
              >
                Fuel
              </label>

              <select
                id="search-fuel"
                name="fuel"
                className="input"
                defaultValue=""
              >
                <option value="">Any fuel</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

            {/* Year */}
            <div>
              <label
                className="label"
                htmlFor="search-year"
              >
                Year
              </label>

              <input
                id="search-year"
                name="year"
                type="number"
                min="1990"
                max={new Date().getFullYear()}
                placeholder="Any year"
                className="input"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                className="btn-primary w-full sm:w-auto px-6 py-3"
              >
                Search Vehicles
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SERVICES
============================================================ */

function ServicesPreview() {
  return (
    <section
      className="py-16 lg:py-24 bg-navy-50"
      aria-labelledby="services-heading"
    >
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            What We Do
          </p>

          <h2
            id="services-heading"
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-balance"
          >
            Vehicle sales, importation &amp; spare parts in Uyo
          </h2>

          <p className="mt-3 text-navy-600">
            From our base on Ikot Ekpene Road, we support buyers
            across Akwa Ibom and Nigeria.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SITE_CONFIG.services.slice(0, 6).map((service) => (
            <Link
              key={service.slug}
              to="/services"
              className="card p-6 hover:shadow-cardHover transition-shadow group"
            >
              <h3 className="font-display text-lg font-semibold text-navy-950">
                {service.title}
              </h3>

              <p className="mt-2 text-sm text-navy-600 leading-relaxed">
                {service.summary}
              </p>

              <span className="mt-4 inline-block text-sm font-medium text-brand-700 group-hover:translate-x-0.5 transition-transform">
                Learn more →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <Link
            to="/services"
            className="btn-secondary"
          >
            View all services →
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   ABOUT
============================================================ */

function AboutPreview() {
  return (
    <section
      className="py-16 lg:py-24 bg-white"
      aria-labelledby="about-heading"
    >
      <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="section-eyebrow">
            About Us
          </p>

          <h2
            id="about-heading"
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-balance"
          >
            {SITE_CONFIG.experienceYears} years of trusted
            vehicle trading in Uyo
          </h2>

          <p className="mt-4 text-navy-700 leading-relaxed">
            {SITE_CONFIG.name} is an automobile business based at{" "}
            {SITE_CONFIG.address.street}, Uyo, Akwa Ibom. We
            specialise in motor vehicle sales, vehicle importation
            and exportation, spare parts and general commerce.
          </p>

          <p className="mt-3 text-navy-700 leading-relaxed">
            Our approach is straightforward: accurate vehicle
            descriptions, clear pricing and reliable
            communication — so buyers in Uyo and across Nigeria
            can make informed decisions.
          </p>

          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {SITE_CONFIG.businessActivities.map((activity) => (
              <li
                key={activity}
                className="flex items-center gap-2.5 text-navy-700"
              >
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-brand-700"
                  aria-hidden="true"
                >
                  ✓
                </span>

                {activity}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <Link
              to="/about"
              className="btn-primary"
            >
              Learn about Fidelity Motors →
            </Link>
          </div>
        </div>

        <div className="relative">
          <img
            src="https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1000"
            alt="Vehicle sales and importation by Fidelity Motors Limited in Uyo, Akwa Ibom"
            loading="lazy"
            className="rounded-xl shadow-card object-cover w-full aspect-[4/3]"
            width={800}
            height={600}
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   REVIEWS
============================================================ */

function ReviewsPreview({
  reviews,
}: {
  reviews: Review[];
}) {
  return (
    <section
      className="py-16 lg:py-24 bg-navy-50"
      aria-labelledby="reviews-heading"
    >
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="section-eyebrow">
            Customer Feedback
          </p>

          <h2
            id="reviews-heading"
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-balance"
          >
            What buyers say
          </h2>

          <p className="mt-3 text-navy-600">
            Hear from customers who have dealt with Fidelity
            Motors Limited.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="card p-6"
            >
              <div
                className="flex gap-0.5 text-amber-500"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                  >
                    {index < review.rating ? "★" : "☆"}
                  </span>
                ))}
              </div>

              <blockquote className="mt-3 text-sm text-navy-700 leading-relaxed">
                “{review.comment}”
              </blockquote>

              <figcaption className="mt-4 text-sm font-semibold text-navy-950">
                {review.authorName}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   CTA
============================================================ */

function CtaBand() {
  return (
    <section
      className="bg-navy-950 text-white py-16 lg:py-20"
      aria-labelledby="cta-heading"
    >
      <div className="container-page">
        <div className="rounded-2xl bg-navy-900 border border-navy-800 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-300">
              Ready to find your vehicle?
            </p>

            <h2
              id="cta-heading"
              className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold text-balance"
            >
              Let Fidelity Motors help you find the right
              vehicle.
            </h2>

            <p className="mt-4 text-navy-300 max-w-2xl leading-relaxed">
              Browse our available vehicles or speak directly
              with our team about your next purchase.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link
                to="/vehicles"
                className="btn-primary px-6 py-3.5"
              >
                Browse Vehicles
              </Link>

              <a
                href={whatsappLink(
                  "Hello Fidelity Motors, I'd like to speak with someone about a vehicle."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp px-6 py-3.5"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}