import React from "react";

const Card = ({ children, className = "" }) => (
  <div className={`rounded-2xl bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift dark:border dark:border-neutral-800 dark:bg-neutral-900/80 ${className}`}>
    {children}
  </div>
);

export default Card;
