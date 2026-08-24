import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import ScrollToTopOnRoute from "./components/ScrollToTopOnRoute";
import HomePage from "./pages/HomePage";
import VehiclesPage from "./pages/VehiclesPage";
import VehicleDetailsPage from "./pages/VehicleDetailsPage";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";
import PreviewLoginPage from "./pages/PreviewLoginPage";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminVehicles from "./admin/AdminVehicles";
import AdminVehicleForm from "./admin/AdminVehicleForm";
import AdminReviews from "./admin/AdminReviews";
import AdminSettings from "./admin/AdminSettings";
import SitemapRoute from "./pages/SitemapRoute";

export default function App() {
  return (
    <>
      <ScrollToTopOnRoute />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/vehicles/:slug" element={<VehicleDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* PREVIEW ONLY — REPLACE WITH SUPABASE AFTER EXPORT */}
        <Route path="/preview-login" element={<PreviewLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="vehicles" element={<AdminVehicles />} />
          <Route path="vehicles/new" element={<AdminVehicleForm />} />
          <Route path="vehicles/:id/edit" element={<AdminVehicleForm />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="/sitemap.xml" element={<SitemapRoute />} />
      </Routes>
    </>
  );
}
