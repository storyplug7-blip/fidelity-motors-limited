// Central, production-ready site configuration.
// When a production domain is known, update PRODUCTION_URL here only.
export const SITE_CONFIG = {
  name: "Fidelity Motors Limited",
  shortName: "Fidelity Motors",
  // PRODUCTION URL — update after deployment. Leave empty to use current origin.
  productionUrl: "",
  tagline: "Trusted vehicle importer serving Uyo and beyond",
  experienceYears: 15,
  address: {
    street: "190 Ikot Ekpene Road",
    city: "Uyo",
    state: "Akwa Ibom",
    country: "Nigeria",
    full: "190 Ikot Ekpene Road, Uyo, Akwa Ibom, Nigeria",
  },
  phones: ["07035097171", "09028663287"],
  whatsapp: "07035097171",
  email: "fidelitymotorsltd2010@gmail.com",
  businessActivities: [
    "Motor vehicle sales",
    "Vehicle importation",
    "Vehicle exportation",
    "Spare parts",
    "General commerce",
  ],
  services: [
    {
      slug: "vehicle-sales",
      title: "Vehicle Sales",
      summary:
        "Browse and purchase quality vehicles from our inventory in Uyo, with clear pricing and honest descriptions.",
      details:
        "Our Uyo showroom presents a curated selection of vehicles across saloons, SUVs and crossovers. Every listing includes accurate mileage, transmission, fuel and body-type details so you can compare with confidence before arranging a viewing on Ikot Ekpene Road.",
    },
    {
      slug: "vehicle-importation",
      title: "Vehicle Importation",
      summary:
        "We source and import vehicles to order, helping buyers in Uyo and across Nigeria access wider market options.",
      details:
        "With 15 years of experience, we handle the sourcing, documentation and delivery of imported vehicles. We can guide you through the process of bringing in a specific make and model that meets your needs and budget.",
    },
    {
      slug: "vehicle-exportation",
      title: "Vehicle Exportation",
      summary:
        "We support the export of vehicles from Nigeria, handling the logistics and paperwork required for cross-border trade.",
      details:
        "Our exportation service is built for buyers and partners who need vehicles moved out of Nigeria efficiently. We coordinate documentation and logistics to keep the process straightforward.",
    },
    {
      slug: "spare-parts",
      title: "Spare Parts",
      summary:
        "We supply quality spare parts for a range of makes and models, available through our Uyo operation.",
      details:
        "From routine service components to specific replacement parts, we help keep your vehicle on the road. Contact us with your vehicle details and the part you need, and we will do our best to source it.",
    },
    {
      slug: "general-commerce",
      title: "General Commerce",
      summary:
        "Beyond vehicles, we support a range of general commerce activities for our customers and partners.",
      details:
        "Our general commerce operation complements our automotive business, allowing us to serve a wider range of customer needs from our base on Ikot Ekpene Road, Uyo.",
    },
  ],
};

export function siteUrl(path = ""): string {
  const base =
    SITE_CONFIG.productionUrl ||
    (typeof window !== "undefined" ? window.location.origin : "");
  if (!path) return base;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}

export function whatsappLink(message?: string): string {
  const number = SITE_CONFIG.whatsapp.replace(/\D/g, "");
  // Convert leading 0 to Nigerian international dialing code 234
  const international = number.replace(/^0/, "234");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${international}${text}`;
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/\s+/g, "")}`;
}
