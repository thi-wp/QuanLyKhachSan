import React from 'react';

interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div 
      className={`animate-pulse bg-slate-200 dark:bg-surface-container-high rounded-md ${className}`}
    />
  );
}
