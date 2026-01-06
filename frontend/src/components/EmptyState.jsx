import React from "react";
import Button from "./Button.jsx";

const EmptyState = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-6 py-10 text-center dark:border-neutral-800 dark:bg-neutral-900">
    {Icon && <Icon size={32} className="text-neutral-400 dark:text-neutral-500" />}
    <h3 className="text-base font-semibold text-neutral-700 dark:text-neutral-200">{title}</h3>
    {description && <p className="max-w-sm text-sm text-neutral-500 dark:text-neutral-400">{description}</p>}
    {actionLabel && (
      <Button variant="secondary" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
