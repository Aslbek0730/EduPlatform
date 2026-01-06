import React from "react";

const SkeletonLoader = ({ lines = 4 }) => (
  <div className="animate-pulse space-y-3">
    {Array.from({ length: lines }).map((_, index) => (
      <div
        key={index}
        className="h-3 w-full rounded-full bg-neutral-200"
      />
    ))}
  </div>
);

export default SkeletonLoader;
