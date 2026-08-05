import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface AdminLayoutProps {
  title?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ title = 'ผู้ดูแลระบบ กยศ.' }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} title={title} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer className="py-4 px-6 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          ระบบ AI Chatbot กยศ. มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี (RAG System Prototype Demo)
        </footer>
      </div>
    </div>
  );
};
