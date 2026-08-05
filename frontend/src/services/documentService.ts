import { api } from './api';
import { KnowledgeDocument, DocumentDetail } from '../types/document';
import { DashboardStats, RecentQuestion } from '../types/admin';
import { ConversationResponse } from '../types/chat';

export const documentService = {
  async getDocuments(category?: string, status?: string, query?: string): Promise<KnowledgeDocument[]> {
    const params: any = {};
    if (category) params.category = category;
    if (status) params.doc_status = status;
    if (query) params.query = query;
    const res = await api.get('/documents', { params });
    return res.data;
  },

  async getDocumentDetail(id: number): Promise<DocumentDetail> {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },

  async uploadDocument(formData: FormData): Promise<KnowledgeDocument> {
    const res = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  async createFAQ(data: { question: string; answer: string; category?: string; published_year?: number }): Promise<KnowledgeDocument> {
    const res = await api.post('/documents/faq', data);
    return res.data;
  },

  async createText(data: { title: string; content: string; category?: string; published_year?: number }): Promise<KnowledgeDocument> {
    const res = await api.post('/documents/text', data);
    return res.data;
  },

  async reprocessDocument(id: number): Promise<KnowledgeDocument> {
    const res = await api.post(`/documents/${id}/process`);
    return res.data;
  },

  async deleteDocument(id: number): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  async getAllConversations(): Promise<ConversationResponse[]> {
    const res = await api.get('/admin/conversations');
    return res.data;
  }
};
