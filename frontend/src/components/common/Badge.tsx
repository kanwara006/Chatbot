import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'ready' | 'processing' | 'pending' | 'failed' | 'blue' | 'gray';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', size = 'sm' }) => {
  const styles = {
    ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    processing: 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse',
    pending: 'bg-slate-100 text-slate-700 border-slate-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
    blue: 'bg-sky-50 text-sky-700 border-sky-200',
    gray: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span className={`inline-flex items-center font-medium border rounded-full ${styles[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
};
