import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'ไม่พบข้อมูล',
  description = 'ยังไม่มีข้อมูลที่จะแสดงในขณะนี้',
  action,
  icon
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center p-6 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
        {icon || <Inbox size={24} />}
      </div>
      <h4 className="text-base font-semibold text-slate-700 mb-1">{title}</h4>
      <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
