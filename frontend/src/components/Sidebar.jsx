import React from "react";
import { useI18n } from "../context/I18nContext.jsx";

const Sidebar = ({ children }) => {
  const { t } = useI18n();
  return (
    <aside className="w-72 bg-neutral-900 text-white px-5 py-6 dark:bg-neutral-950">
      <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700" />
        <div>
          <div className="font-display text-base font-semibold">EduPlatform</div>
          <div className="text-xs text-neutral-300">{t("common.educationCenter")}</div>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </aside>
  );
};

export default Sidebar;
