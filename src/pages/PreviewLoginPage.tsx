import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Seo from "../components/Seo";
import Logo from "../components/Logo";
import { authService } from "../services/authService";
import { usePreviewAuth } from "../hooks/usePreviewAuth";

export default function PreviewLoginPage() {
  const session = usePreviewAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (session) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (loading) return;

    setError(null);
    setLoading(true);

    const result = await authService.login(email, password);

    if (result.ok) {
      navigate("/admin");
    } else {
      setError(result.error ?? "Login failed. Please check your email and password.");
    }

    setLoading(false);
  }

  return (
    <>
      <Seo
        title="Admin Login | Fidelity Motors"
        description="Secure administration login for Fidelity Motors Limited."
        path="/preview-login"
        noindex
      />

      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex justify-center">
              <Logo variant="light" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-white">
              Admin Login
            </h1>

            <p className="mt-2 text-sm text-navy-300">
              Sign in to manage Fidelity Motors inventory.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="login-email">
                  Email
                </label>

                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="Enter your admin email"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="label" htmlFor="login-password">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pr-16"
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-navy-500 hover:text-navy-800 px-2 py-1"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={loading}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-navy-100">
              <p className="text-xs text-navy-500 text-center">
                Authorized Fidelity Motors administrators only.
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-navy-400">
            <a
              href="/"
              className="hover:text-white transition-colors"
            >
              ← Back to public website
            </a>
          </p>
        </div>
      </div>
    </>
  );
}