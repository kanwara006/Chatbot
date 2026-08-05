import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ChatPage } from './pages/ChatPage';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { DashboardPage } from './pages/admin/DashboardPage';
import { KnowledgeListPage } from './pages/admin/KnowledgeListPage';
import { KnowledgeAddPage } from './pages/admin/KnowledgeAddPage';
import { KnowledgeDetailPage } from './pages/admin/KnowledgeDetailPage';
import { ConversationListPage } from './pages/admin/ConversationListPage';
import { FeedbackListPage } from './pages/admin/FeedbackListPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Student Chatbot Main Route */}
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={<ChatPage />} />

        {/* Admin Login */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Admin Protected Routes Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="knowledge" element={<KnowledgeListPage />} />
          <Route path="knowledge/add" element={<KnowledgeAddPage />} />
          <Route path="knowledge/:id" element={<KnowledgeDetailPage />} />
          <Route path="conversations" element={<ConversationListPage />} />
          <Route path="feedback" element={<FeedbackListPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default App;
