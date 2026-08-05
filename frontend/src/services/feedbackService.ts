import { api } from './api';
import { FeedbackCreatePayload, FeedbackItem } from '../types/feedback';

export const feedbackService = {
  async submitFeedback(payload: FeedbackCreatePayload): Promise<FeedbackItem> {
    const res = await api.post('/feedback', payload);
    return res.data;
  },

  async getAdminFeedbacks(rating?: string): Promise<FeedbackItem[]> {
    const params: any = {};
    if (rating && rating !== 'ทั้งหมด') params.rating = rating;
    const res = await api.get('/admin/feedback', { params });
    return res.data;
  }
};
