import React from "react";
import { useI18n } from "../context/I18nContext.jsx";

const ParentChildSelector = ({ students, selectedId, onSelect }) => {
  const { t } = useI18n();
  if (!students || students.length <= 1) {
    return null;
  }

  return (
    <select
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600"
      value={selectedId || ""}
      onChange={(event) => onSelect(event.target.value)}
    >
      <option value="">{t("parent.selectChild")}</option>
      {students.map((student) => (
        <option key={student._id} value={student._id}>
          {student.firstName} {student.lastName}
        </option>
      ))}
    </select>
  );
};

export default ParentChildSelector;
