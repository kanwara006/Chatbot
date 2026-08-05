import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Layers, RefreshCw, Calendar, Tag } from 'lucide-react';
import { DocumentDetail } from '../../types/document';
import { documentService } from '../../services/documentService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { formatDate } from '../../utils/formatters';

export const KnowledgeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await documentService.getDocumentDetail(parseInt(id));
      setDoc(data);
    } catch (err: any) {
      setError('ไม่สามารถค้นพบรายละเอียดเอกสารชิ้นนี้ได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  if (isLoading) return <Loading message="กำลังดึงข้อมูลรายละเอียดเอกสารและ Vector Chunks..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchDetail} />;
  if (!doc) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/knowledge')}
            className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{doc.title}</h2>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
              <span className="uppercase font-mono font-semibold px-2 py-0.5 bg-slate-100 rounded">{doc.document_type}</span>
              <span>•</span>
              <Badge variant={doc.status as any}>{doc.status}</Badge>
              <span>•</span>
              <span>เพิ่มเมื่อ {formatDate(doc.created_at)}</span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchDetail}
          icon={<RefreshCw size={14} />}
        >
          รีเฟรชข้อมูล
        </Button>
      </div>

      {/* Overview Card */}
      <Card title="ข้อมูลสรุปเอกสาร">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">หมวดหมู่</span>
            <span className="font-semibold text-slate-800 text-sm">{doc.category}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">ปีของเอกสาร</span>
            <span className="font-semibold text-slate-800 text-sm">พ.ศ. {doc.published_year || 2567}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">จำนวน Chunks</span>
            <span className="font-semibold text-sky-700 text-sm">{doc.chunk_count} ชิ้น</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">ชื่อไฟล์</span>
            <span className="font-mono text-slate-800 text-xs truncate block">{doc.file_name || '-'}</span>
          </div>
        </div>
        {doc.description && (
          <div className="mt-4 p-3 bg-slate-50 border border-slate-200/60 rounded-xl text-xs text-slate-700">
            <span className="font-semibold block mb-1 text-slate-900">เนื้อหา / คำอธิบาย:</span>
            <p className="whitespace-pre-wrap">{doc.description}</p>
          </div>
        )}
      </Card>

      {/* Chunks List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
            <Layers className="w-4 h-4 text-psu-primary" />
            <span>รายการ Chunks ที่ตัดแบ่งและฝัง Vector ID ใน ChromaDB ({doc.chunks.length} รายการ)</span>
          </h3>
        </div>

        {doc.chunks.length === 0 ? (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
            ยังไม่มี Chunks ที่ประมวลผลสำหรับเอกสารนี้
          </div>
        ) : (
          <div className="space-y-3">
            {doc.chunks.map((chunk) => (
              <div key={chunk.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs text-xs space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-500 border-b border-slate-100 pb-2">
                  <span className="font-semibold text-psu-primary">Chunk #{chunk.chunk_index + 1} (หน้า {chunk.page_number || 1})</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">Vector ID: {chunk.vector_id}</span>
                </div>
                <p className="text-slate-800 leading-relaxed font-sans bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {chunk.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
