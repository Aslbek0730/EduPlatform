import React, { useEffect, useState } from "react";
import { Chrome, Facebook, GraduationCap, Linkedin, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../api/client.js";
import { useI18n } from "../context/I18nContext.jsx";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const expired = localStorage.getItem("sessionExpired");
    if (expired) {
      setError(t("auth.sessionExpired"));
      localStorage.removeItem("sessionExpired");
    }
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const payload = identifier.includes("@")
      ? { email: identifier, password }
      : { phone: identifier, password };

    api
      .post("/auth/login", payload)
      .then((response) => {
        const { token, user } = response.data;
        login({ token, user });
        localStorage.removeItem("sessionExpired");
        if (user?.role === "teacher") {
          navigate("/teacher/dashboard", { replace: true });
        } else if (user?.role === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else if (user?.role === "parent") {
          navigate("/parent/dashboard", { replace: true });
        } else {
          navigate("/unauthorized", { replace: true });
        }
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.signIn"))))
      .finally(() => setLoading(false));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 via-white to-indigo-50 px-6">
      <div className="absolute left-10 top-10 hidden items-center gap-3 text-neutral-700 lg:flex">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-card">
          <GraduationCap size={20} />
        </div>
        <div>
          <div className="font-display text-xl font-semibold">
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">Edu</span>
            <span className="bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">Platform</span>
          </div>
          <div className="text-xs text-neutral-500">{t("auth.tagline")}</div>
        </div>
      </div>
      <div className="w-full max-w-md rounded-2xl border border-white/60 bg-white/70 p-8 shadow-glow backdrop-blur-xl">
        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-semibold text-neutral-900">{t("auth.welcome")}</h1>
          <p className="mt-1 text-sm text-neutral-500">{t("auth.subtitle")}</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-neutral-600">
            {t("auth.emailOrPhone")}
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-primary-300">
              <Mail size={18} className="text-neutral-400" />
              <input
                type="text"
                placeholder={t("auth.emailPlaceholder")}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                className="w-full bg-transparent text-sm text-neutral-700 outline-none"
                required
              />
            </div>
          </label>
          <label className="block text-sm font-medium text-neutral-600">
            {t("auth.password")}
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-primary-300">
              <Lock size={18} className="text-neutral-400" />
              <input
                type="password"
                placeholder={t("auth.passwordPlaceholder")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-sm text-neutral-700 outline-none"
                required
              />
            </div>
          </label>
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 rounded border-neutral-300 text-primary-600" />
              {t("auth.remember")}
            </label>
            <button
              type="button"
              className="font-medium text-primary-600"
              onClick={() => setError(t("auth.resetNotConfigured"))}
            >
              {t("auth.forgot")}
            </button>
          </div>
          {error && (
            <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-2 text-sm text-danger-600">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-b from-primary-500 to-primary-700 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
            disabled={loading}
          >
            {loading ? t("common.loading") : t("auth.login")}
          </button>
          <div className="text-center text-xs text-neutral-400">{t("auth.continueWith")}</div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 shadow-sm"
              onClick={() => setError(t("auth.socialNotConfigured"))}
            >
              <Facebook size={16} />
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 shadow-sm"
              onClick={() => setError(t("auth.socialNotConfigured"))}
            >
              <Chrome size={16} />
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 shadow-sm"
              onClick={() => setError(t("auth.socialNotConfigured"))}
            >
              <Linkedin size={16} />
            </button>
          </div>
          <div className="text-center text-xs text-neutral-500">
            {t("auth.noAccount")} <span className="font-semibold text-primary-600">{t("auth.signup")}</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
