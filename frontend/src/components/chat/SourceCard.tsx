import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, ExternalLink, Bookmark } from 'lucide-react';
import { SourceItem } from '../../types/chat';
import { formatScorePercent } from '../../utils/formatters';

interface SourceCardProps {
  sources: SourceItem[];
}

export const SourceCard: React.FC<SourceCardProps> = ({ sources }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 border border-slate-200 bg-slate-50/80 rounded-xl overflow-hidden text-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 bg-slate-100/90 hover:bg-slate-200/80 transition flex items-center justify-between font-medium text-slate-700"
      >
        <div className="flex items-center gap-1.5">
          <Bookmark className="w-4 h-4 text-psu-primary" />
          <span>แหล่งอ้างอิงจากฐานความรู้ ({sources.length} รายการ)</span>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>

      {isOpen && (
        <div className="p-3 space-y-2 max-h-72 overflow-y-auto divide-y divide-slate-200/60">
          {sources.map((src, idx) => (
            <div key={idx} className="pt-2 first:pt-0">
              <div className="flex items-center justify-between font-medium text-slate-800 mb-1">
                <div className="flex items-center gap-1.5 truncate">
                  <FileText className="w-3.5 h-3.5 text-psu-blue shrink-0" />
                  <span className="truncate">{src.documentTitle}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
                    หน้า {src.pageNumber || 1}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                    ตรงกัน {formatScorePercent(src.score)}
                  </span>
                </div>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed italic bg-white p-2 rounded border border-slate-100">
                "{src.content}"
              </p>
              {src.category && (
                <div className="mt-1 text-[10px] text-slate-400">
                  หมวดหมู่: {src.category}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
