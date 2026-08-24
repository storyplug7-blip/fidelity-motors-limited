import { Link } from "react-router-dom";
import Seo from "../components/Seo";

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page not found | Fidelity Motors"
        description="The page you are looking for could not be found."
        path="/404"
        noindex
      />
      <div className="container-page py-24 text-center">
        <p className="section-eyebrow">404</p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">Page not found</h1>
        <p className="mt-3 text-navy-600 max-w-md mx-auto">
          The page you're looking for may have moved or no longer exists.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary">Back to home</Link>
          <Link to="/vehicles" className="btn-secondary">Browse vehicles</Link>
        </div>
      </div>
    </>
  );
}
