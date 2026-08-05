import React from 'react';
import { Menu, MessageCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onToggleSidebar: () => void;
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, title }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-slate-800 tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/chat"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-psu-primary bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition"
        >
          <MessageCircle size={15} />
          <span>หน้า Chatbot นักศึกษา</span>
          <ExternalLink size={12} />
        </Link>
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
          <ShieldCheck size={14} />
          <span>RAG Demo Active</span>
        </div>
      </div>
    </header>
  );
};
