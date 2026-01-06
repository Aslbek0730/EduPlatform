import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";

const variants = {
  success: "border-success-500/20 bg-success-500/10 text-success-600",
  error: "border-danger-500/20 bg-danger-500/10 text-danger-600"
};

const icons = {
  success: CheckCircle2,
  error: XCircle
};

const Toast = ({ type = "success", message }) => {
  const Icon = icons[type];
  return (
    <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${variants[type]}`}>
      <Icon size={18} />
      <span>{message}</span>
    </div>
  );
};

export default Toast;
