import { api } from './api';
import { ChatResponse, ConversationResponse } from '../types/chat';

export const chatService = {
  async sendMessage(message: string, sessionId?: string): Promise<ChatResponse> {
    const res = await api.post('/chat', { message, sessionId });
    return res.data;
  },

  async getConversation(sessionId: string): Promise<ConversationResponse> {
    const res = await api.get(`/conversations/${sessionId}`);
    return res.data;
  },

  async startNewConversation(): Promise<{ sessionId: string }> {
    const res = await api.post('/conversations/new');
    return res.data;
  }
};
