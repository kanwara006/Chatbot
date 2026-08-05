import { KnowledgeDocument } from './document';

export interface AdminUser {
  id: number;
  username: string;
  created_at: string;
}

export interface RecentQuestion {
  id: number;
  session_id: string;
  question: string;
  answer: string;
  created_at: string;
  sources_count: number;
}

export interface DashboardStats {
  total_documents: number;
  total_chunks: number;
  total_questions: number;
  total_feedbacks: number;
  total_likes: number;
  total_dislikes: number;
  recent_documents: KnowledgeDocument[];
  recent_questions: RecentQuestion[];
}
