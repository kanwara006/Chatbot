import React, { useEffect, useState } from 'react';
import { MessageSquare, Clock, User, Bot, FileText, ChevronRight } from 'lucide-react';
import { ConversationResponse } from '../../types/chat';
import { documentService } from '../../services/documentService';
import { Card } from '../../components/common/Card';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const ConversationListPage: React.FC = () => {
  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [selectedConv, setSelectedConv] = useState<ConversationResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await documentService.getAllConversations();
      setConversations(data);
      if (data.length > 0) {
        setSelectedConv(data[0]);
      }
    } catch (err: any) {
      setError('ไม่สามารถดึงประวัติการสนทนาได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  if (isLoading) return <Loading message="กำลังโหลดประวัติการสนทนา..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchConversations} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">ประวัติคำถามและการสนทนา (Conversations Log)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          บันทึกคำถามทั้งหมดของนักศึกษาและการตอบกลับพร้อมแหล่งอ้างอิง RAG
        </p>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          title="ยังไม่มีประวัติการสนทนา"
          description="เมื่อนักศึกษาลองถามคำถามในหน้า Chatbot ข้อมูลประวัติจะแสดงที่นี่"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions List */}
          <div className="space-y-3 lg:col-span-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              เซสชันการถามตอบ ({conversations.length} Sessions)
            </h3>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {conversations.map((conv) => {
                const firstUserMsg = conv.messages.find((m) => m.role === 'user');
                const isSelected = selectedConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConv(conv)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-psu-navy text-white border-psu-navy shadow-md'
                        : 'bg-white border-slate-200 hover:border-psu-primary text-slate-700'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${isSelected ? 'bg-slate-800 text-sky-300' : 'bg-slate-100 text-slate-500'}`}>
                          #{conv.sessionId.substring(0, 8)}
                        </span>
                        <span className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                          {formatDate(conv.created_at)}
                        </span>
                      </div>
                      <p className={`text-xs font-medium truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                        {firstUserMsg ? firstUserMsg.content : 'เริ่มการสนทนาใหม่'}
                      </p>
                      <p className={`text-[10px] ${isSelected ? 'text-sky-200' : 'text-slate-400'}`}>
                        ข้อความทั้งหมด {conv.messages.length} รายการ
                      </p>
                    </div>
                    <ChevronRight size={16} className={isSelected ? 'text-sky-300' : 'text-slate-400'} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation Detail Inspector */}
          <div className="lg:col-span-2">
            {selectedConv ? (
              <Card
                title={`รายละเอียดบทสนทนา Session #${selectedConv.sessionId}`}
                subtitle={`สร้างเมื่อ ${formatDate(selectedConv.created_at)}`}
              >
                <div className="space-y-4 max-h-[65vh] overflow-y-auto p-2">
                  {selectedConv.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-4 rounded-xl text-xs space-y-2 border ${
                        msg.role === 'user'
                          ? 'bg-sky-50/70 border-sky-200 text-sky-950 ml-6'
                          : 'bg-white border-slate-200 text-slate-800 mr-6 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold border-b border-slate-200/60 pb-1.5">
                        <div className="flex items-center gap-1.5">
                          {msg.role === 'user' ? (
                            <>
                              <User size={14} className="text-psu-primary" />
                              <span>นักศึกษา (User)</span>
                            </>
                          ) : (
                            <>
                              <Bot size={14} className="text-psu-blue" />
                              <span>ผู้ช่วย AI กยศ. (RAG Assistant)</span>
                            </>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {formatDate(msg.created_at)}
                        </span>
                      </div>

                      <p className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{msg.content}</p>

                      {/* Display sources attached to AI message */}
                      {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-100 bg-slate-50 p-2.5 rounded-lg">
                          <span className="font-semibold text-slate-700 block mb-1 text-[11px]">
                            เอกสารอ้างอิงที่ค้นพบใน RAG ({msg.sources.length} รายการ):
                          </span>
                          <div className="space-y-1">
                            {msg.sources.map((s, idx) => (
                              <div key={idx} className="flex items-center justify-between text-[10px] text-slate-600">
                                <span className="truncate max-w-[280px]">• {s.documentTitle} (หน้า {s.pageNumber})</span>
                                <span className="font-mono text-emerald-700 font-bold">Similarity: {Math.round(s.score * 100)}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Display feedback rating if submitted */}
                      {msg.userFeedback && (
                        <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                          <span>Feedback: {msg.userFeedback.rating === 'like' ? '👍 ถูกใจ' : '👎 ไม่ถูกใจ'}</span>
                          {msg.userFeedback.reason && <span>({msg.userFeedback.reason})</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <EmptyState title="กรุณาเลือกเซสชันบทสนทนาที่ต้องการดู" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
