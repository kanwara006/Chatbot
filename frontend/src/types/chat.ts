export interface SourceItem {
  documentId?: number;
  documentTitle: string;
  pageNumber?: number;
  chunkId?: number;
  content: string;
  score: number;
  category?: string;
}

export interface UserFeedback {
  rating: 'like' | 'dislike';
  reason?: string;
  comment?: string;
}

export interface MessageDetail {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  sources: SourceItem[];
  userFeedback?: UserFeedback | null;
}

export interface ChatResponse {
  answer: string;
  messageId: number;
  sessionId: string;
  sources: SourceItem[];
  created_at: string;
}

export interface ConversationResponse {
  id: number;
  sessionId: string;
  created_at: string;
  messages: MessageDetail[];
}
