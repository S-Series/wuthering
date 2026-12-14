import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import AccountRecovery from "@/components/features/Profile/AccountRecovery";
import { useAppStore } from "@/stores/appStore";
import { locale } from "@/locales/locale";

type Props = {
  setAction: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function Login({ setAction }: Props) {
  const { loginAction, loginWithGoogleAction } = useAuthStore();
  const { openElevatedOverlay } = useElevatedOverlay();
  const { lang } = useAppStore();
  const text = locale(lang).profile.login;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isValid = email.trim() !== "" && password.trim() !== "" && !isSubmitting;

  const getLoginErrorMessage = (error: unknown) => {
    const code = typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

    if (
      code === "auth/invalid-credential" ||
      code === "auth/user-not-found" ||
      code === "auth/wrong-password"
    ) {
      return text.errors.invalidCredential;
    }

    if (code === "auth/invalid-email") {
      return text.errors.invalidEmail;
    }

    if (code === "auth/too-many-requests") {
      return text.errors.tooManyRequests;
    }

    if (code === "auth/popup-closed-by-user") {
      return text.errors.popupClosed;
    }

    if (code === "auth/popup-blocked") {
      return text.errors.popupBlocked;
    }

    if (code === "auth/cancelled-popup-request") {
      return text.errors.popupInProgress;
    }

    if (code === "auth/account-exists-with-different-credential") {
      return text.errors.differentCredential;
    }

    if (code === "auth/unauthorized-domain") {
      return text.errors.unauthorizedDomain;
    }

    return text.errors.generic;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setMessage("");
    setIsSubmitting(true);

    try {
      await loginAction(email, password);
    } catch (error) {
      setMessage(getLoginErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setMessage("");
    setIsSubmitting(true);

    try {
      await loginWithGoogleAction();
    } catch (error) {
      setMessage(getLoginErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="profile-page profile-login-page">
      <section className="profile-login-shell">
        <div className="profile-login-hero">
          <p className="profile-info-eyebrow">{text.eyebrow}</p>
          <h1 className="profile-info-title">
            {text.titleBeforeBrand}<em>WuWa DEV</em>{text.titleAfterBrand}
          </h1>

          <p className="profile-info-desc">
            {text.description}
          </p>
        </div>

        <section className="profile-panel profile-login-panel">
          <div className="profile-login-heading">
            <h2>{text.heading}</h2>
            <p>{text.subheading}</p>
          </div>

          <form className="profile-card profile-login-card" onSubmit={onSubmit}>
            <div className="profile-card-body">
              <div className="profile-field">
                <label htmlFor="login-email">{text.email}</label>
                <input
                id="login-email"
                name="email"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              </div>

              <div className="profile-field">
                <label htmlFor="login-password">{text.password}</label>
                <div className="profile-password-field">
                  <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={text.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                  <button
                  type="button"
                  className="profile-password-toggle"
                  aria-label={showPassword ? text.hidePassword : text.showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? text.hide : text.show}
                  </button>
                </div>
              </div>

              <div className="profile-find-row">
                <button
                  type="button"
                  onClick={() => openElevatedOverlay(
                    <AccountRecovery defaultMode="id" defaultEmail={email} />,
                    { title: text.findId, width: "min(92vw, 26rem)" }
                  )}
                >
                  {text.findId}
                </button>
                <span />
                <button
                  type="button"
                  onClick={() => openElevatedOverlay(
                    <AccountRecovery defaultMode="password" defaultEmail={email} />,
                    { title: text.findPassword, width: "min(92vw, 26rem)" }
                  )}
                >
                  {text.findPassword}
                </button>
              </div>

              <button
                className="profile-submit"
                type="submit"
                disabled={!isValid}
              >
                {isSubmitting ? text.submitting : text.submit}
              </button>

              {message ? (
                <p className="profile-login-message error">{message}</p>
              ) : null}

              <div className="profile-card-footer">
                <span>{text.divider}</span>
              </div>

              <button
                type="button"
                className="profile-submit google"
                disabled={isSubmitting}
                onClick={handleGoogleLogin}
              >
                {text.googleLogin}
              </button>

              <div className="profile-card-footer profile-signup-link">
                <span>{text.noAccount}</span>
                <button
                  type="button"
                  className="profile-text-button"
                  onClick={() => setAction(true)}
                >
                  {text.signup}
                </button>
              </div>
            </div>
          </form>
        </section>

        <ul className="profile-info-list profile-info-list-bottom">
          <li>{text.benefits.data}</li>
          <li>{text.benefits.history}</li>
          <li>{text.benefits.membership}</li>
        </ul>
      </section>
    </div>
  );
}
