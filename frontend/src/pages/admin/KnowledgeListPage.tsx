import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  FileText,
  Filter,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { KnowledgeDocument } from '../../types/document';
import { documentService } from '../../services/documentService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

const CATEGORIES = [
  { value: 'ทั้งหมด', label: 'ทุกหมวดหมู่' },
  { value: 'ทั่วไป', label: 'ทั่วไป' },
  { value: 'สมัครกู้ยืม', label: 'สมัครกู้ยืม' },
  { value: 'เอกสารประกอบ', label: 'เอกสารประกอบ' },
  { value: 'การเบิกเงิน', label: 'การเบิกเงิน' },
  { value: 'การชำระหนี้', label: 'การชำระหนี้' },
];

const STATUSES = [
  { value: 'ทั้งหมด', label: 'ทุกสถานะ' },
  { value: 'ready', label: 'พร้อมใช้งาน (ready)' },
  { value: 'processing', label: 'กำลังประมวลผล (processing)' },
  { value: 'pending', label: 'รอดำเนินการ (pending)' },
  { value: 'failed', label: 'ผิดพลาด (failed)' },
];

export const KnowledgeListPage: React.FC = () => {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');
  const [selectedStatus, setSelectedStatus] = useState<string>('ทั้งหมด');

  const [deleteDocId, setDeleteDocId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [reprocessingId, setReprocessingId] = useState<number | null>(null);

  const fetchDocuments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await documentService.getDocuments(
        selectedCategory,
        selectedStatus,
        searchQuery
      );
      setDocuments(data);
    } catch (err: any) {
      setError('ไม่สามารถโหลดรายการเอกสารได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [selectedCategory, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDocuments();
  };

  const handleReprocess = async (id: number) => {
    setReprocessingId(id);
    try {
      await documentService.reprocessDocument(id);
      await fetchDocuments();
    } catch (e) {
      alert('เกิดข้อผิดพลาดในการประมวลผลเอกสารใหม่');
    } finally {
      setReprocessingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDocId) return;
    setIsDeleting(true);
    try {
      await documentService.deleteDocument(deleteDocId);
      setDeleteDocId(null);
      await fetchDocuments();
    } catch (e) {
      alert('เกิดข้อผิดพลาดในการลบเอกสาร');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">จัดการฐานความรู้ (Knowledge Base)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            บริหารจัดการเอกสาร คำถามคำตอบ FAQ และ Text สำหรับสร้าง Embedding ลง ChromaDB
          </p>
        </div>
        <Link to="/admin/knowledge/add">
          <Button variant="primary" icon={<Plus size={18} />}>
            เพิ่มข้อมูลใหม่
          </Button>
        </Link>
      </div>

      {/* Filters & Search Card */}
      <Card>
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <Input
              placeholder="ค้นหาตามชื่อเอกสาร..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select
            options={CATEGORIES}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          />
          <Select
            options={STATUSES}
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          />
        </form>
      </Card>

      {/* Main Table */}
      {isLoading ? (
        <Loading message="กำลังโหลดรายการเอกสาร..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchDocuments} />
      ) : documents.length === 0 ? (
        <EmptyState
          title="ไม่พบเอกสารฐานความรู้"
          description="ไม่พบเอกสารตามเงื่อนไขการค้นหา คุณสามารถกดเพิ่มข้อมูลเพื่อทดสอบ RAG ได้"
          action={
            <Link to="/admin/knowledge/add">
              <Button variant="primary" icon={<Plus size={16} />}>
                เพิ่มเอกสารชิ้นแรก
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">ชื่อเอกสาร</th>
                  <th className="px-4 py-3">ประเภท</th>
                  <th className="px-4 py-3">หมวดหมู่</th>
                  <th className="px-4 py-3 text-center">Chunks</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3">วันที่เพิ่ม</th>
                  <th className="px-4 py-3 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-xs truncate">
                      {doc.title}
                    </td>
                    <td className="px-4 py-3">
                      <span className="uppercase text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {doc.document_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{doc.category}</td>
                    <td className="px-4 py-3 text-center font-mono font-semibold text-psu-primary">
                      {doc.chunk_count}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={doc.status as any}>{doc.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {formatDate(doc.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <Link to={`/admin/knowledge/${doc.id}`}>
                        <Button variant="ghost" size="sm" icon={<Eye size={14} />} title="ดูรายละเอียด Chunks" />
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        isLoading={reprocessingId === doc.id}
                        onClick={() => handleReprocess(doc.id)}
                        icon={<RefreshCw size={14} />}
                        title="ประมวลผล RAG ใหม่"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteDocId(doc.id)}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        icon={<Trash2 size={14} />}
                        title="ลบเอกสาร"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Confirmation Before Delete */}
      <Modal
        isOpen={deleteDocId !== null}
        onClose={() => setDeleteDocId(null)}
        title="ยืนยันการลบเอกสารฐานความรู้"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteDocId(null)} disabled={isDeleting}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} isLoading={isDeleting}>
              ยืนยันการลบ
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 p-2">
          <AlertTriangle className="w-8 h-8 text-amber-500 shrink-0" />
          <div className="text-sm text-slate-700">
            <p className="font-semibold text-slate-900 mb-1">คุณแน่ใจหรือไม่ว่าต้องการลบเอกสารนี้?</p>
            <p className="text-slate-500 text-xs">
              การลบเอกสารจะส่งผลให้ Vector Chunk ทั้งหมดที่เก็บบันทึกอยู่ใน ChromaDB และ SQLite ถูกลบออกจากระบบ RAG ถาวร
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
