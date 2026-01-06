import React, { createContext, useContext, useMemo, useState } from "react";

const ParentContext = createContext(null);

export const ParentProvider = ({ children }) => {
  const [selectedStudentId, setSelectedStudentId] = useState(() => {
    return localStorage.getItem("parentSelectedStudent") || "";
  });

  const setSelected = (value) => {
    const next = value || "";
    setSelectedStudentId(next);
    if (next) {
      localStorage.setItem("parentSelectedStudent", next);
    } else {
      localStorage.removeItem("parentSelectedStudent");
    }
  };

  const value = useMemo(
    () => ({ selectedStudentId, setSelectedStudentId: setSelected }),
    [selectedStudentId]
  );

  return <ParentContext.Provider value={value}>{children}</ParentContext.Provider>;
};

export const useParent = () => useContext(ParentContext);
