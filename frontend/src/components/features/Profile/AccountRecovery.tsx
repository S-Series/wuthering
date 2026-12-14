import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useAppStore } from "@/stores/appStore";
import { locale } from "@/locales/locale";

type RecoveryMode = "id" | "password";

type Props = {
  defaultMode?: RecoveryMode;
  defaultEmail?: string;
};

export default function AccountRecovery({
  defaultMode = "password",
  defaultEmail = "",
}: Props) {
  const { resetPasswordAction } = useAuthStore();
  const { lang } = useAppStore();
  const text = locale(lang).profile.recovery;
  const [mode, setMode] = useState<RecoveryMode>(defaultMode);
  const [email, setEmail] = useState(defaultEmail);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const isValidEmail = email.trim().includes("@");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail || status === "loading") return;

    setStatus("loading");
    setMessage("");

    try {
      await resetPasswordAction(email.trim());
      setStatus("success");
      setMessage(text.sent);
    } catch {
      setStatus("error");
      setMessage(text.failed);
    }
  };

  return (
    <div className="profile-recovery-slot">
      <div className="profile-recovery-tabs" role="tablist" aria-label={text.tabs}>
        <button
          type="button"
          className={mode === "id" ? "active" : ""}
          onClick={() => setMode("id")}
        >
          {text.findId}
        </button>
        <button
          type="button"
          className={mode === "password" ? "active" : ""}
          onClick={() => setMode("password")}
        >
          {text.findPassword}
        </button>
      </div>

      {mode === "id" ? (
        <div className="profile-recovery-guide">
          <h3>{text.idTitle}</h3>
          <p>
            {text.idDescription}
          </p>
        </div>
      ) : (
        <form className="profile-recovery-form" onSubmit={onSubmit}>
          <div className="profile-field">
            <label htmlFor="recovery-email">{text.email}</label>
            <input
              id="recovery-email"
              name="email"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setStatus("idle");
                setMessage("");
              }}
              autoComplete="email"
            />
          </div>

          <button
            className="profile-submit"
            type="submit"
            disabled={!isValidEmail || status === "loading"}
          >
            {status === "loading" ? text.submitting : text.submit}
          </button>

          {message ? (
            <p className={`profile-recovery-message ${status}`}>{message}</p>
          ) : null}
        </form>
      )}
    </div>
  );
}
