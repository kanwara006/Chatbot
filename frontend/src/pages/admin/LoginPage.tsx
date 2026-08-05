import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, GraduationCap, ArrowRight, ShieldCheck } from 'lucide-react';
import { authService } from '../../services/authService';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await authService.login(username, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        {/* Header */}
        <div className="bg-psu-navy p-6 text-white text-center border-b border-slate-800">
          <div className="w-14 h-14 bg-gradient-to-tr from-psu-primary to-psu-cyan rounded-2xl flex items-center justify-center mx-auto mb-3 text-white shadow-lg">
            <GraduationCap size={32} />
          </div>
          <h2 className="text-xl font-bold">เข้าสู่ระบบผู้ดูแลระบบ</h2>
          <p className="text-xs text-sky-300 mt-1">
            ระบบ AI Chatbot กยศ. ม.สงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี
          </p>
        </div>

        {/* Demo Credentials Alert */}
        <div className="p-6 pb-0">
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 flex items-center justify-between">
            <div>
              <span className="font-semibold block text-sky-950">บัญชีสำหรับสาธิต (Demo Account):</span>
              <span>Username: <code className="font-bold bg-white px-1 py-0.5 rounded border border-sky-200">admin</code></span>
              <span className="ml-2">Password: <code className="font-bold bg-white px-1 py-0.5 rounded border border-sky-200">admin123</code></span>
            </div>
            <ShieldCheck size={20} className="text-sky-600 shrink-0" />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <User size={16} />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-psu-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่าน (Password)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-psu-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-2"
            icon={<ArrowRight size={18} />}
          >
            เข้าสู่ระบบ Dashboard
          </Button>

          <div className="text-center pt-2">
            <a
              href="/chat"
              className="text-xs text-psu-primary hover:underline font-medium"
            >
              &larr; กลับไปยังหน้า Chatbot นักศึกษา
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};
