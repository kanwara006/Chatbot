import React, { useState, KeyboardEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-3 sm:p-4 bg-white border-t border-slate-200/80 shadow-lg">
      <div className="flex items-center gap-2 max-w-4xl mx-auto">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="พิมพ์คำถามเกี่ยวกับ กยศ. ม.สงขลานครินทร์..."
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-psu-primary focus:bg-white text-sm text-slate-800 placeholder-slate-400 transition"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="px-5 py-3 bg-psu-primary hover:bg-psu-blue text-white rounded-xl font-medium shadow-md focus:outline-none focus:ring-2 focus:ring-psu-cyan transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
