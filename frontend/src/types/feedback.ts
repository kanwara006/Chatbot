import { SourceItem } from './chat';

export interface FeedbackItem {
  id: number;
  message_id: number;
  rating: 'like' | 'dislike';
  reason?: string;
  comment?: string;
  created_at: string;
  question?: string;
  answer?: string;
  sources: SourceItem[];
}

export interface FeedbackCreatePayload {
  message_id: number;
  rating: 'like' | 'dislike';
  reason?: string;
  comment?: string;
}
