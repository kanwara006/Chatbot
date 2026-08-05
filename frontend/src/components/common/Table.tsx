import React from 'react';

export interface Column<T> {
  header: string;
  accessor?: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  emptyText?: string;
  isLoading?: boolean;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyText = 'ไม่พบข้อมูล',
  isLoading = false,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium animate-pulse">
        กำลังโหลดข้อมูลในตาราง...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm border border-slate-100 rounded-lg">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm bg-white">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
            {columns.map((col, idx) => (
              <th key={idx} className={`px-4 py-3 ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((item) => (
            <tr key={keyExtractor(item)} className="hover:bg-slate-50/80 transition">
              {columns.map((col, idx) => {
                let cellValue: React.ReactNode = null;
                if (typeof col.accessor === 'function') {
                  cellValue = col.accessor(item);
                } else if (col.accessor) {
                  cellValue = item[col.accessor] as unknown as React.ReactNode;
                }
                return (
                  <td key={idx} className={`px-4 py-3 text-slate-700 ${col.className || ''}`}>
                    {cellValue}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
