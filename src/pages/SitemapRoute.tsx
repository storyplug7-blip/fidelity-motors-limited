import { useEffect } from "react";
import { usePreviewStore } from "../hooks/usePreviewStore";
import { siteUrl } from "../config/site";

// Renders an XML sitemap as a route. For a true static file, generate at build time;
// this route keeps it in sync with demo inventory during preview.
export default function SitemapRoute() {
  const { vehicles } = usePreviewStore();

  useEffect(() => {
    const staticPaths = ["/", "/vehicles", "/about", "/services", "/contact"];
    const vehiclePaths = vehicles.map((v) => `/vehicles/${v.slug}`);
    const urls = [...staticPaths, ...vehiclePaths];

    const lastmod = new Date().toISOString().split("T")[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (p) => `  <url>
    <loc>${siteUrl(p)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${p === "/" ? "1.0" : p.startsWith("/vehicles/") ? "0.8" : "0.7"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    window.location.replace(url);
  }, [vehicles]);

  return null;
}
