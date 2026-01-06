import React from "react";

const variants = {
  active: "bg-success-500/10 text-success-600 dark:bg-success-500/20 dark:text-success-500",
  archived: "bg-neutral-200/60 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
  warning: "bg-warning-500/10 text-warning-600 dark:bg-warning-500/20 dark:text-warning-500",
  info: "bg-primary-500/10 text-primary-600 dark:bg-primary-500/20 dark:text-primary-400"
};

const Badge = ({ variant = "info", children }) => (
  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${variants[variant]}`}>
    {children}
  </span>
);

export default Badge;
