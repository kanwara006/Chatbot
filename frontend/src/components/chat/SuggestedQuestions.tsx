import React from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { SAMPLE_QUESTIONS } from '../../constants/sampleQuestions';

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({ onSelect }) => {
  return (
    <div className="my-4 p-4 bg-gradient-to-r from-sky-50 to-blue-50/60 border border-sky-100 rounded-2xl">
      <div className="flex items-center gap-2 mb-3 text-psu-blue font-semibold text-sm">
        <Sparkles className="w-4 h-4 text-psu-primary animate-pulse" />
        <span>คำถามแนะนำที่พบบ่อย (กดเลือกได้เลย)</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {SAMPLE_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(q)}
            className="px-3 py-1.5 bg-white hover:bg-psu-primary hover:text-white text-slate-700 text-xs font-medium rounded-xl border border-sky-200/80 shadow-sm transition flex items-center gap-1.5"
          >
            <HelpCircle size={13} className="text-psu-cyan hover:text-white" />
            <span>{q}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
