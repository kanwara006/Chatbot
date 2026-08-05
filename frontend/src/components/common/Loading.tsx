import React from 'react';

interface LoadingProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Loading: React.FC<LoadingProps> = ({ message = 'กำลังโหลดข้อมูล...', size = 'md' }) => {
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className={`${iconSizes[size]} border-4 border-psu-lightBlue border-t-psu-primary rounded-full animate-spin mb-3`}></div>
      {message && <p className="text-sm text-slate-500 font-medium">{message}</p>}
    </div>
  );
};
