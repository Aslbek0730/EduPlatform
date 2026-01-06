import React from "react";
import { ShieldOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../../context/I18nContext.jsx";

const Unauthorized = () => {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-6">
      <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-500/10 text-danger-600">
          <ShieldOff size={22} />
        </div>
        <h1 className="font-display text-2xl font-semibold text-neutral-900">{t("system.accessDenied")}</h1>
        <p className="mt-2 text-sm text-neutral-500">
          {t("system.noPermission")}
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white"
        >
          {t("common.backToLogin")}
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
