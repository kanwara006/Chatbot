import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-2xl flex items-center justify-center mb-4">
        <AlertTriangle size={32} />
      </div>
      <h1 className="text-4xl font-bold text-white mb-2">404 - ไม่พบหน้าที่ต้องการ</h1>
      <p className="text-sm text-slate-400 max-w-md mb-6">
        หน้าที่คุณกำลังเข้าถึงไม่มีอยู่ในระบบหรือถูกย้ายไปที่อื่นแล้ว
      </p>
      <Link to="/chat">
        <Button variant="primary" icon={<Home size={18} />}>
          กลับสู่หน้า Chatbot นักศึกษา
        </Button>
      </Link>
    </div>
  );
};
