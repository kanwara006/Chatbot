export interface KnowledgeChunk {
  id: number;
  document_id: number;
  chunk_index: number;
  content: string;
  page_number?: number;
  vector_id: string;
  created_at: string;
}

export interface KnowledgeDocument {
  id: number;
  title: string;
  description?: string;
  document_type: 'pdf' | 'txt' | 'faq' | 'text';
  file_name?: string;
  file_path?: string;
  source_url?: string;
  category: string;
  published_year?: number;
  status: 'pending' | 'processing' | 'ready' | 'failed';
  is_published: boolean;
  created_at: string;
  updated_at: string;
  chunk_count: number;
}

export interface DocumentDetail extends KnowledgeDocument {
  chunks: KnowledgeChunk[];
}
