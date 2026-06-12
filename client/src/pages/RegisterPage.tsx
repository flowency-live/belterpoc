import { useState, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { IconGoogle, IconLinkedIn, IconApple } from "@/components/insight-widget/icons";

interface FormData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  organization: string;
  function: string;
  country: string;
  marketingConsent: boolean;
}

const initialFormData: FormData = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  jobTitle: "",
  organization: "",
  function: "",
  country: "United Kingdom",
  marketingConsent: false,
};

const jobTitles = [
  "Select your job title",
  "C-Suite Executive",
  "VP / Director",
  "Senior Manager",
  "Manager",
  "Individual Contributor",
  "Consultant",
  "Student",
  "Other",
];

const functions = [
  "Select your function",
  "Strategy",
  "Operations",
  "Marketing",
  "Sales",
  "Finance",
  "Human Resources",
  "Technology / IT",
  "Research & Development",
  "Legal",
  "Other",
];

const countries = [
  "United Kingdom",
  "United States",
  "Germany",
  "France",
  "Netherlands",
  "Australia",
  "Canada",
  "India",
  "Singapore",
  "Other",
];

// Store source context before redirecting to register
export function setRegistrationSource(source: {
  url: string;
  articleSlug?: string;
  articleTitle?: string;
  action: "download" | "save" | "subscribe";
}) {
  sessionStorage.setItem("belter_registration_source", JSON.stringify({
    ...source,
    timestamp: new Date().toISOString(),
  }));
}

// Get stored source context
function getRegistrationSource() {
  const stored = sessionStorage.getItem("belter_registration_source");
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// Clear source after successful registration
function clearRegistrationSource() {
  sessionStorage.removeItem("belter_registration_source");
}

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const source = getRegistrationSource();

  const startOAuth = (provider: "google" | "linkedin" | "apple") => {
    const redirectURL = source?.url || "/";
    const url = `/api/auth/login?provider=${provider}&redirectURL=${encodeURIComponent(redirectURL)}`;
    window.location.assign(url);
  };

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.email || !formData.email.includes("@")) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.password || formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }
    if (!formData.jobTitle || formData.jobTitle === "Select your job title") {
      newErrors.jobTitle = "Please select your job title";
    }
    if (!formData.organization.trim()) {
      newErrors.organization = "Organization is required";
    }
    if (!formData.function || formData.function === "Select your function") {
      newErrors.function = "Please select your function";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return;

    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          // Include source context for HubSpot/analytics
          source: source ? {
            url: source.url,
            articleSlug: source.articleSlug,
            articleTitle: source.articleTitle,
            action: source.action,
            timestamp: source.timestamp,
          } : null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };

      if (!res.ok || !data.ok) {
        setErrors({ email: "Registration failed. Please try again." });
        return;
      }

      // Clear source and redirect back
      clearRegistrationSource();
      navigate(source?.url || "/");
    } catch {
      setErrors({ email: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }, [formData, source, navigate, validateForm]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Link to="/">
            <img
              src="/belter-logo.svg"
              alt="Belter"
              className="h-10 w-auto hover:opacity-80 transition-opacity"
            />
          </Link>
        </div>
      </header>

      <main className="py-12">
        <div className="max-w-lg mx-auto px-6">
          {/* Source context indicator */}
          {source && (
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <p className="text-sm text-primary-700">
                {source.action === "download" && "Sign up to download: "}
                {source.action === "save" && "Sign up to save: "}
                <strong>{source.articleTitle || "this article"}</strong>
              </p>
            </div>
          )}

          {/* Form Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome!</h1>
            <p className="text-slate-600 mb-6">
              Sign up to save, download, and print unlimited articles
              <span className="text-slate-400 text-sm ml-1">(*Required fields)</span>
            </p>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              {/* Email */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
                  Email* <span className="font-normal text-slate-400 text-xs">Work email preferred</span>
                </label>
                <input
                  id="email"
                  type="email"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition ${
                    errors.email ? "border-red-500" : "border-slate-300"
                  }`}
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="password">
                  Password*
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition ${
                      errors.password ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Name Row */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="firstName">
                    First name*
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition ${
                      errors.firstName ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    autoComplete="given-name"
                  />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="lastName">
                    Last name*
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition ${
                      errors.lastName ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    autoComplete="family-name"
                  />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>

              {/* Job Title & Organization */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="jobTitle">
                    Job title*
                  </label>
                  <select
                    id="jobTitle"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition appearance-none bg-white bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center] ${
                      errors.jobTitle ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                  >
                    {jobTitles.map((title) => (
                      <option key={title} value={title}>{title}</option>
                    ))}
                  </select>
                  {errors.jobTitle && <p className="text-red-500 text-xs mt-1">{errors.jobTitle}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="organization">
                    Organization*
                  </label>
                  <input
                    id="organization"
                    type="text"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition ${
                      errors.organization ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.organization}
                    onChange={(e) => updateField("organization", e.target.value)}
                    autoComplete="organization"
                  />
                  {errors.organization && <p className="text-red-500 text-xs mt-1">{errors.organization}</p>}
                </div>
              </div>

              {/* Function & Country */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="function">
                    Function*
                  </label>
                  <select
                    id="function"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition appearance-none bg-white bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center] ${
                      errors.function ? "border-red-500" : "border-slate-300"
                    }`}
                    value={formData.function}
                    onChange={(e) => updateField("function", e.target.value)}
                  >
                    {functions.map((fn) => (
                      <option key={fn} value={fn}>{fn}</option>
                    ))}
                  </select>
                  {errors.function && <p className="text-red-500 text-xs mt-1">{errors.function}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="country">
                    Country*
                  </label>
                  <select
                    id="country"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition appearance-none bg-white bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center]"
                    value={formData.country}
                    onChange={(e) => updateField("country", e.target.value)}
                  >
                    {countries.map((country) => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Marketing Consent */}
              <div className="mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    checked={formData.marketingConsent}
                    onChange={(e) => updateField("marketingConsent", e.target.checked)}
                  />
                  <span className="text-xs text-slate-500 leading-relaxed">
                    Receive occasional informational emails about Belter, including account notifications,
                    updates about our services, and invitations to participate in special events or surveys.
                    You can unsubscribe at any time. To learn more, read our{" "}
                    <a href="/privacy" className="text-primary-600 hover:underline">privacy policy</a>.
                  </span>
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-6 bg-highlight-500 hover:bg-highlight-600 text-white font-semibold rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {busy ? "Creating account..." : "Sign up"}
              </button>
            </form>

            {/* OAuth Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-sm text-slate-400">Or continue with</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* OAuth Buttons */}
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => startOAuth("google")}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
              >
                <IconGoogle size={18} />
                <span className="text-sm font-medium text-slate-700">Google</span>
              </button>
              <button
                type="button"
                onClick={() => startOAuth("linkedin")}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
              >
                <IconLinkedIn size={18} />
                <span className="text-sm font-medium text-slate-700">LinkedIn</span>
              </button>
              <button
                type="button"
                onClick={() => startOAuth("apple")}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
              >
                <IconApple size={18} />
                <span className="text-sm font-medium text-slate-700">Apple</span>
              </button>
            </div>

            {/* Login Link */}
            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{" "}
              <a href="/login" className="text-primary-600 hover:underline font-medium">Sign in</a>
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm">
            © {new Date().getFullYear()} Belter POC
          </p>
        </div>
      </footer>
    </div>
  );
}
