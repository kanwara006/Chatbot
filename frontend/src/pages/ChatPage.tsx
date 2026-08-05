import React, { useState, useEffect, useRef } from 'react';
import { Bot, RefreshCw, Sparkles, GraduationCap, ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MessageDetail } from '../types/chat';
import { chatService } from '../services/chatService';
import { feedbackService } from '../services/feedbackService';
import { ChatBubble } from '../components/chat/ChatBubble';
import { MessageInput } from '../components/chat/MessageInput';
import { SuggestedQuestions } from '../components/chat/SuggestedQuestions';
import { Loading } from '../components/common/Loading';
import { ErrorMessage } from '../components/common/ErrorMessage';

export const ChatPage: React.FC = () => {
  const [sessionId, setSessionId] = useState<string>(() => {
    return localStorage.getItem('chat_session_id') || '';
  });
  const [messages, setMessages] = useState<MessageDetail[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (sessionId) {
      loadConversation(sessionId);
    } else {
      initNewSession();
    }
  }, []);

  const initNewSession = async () => {
    try {
      const res = await chatService.startNewConversation();
      setSessionId(res.sessionId);
      localStorage.setItem('chat_session_id', res.sessionId);
      setMessages([
        {
          id: 0,
          role: 'assistant',
          content: 'สวัสดีครับ! ผมคือผู้ช่วย AI ตอบคำถามกองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.) มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี ยินดีให้คำแนะนำครับ สอบถามเกี่ยวกับคุณสมบัติ เอกสาร การสมัคร หรือการชำระหนี้ได้เลยครับ',
          created_at: new Date().toISOString(),
          sources: []
        }
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  const loadConversation = async (sid: string) => {
    try {
      const conv = await chatService.getConversation(sid);
      if (conv.messages && conv.messages.length > 0) {
        setMessages(conv.messages);
      } else {
        setMessages([
          {
            id: 0,
            role: 'assistant',
            content: 'สวัสดีครับ! ผมคือผู้ช่วย AI ตอบคำถามกองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.) มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี ยินดีให้คำแนะนำครับ',
            created_at: new Date().toISOString(),
            sources: []
          }
        ]);
      }
    } catch (e) {
      initNewSession();
    }
  };

  const handleSendMessage = async (text: string) => {
    setError(null);
    const tempUserMsg: MessageDetail = {
      id: Date.now(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
      sources: []
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      const res = await chatService.sendMessage(text, sessionId);
      if (res.sessionId && res.sessionId !== sessionId) {
        setSessionId(res.sessionId);
        localStorage.setItem('chat_session_id', res.sessionId);
      }

      const aiMsg: MessageDetail = {
        id: res.messageId,
        role: 'assistant',
        content: res.answer,
        created_at: res.created_at || new Date().toISOString(),
        sources: res.sources || []
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId: number, rating: 'like' | 'dislike', reason?: string, comment?: string) => {
    try {
      await feedbackService.submitFeedback({
        message_id: messageId,
        rating,
        reason,
        comment
      });
      // Update local state to reflect rating
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, userFeedback: { rating, reason, comment } }
            : m
        )
      );
    } catch (e) {
      console.error('Error submitting feedback:', e);
    }
  };

  const handleResetChat = () => {
    if (window.confirm('คุณต้องการเริ่มบทสนทนาใหม่หรือไม่?')) {
      initNewSession();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans">
      {/* Top Header Bar */}
      <header className="bg-psu-navy text-white px-4 sm:px-6 py-3.5 shadow-md sticky top-0 z-20 border-b border-slate-800">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-psu-primary to-psu-cyan flex items-center justify-center text-white shadow-md">
              <GraduationCap size={24} />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight flex items-center gap-2">
                <span>ระบบ AI Chatbot กยศ.</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-psu-primary/40 border border-sky-400/40 text-sky-200 font-normal">
                  RAG System
                </span>
              </h1>
              <p className="text-xs text-sky-300">มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition"
              title="เริ่มบทสนทนาใหม่"
            >
              <RefreshCw size={14} />
              <span className="hidden sm:inline">เริ่มใหม่</span>
            </button>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-psu-primary hover:bg-psu-blue text-white text-xs font-medium rounded-lg transition shadow-sm"
            >
              <span>ส่วนเจ้าหน้าที่</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Chat Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
        {/* Banner Notice */}
        <div className="mb-3 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2.5 text-amber-800 text-xs shadow-xs">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <b>ข้อมูลตัวอย่างสำหรับการสาธิต:</b> ข้อมูลในระบบใช้สำหรับสาธิตต้นแบบ RAG เท่านั้น มิใช่ประกาศทางกฎหมายอย่างเป็นทางการ
          </span>
        </div>

        {/* Messages List */}
        <div className="flex-1 space-y-2 pb-4">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} onFeedback={handleFeedback} />
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 my-4">
              <div className="w-9 h-9 rounded-full bg-psu-blue text-sky-200 flex items-center justify-center shrink-0">
                <Bot size={20} />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-3 text-sm text-slate-600">
                <div className="w-4 h-4 border-2 border-psu-primary border-t-transparent rounded-full animate-spin"></div>
                <span>AI กำลังค้นหาข้อมูลในฐานความรู้และประมวลผลคำตอบ...</span>
              </div>
            </div>
          )}

          {error && <ErrorMessage message={error} />}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Questions */}
        {messages.length <= 2 && !isLoading && (
          <SuggestedQuestions onSelect={handleSendMessage} />
        )}
      </main>

      {/* Message Input Bar */}
      <MessageInput onSend={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};
