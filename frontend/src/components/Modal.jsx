import React from "react";
import Button from "./Button.jsx";
import { useI18n } from "../context/I18nContext.jsx";

const Modal = ({ open, title, description, onClose, onConfirm }) => {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 className="font-display text-lg font-semibold text-neutral-900">{title}</h3>
        {description && <p className="mt-2 text-sm text-neutral-500">{description}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button onClick={onConfirm}>{t("common.confirm")}</Button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
