import React from "react";

const Table = ({ columns, children }) => (
  <div className="rounded-2xl border border-neutral-200 bg-white px-3 pb-3 pt-2 shadow-card dark:border-neutral-800 dark:bg-neutral-900/80">
    <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
      <thead className="text-xs uppercase tracking-[0.08em] text-neutral-400 dark:text-neutral-500">
        <tr>
          {columns.map((col) => (
            <th key={col} className="px-4 py-2 font-semibold">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export default Table;
