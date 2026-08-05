import React, { useEffect, useState } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, Filter, BookOpen, Clock } from 'lucide-react';
import { FeedbackItem } from '../../types/feedback';
import { feedbackService } from '../../services/feedbackService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Select } from '../../components/common/Select';
import { Modal } from '../../components/common/Modal';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatScorePercent } from '../../utils/formatters';

const RATING_FILTERS = [
  { value: 'ทั้งหมด', label: 'ผลการประเมินทั้งหมด' },
  { value: 'like', label: '👍 เฉพาะถูกใจ (Like)' },
  { value: 'dislike', label: '👎 เฉพาะไม่ถูกใจ (Dislike)' },
];

export const FeedbackListPage: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [selectedRating, setSelectedRating] = useState<string>('ทั้งหมด');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSourcesModal, setActiveSourcesModal] = useState<FeedbackItem | null>(null);

  const fetchFeedbacks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await feedbackService.getAdminFeedbacks(selectedRating);
      setFeedbacks(data);
    } catch (err: any) {
      setError('ไม่สามารถดึงข้อมูล Feedback ได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [selectedRating]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">รายงานผลการประเมิน (Feedback Logs)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ตรวจสอบข้อเสนอแนะ การถูกใจ/ไม่ถูกใจ และเหตุผลของคำตอบเพื่อปรับปรุงคุณภาพ RAG
          </p>
        </div>

        <div className="w-full sm:w-64">
          <Select
            options={RATING_FILTERS}
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Loading message="กำลังดึงข้อมูล Feedback..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchFeedbacks} />
      ) : feedbacks.length === 0 ? (
        <EmptyState
          title="ยังไม่มีรายการ Feedback"
          description="เมื่อนักศึกษากดถูกใจหรือไม่ถูกใจคำตอบในหน้า Chatbot ข้อมูลจะแสดงที่นี่"
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">ผลประเมิน</th>
                  <th className="px-4 py-3">คำถามนักศึกษา</th>
                  <th className="px-4 py-3">คำตอบของ AI</th>
                  <th className="px-4 py-3">เหตุผล / ความคิดเห็น</th>
                  <th className="px-4 py-3">วันที่ประเมิน</th>
                  <th className="px-4 py-3 text-right">Sources</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feedbacks.map((fb) => (
                  <tr key={fb.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 whitespace-nowrap">
                      {fb.rating === 'like' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ThumbsUp size={13} />
                          <span>ถูกใจ</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          <ThumbsDown size={13} />
                          <span>ไม่ถูกใจ</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-xs truncate" title={fb.question}>
                      {fb.question || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate" title={fb.answer}>
                      {fb.answer || '-'}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {fb.reason && (
                        <span className="font-semibold text-slate-700 block text-red-700">
                          {fb.reason}
                        </span>
                      )}
                      {fb.comment && (
                        <span className="text-slate-500 italic block truncate max-w-[200px]" title={fb.comment}>
                          "{fb.comment}"
                        </span>
                      )}
                      {!fb.reason && !fb.comment && <span className="text-slate-400">-</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {formatDate(fb.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => setActiveSourcesModal(fb)}
                        className="px-2.5 py-1 text-xs font-medium text-psu-primary hover:bg-sky-50 border border-sky-200 rounded-lg transition"
                      >
                        ดู Source ({fb.sources.length})
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sources Detail Modal */}
      {activeSourcesModal && (
        <Modal
          isOpen={true}
          onClose={() => setActiveSourcesModal(null)}
          title={`Sources อ้างอิงคำตอบ (Feedback #${activeSourcesModal.id})`}
          footer={
            <button
              onClick={() => setActiveSourcesModal(null)}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-xs font-medium"
            >
              ปิดหน้าต่าง
            </button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <p className="font-semibold text-slate-800">Q: {activeSourcesModal.question}</p>
              <p className="text-slate-600">A: {activeSourcesModal.answer}</p>
            </div>

            <h4 className="font-bold text-slate-700">รายการ Chunks อ้างอิงในระบบ:</h4>
            {activeSourcesModal.sources.length === 0 ? (
              <p className="text-slate-400 italic">คำตอบนี้ไม่มี Sources อ้างอิงในฐานความรู้</p>
            ) : (
              <div className="space-y-2">
                {activeSourcesModal.sources.map((s, i) => (
                  <div key={i} className="p-3 border border-slate-200 rounded-xl bg-white space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>• {s.documentTitle} (หน้า {s.pageNumber})</span>
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-mono">
                        {formatScorePercent(s.score)}
                      </span>
                    </div>
                    <p className="text-slate-600 italic bg-slate-50 p-2 rounded">{s.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
