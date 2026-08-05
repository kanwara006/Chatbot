import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Bot, User, Clock, Check } from 'lucide-react';
import { MessageDetail } from '../../types/chat';
import { SourceCard } from './SourceCard';
import { FeedbackModal } from './FeedbackModal';
import { formatDate } from '../../utils/formatters';

interface ChatBubbleProps {
  message: MessageDetail;
  onFeedback: (messageId: number, rating: 'like' | 'dislike', reason?: string, comment?: string) => Promise<void>;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onFeedback }) => {
  const isUser = message.role === 'user';
  const [feedbackRating, setFeedbackRating] = useState<'like' | 'dislike' | null>(
    message.userFeedback ? message.userFeedback.rating : null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLike = async () => {
    setFeedbackRating('like');
    await onFeedback(message.id, 'like');
  };

  const handleDislikeClick = () => {
    setIsModalOpen(true);
  };

  const handleDislikeSubmit = async (reason: string, comment: string) => {
    setFeedbackRating('dislike');
    await onFeedback(message.id, 'dislike', reason, comment);
  };

  return (
    <div className={`flex gap-3 my-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
          isUser
            ? 'bg-psu-primary text-white'
            : 'bg-psu-blue text-sky-200 border border-sky-400/30'
        }`}
      >
        {isUser ? <User size={18} /> : <Bot size={20} />}
      </div>

      {/* Bubble Container */}
      <div className={`max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
            isUser
              ? 'bg-psu-primary text-white rounded-tr-none'
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
          }`}
        >
          <div className="whitespace-pre-wrap font-sans">{message.content}</div>

          {/* Source Citations */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <SourceCard sources={message.sources} />
          )}

          {/* Feedback buttons under AI message */}
          {!isUser && (
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {formatDate(message.created_at)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleLike}
                  className={`p-1.5 rounded-lg flex items-center gap-1 transition ${
                    feedbackRating === 'like'
                      ? 'bg-emerald-100 text-emerald-700 font-semibold'
                      : 'hover:bg-slate-100 text-slate-500'
                  }`}
                  title="ถูกใจคำตอบนี้"
                >
                  <ThumbsUp size={14} />
                  {feedbackRating === 'like' && <span>ถูกใจแล้ว</span>}
                </button>

                <button
                  onClick={handleDislikeClick}
                  className={`p-1.5 rounded-lg flex items-center gap-1 transition ${
                    feedbackRating === 'dislike'
                      ? 'bg-red-100 text-red-700 font-semibold'
                      : 'hover:bg-slate-100 text-slate-500'
                  }`}
                  title="ไม่ถูกใจคำตอบนี้"
                >
                  <ThumbsDown size={14} />
                  {feedbackRating === 'dislike' && <span>ไม่ถูกใจ</span>}
                </button>
              </div>
            </div>
          )}

          {isUser && (
            <div className="mt-1 text-right text-[10px] text-sky-100">
              {formatDate(message.created_at)}
            </div>
          )}
        </div>
      </div>

      {/* Dislike Feedback Modal */}
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleDislikeSubmit}
        messageId={message.id}
      />
    </div>
  );
};
