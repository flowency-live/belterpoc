import { useRef, useState, useCallback } from "react";
import { useDismiss } from "./useDismiss";
import { IconGoogle, IconLinkedIn } from "./icons";

export type SignInProvider = "google" | "linkedin" | "email";

export interface SignUpModalProps {
  open: boolean;
  onClose: () => void;
  redirectURL?: string;
  providers?: SignInProvider[];
  title?: string;
}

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

const providerMeta: Record<
  Exclude<SignInProvider, "email">,
  { label: string; Icon: React.FC<{ size?: number }> }
> = {
  google: { label: "Continue with Google", Icon: IconGoogle },
  linkedin: { label: "Continue with LinkedIn", Icon: IconLinkedIn },
};

export function SignUpModal({
  open,
  onClose,
  redirectURL,
  providers = ["google", "linkedin", "email"],
  title = "Welcome!",
}: SignUpModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [success, setSuccess] = useState(false);
  useDismiss(panelRef, open, onClose);

  const target = redirectURL ?? (typeof window !== "undefined" ? window.location.pathname : "/");

  const startOAuth = (provider: Exclude<SignInProvider, "email">) => {
    const url = `/api/auth/login?provider=${provider}&redirectURL=${encodeURIComponent(target)}`;
    window.location.assign(url);
  };

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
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
  };

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return;

    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...formData, redirectURL: target }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; devLink?: string };
      if (!res.ok || !data.ok) {
        setErrors({ email: "Registration failed. Please try again." });
        return;
      }
      setSuccess(true);
      // Auto redirect after success
      if (data.devLink) {
        window.location.href = data.devLink;
      }
    } catch {
      setErrors({ email: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }, [formData, target]);

  if (!open) return null;

  const oauthProviders = providers.filter(
    (p): p is Exclude<SignInProvider, "email"> => p !== "email"
  );

  return (
    <div className="iw-overlay" role="presentation">
      <div className="iw-modal iw-modal--large" ref={panelRef} role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="iw-modal__close" aria-label="Close" onClick={onClose}>
          &times;
        </button>

        {success ? (
          <div className="iw-sent">
            <h2 className="iw-modal__title">Welcome aboard!</h2>
            <p>Your account has been created successfully. Redirecting...</p>
          </div>
        ) : (
          <>
            <h2 className="iw-modal__title">{title}</h2>
            <p className="iw-modal__subtitle">
              Sign up to save, download, and print unlimited articles (*Required fields)
            </p>

            <div className="iw-form">
              {/* Email */}
              <div className="iw-field">
                <label className="iw-field__label" htmlFor="iw-email">
                  Email* <span className="iw-field__hint">Work email preferred</span>
                </label>
                <input
                  id="iw-email"
                  className={`iw-field__input ${errors.email ? "iw-field__input--error" : ""}`}
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
                {errors.email && <p className="iw-field__error">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="iw-field">
                <label className="iw-field__label" htmlFor="iw-password">
                  Password*
                </label>
                <div className="iw-field__password-wrapper">
                  <input
                    id="iw-password"
                    className={`iw-field__input ${errors.password ? "iw-field__input--error" : ""}`}
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="iw-field__password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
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
                {errors.password && <p className="iw-field__error">{errors.password}</p>}
              </div>

              {/* Name Row */}
              <div className="iw-field-row">
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-firstname">
                    First name*
                  </label>
                  <input
                    id="iw-firstname"
                    className={`iw-field__input ${errors.firstName ? "iw-field__input--error" : ""}`}
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    autoComplete="given-name"
                  />
                  {errors.firstName && <p className="iw-field__error">{errors.firstName}</p>}
                </div>
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-lastname">
                    Last name*
                  </label>
                  <input
                    id="iw-lastname"
                    className={`iw-field__input ${errors.lastName ? "iw-field__input--error" : ""}`}
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    autoComplete="family-name"
                  />
                  {errors.lastName && <p className="iw-field__error">{errors.lastName}</p>}
                </div>
              </div>

              {/* Job Title & Organization Row */}
              <div className="iw-field-row">
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-jobtitle">
                    Job title*
                  </label>
                  <select
                    id="iw-jobtitle"
                    className={`iw-field__select ${errors.jobTitle ? "iw-field__input--error" : ""}`}
                    value={formData.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                  >
                    {jobTitles.map((title) => (
                      <option key={title} value={title}>
                        {title}
                      </option>
                    ))}
                  </select>
                  {errors.jobTitle && <p className="iw-field__error">{errors.jobTitle}</p>}
                </div>
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-organization">
                    Organization*
                  </label>
                  <input
                    id="iw-organization"
                    className={`iw-field__input ${errors.organization ? "iw-field__input--error" : ""}`}
                    type="text"
                    value={formData.organization}
                    onChange={(e) => updateField("organization", e.target.value)}
                    autoComplete="organization"
                  />
                  {errors.organization && <p className="iw-field__error">{errors.organization}</p>}
                </div>
              </div>

              {/* Function & Country Row */}
              <div className="iw-field-row">
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-function">
                    Function*
                  </label>
                  <select
                    id="iw-function"
                    className={`iw-field__select ${errors.function ? "iw-field__input--error" : ""}`}
                    value={formData.function}
                    onChange={(e) => updateField("function", e.target.value)}
                  >
                    {functions.map((fn) => (
                      <option key={fn} value={fn}>
                        {fn}
                      </option>
                    ))}
                  </select>
                  {errors.function && <p className="iw-field__error">{errors.function}</p>}
                </div>
                <div className="iw-field">
                  <label className="iw-field__label" htmlFor="iw-country">
                    Country*
                  </label>
                  <select
                    id="iw-country"
                    className="iw-field__select"
                    value={formData.country}
                    onChange={(e) => updateField("country", e.target.value)}
                  >
                    {countries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Marketing Consent */}
              <div className="iw-field iw-field--checkbox">
                <label className="iw-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.marketingConsent}
                    onChange={(e) => updateField("marketingConsent", e.target.checked)}
                  />
                  <span className="iw-checkbox__box" />
                  <span className="iw-checkbox__text">
                    Receive occasional informational emails about Belter, including account notifications,
                    updates about our services, and invitations to participate in special events or surveys.
                    You can unsubscribe at any time. To learn more, read our{" "}
                    <a href="/privacy" className="iw-link">privacy policy</a>.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                className="iw-cta"
                onClick={handleSubmit}
                disabled={busy}
              >
                {busy ? "Creating account..." : "Sign up"}
              </button>
            </div>

            {oauthProviders.length > 0 && (
              <>
                <div className="iw-divider">
                  <span>Or continue with</span>
                </div>

                <div className="iw-providers iw-providers--horizontal">
                  {oauthProviders.map((p) => {
                    const { label, Icon } = providerMeta[p];
                    return (
                      <button
                        key={p}
                        type="button"
                        className="iw-provider"
                        onClick={() => startOAuth(p)}
                      >
                        <Icon size={18} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
