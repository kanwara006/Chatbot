import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Layers,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { DashboardStats } from '../../types/admin';
import { documentService } from '../../services/documentService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { formatDate } from '../../utils/formatters';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await documentService.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError('ไม่สามารถโหลดข้อมูลสถิติได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) return <Loading message="กำลังโหลดข้อมูลสรุปสถิติระบบ RAG..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchStats} />;
  if (!stats) return null;

  const cards = [
    {
      title: 'เอกสารทั้งหมด',
      value: stats.total_documents,
      unit: 'ฉบับ',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600 border-blue-200'
    },
    {
      title: 'จำนวน Chunk',
      value: stats.total_chunks,
      unit: 'ข้อความ',
      icon: Layers,
      color: 'bg-sky-50 text-sky-600 border-sky-200'
    },
    {
      title: 'คำถามทั้งหมด',
      value: stats.total_questions,
      unit: 'ครั้ง',
      icon: MessageSquare,
      color: 'bg-purple-50 text-purple-600 border-purple-200'
    },
    {
      title: 'Feedback ทั้งหมด',
      value: stats.total_feedbacks,
      unit: 'ประเมิน',
      icon: ThumbsUp,
      color: 'bg-amber-50 text-amber-600 border-amber-200'
    },
    {
      title: 'ถูกใจ (Like)',
      value: stats.total_likes,
      unit: 'ครั้ง',
      icon: ThumbsUp,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
    },
    {
      title: 'ไม่ถูกใจ (Dislike)',
      value: stats.total_dislikes,
      unit: 'ครั้ง',
      icon: ThumbsDown,
      color: 'bg-red-50 text-red-600 border-red-200'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-psu-navy to-psu-blue text-white p-6 rounded-2xl shadow-md">
        <div>
          <h2 className="text-xl font-bold">แผงควบคุมระบบ RAG กยศ.</h2>
          <p className="text-xs text-sky-200 mt-1">
            สรุปภาพรวมฐานความรู้ เวกเตอร์ ChromaDB และสถิติการใช้งานสำหรับ ม.สงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี
          </p>
        </div>
        <Link
          to="/admin/knowledge/add"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-psu-primary hover:bg-psu-cyan text-white font-medium text-sm rounded-xl transition shadow-md shrink-0"
        >
          <Plus size={18} />
          <span>เพิ่มเอกสารฐานความรู้</span>
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">{card.title}</span>
                <div className={`p-2 rounded-lg border ${card.color}`}>
                  <Icon size={16} />
                </div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-800">{card.value}</span>
                <span className="text-xs text-slate-400 font-normal">{card.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Columns Table Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents Card */}
        <Card
          title="เอกสารที่เพิ่มล่าสุด"
          subtitle="รายการเอกสารฐานความรู้ใน ChromaDB"
          action={
            <Link to="/admin/knowledge" className="text-xs text-psu-primary font-medium hover:underline flex items-center gap-1">
              ดูทั้งหมด <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2 px-3">ชื่อเอกสาร</th>
                  <th className="py-2 px-3">หมวดหมู่</th>
                  <th className="py-2 px-3">Chunks</th>
                  <th className="py-2 px-3">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recent_documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-medium text-slate-800 max-w-[180px] truncate" title={doc.title}>
                      {doc.title}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{doc.category}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-sky-700">{doc.chunk_count}</td>
                    <td className="py-2.5 px-3">
                      <Badge variant={doc.status as any}>{doc.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent User Questions Card */}
        <Card
          title="คำถามล่าสุดของนักศึกษา"
          subtitle="การถามตอบแบบเรียลไทม์พร้อมข้อมูลอ้างอิง"
          action={
            <Link to="/admin/conversations" className="text-xs text-psu-primary font-medium hover:underline flex items-center gap-1">
              ดูทั้งหมด <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="space-y-3">
            {stats.recent_questions.map((q) => (
              <div key={q.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="font-mono text-[10px]">Session: {q.session_id.substring(0, 8)}...</span>
                  <span>{formatDate(q.created_at)}</span>
                </div>
                <p className="font-semibold text-slate-800">Q: {q.question}</p>
                <p className="text-slate-600 line-clamp-2">A: {q.answer}</p>
                <div className="pt-1 flex items-center gap-2 text-[10px] text-sky-700 font-medium">
                  <span className="px-1.5 py-0.5 bg-sky-100 rounded">Sources: {q.sources_count} ชิ้น</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
