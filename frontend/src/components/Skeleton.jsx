import React from 'react';

const Skeleton = ({ className }) => {
  return (
    <div className={`bg-slate-200 animate-pulse rounded-xl relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 animate-shimmer"></div>
    </div>
  );
};

export const DashboardSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    {[1, 2, 3, 4].map(i => (
      <Skeleton key={i} className="h-32" />
    ))}
  </div>
);

export const ChartSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
    <Skeleton className="h-[400px]" />
    <Skeleton className="h-[400px]" />
  </div>
);

export const ListSkeleton = () => (
  <div className="space-y-4">
    {[1, 2, 3, 4, 5].map(i => (
      <Skeleton key={i} className="h-20 w-full" />
    ))}
  </div>
);

export default Skeleton;
