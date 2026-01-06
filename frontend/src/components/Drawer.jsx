import React from "react";
import Button from "./Button.jsx";
import { useI18n } from "../context/I18nContext.jsx";

const Drawer = ({ open, title, children, onClose }) => {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-neutral-900/40">
      <div className="h-full w-full max-w-md bg-white p-6 shadow-lift">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">{title}</h3>
          <Button variant="ghost" onClick={onClose}>{t("common.close")}</Button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

export default Drawer;
