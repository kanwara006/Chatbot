import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, HelpCircle, FileText, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { documentService } from '../../services/documentService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';

const CATEGORY_OPTIONS = [
  { value: 'ทั่วไป', label: 'ทั่วไป' },
  { value: 'สมัครกู้ยืม', label: 'สมัครกู้ยืม' },
  { value: 'เอกสารประกอบ', label: 'เอกสารประกอบ' },
  { value: 'การเบิกเงิน', label: 'การเบิกเงิน' },
  { value: 'การชำระหนี้', label: 'การชำระหนี้' },
];

export const KnowledgeAddPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'upload' | 'faq' | 'text'>('upload');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Form 1: File Upload State
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadCategory, setUploadCategory] = useState('ทั่วไป');
  const [uploadYear, setUploadYear] = useState<number>(2567);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Form 2: Manual FAQ State
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqCategory, setFaqCategory] = useState('ทั่วไป');
  const [faqYear, setFaqYear] = useState<number>(2567);

  // Form 3: General Text State
  const [textTitle, setTextTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [textCategory, setTextCategory] = useState('ทั่วไป');
  const [textYear, setTextYear] = useState<number>(2567);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('กรุณาเลือกไฟล์ PDF หรือ TXT ที่ต้องการอัปโหลด');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', uploadTitle || selectedFile.name);
      formData.append('description', uploadDesc);
      formData.append('category', uploadCategory);
      formData.append('published_year', uploadYear.toString());

      await documentService.uploadDocument(formData);
      navigate('/admin/knowledge');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion || !faqAnswer) {
      setError('กรุณากรอกคำถามและคำตอบให้ครบถ้วน');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      await documentService.createFAQ({
        question: faqQuestion,
        answer: faqAnswer,
        category: faqCategory,
        published_year: faqYear
      });
      navigate('/admin/knowledge');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'เกิดข้อผิดพลาดในการบันทึก FAQ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textTitle || !textContent) {
      setError('กรุณากรอกชื่อข้อมูลและเนื้อหาให้ครบถ้วน');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      await documentService.createText({
        title: textTitle,
        content: textContent,
        category: textCategory,
        published_year: textYear
      });
      navigate('/admin/knowledge');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'เกิดข้อผิดพลาดในการบันทึกข้อความ');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/knowledge')}
          className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-800">เพิ่มข้อมูลเข้าสู่ฐานความรู้ (Knowledge Base)</h2>
          <p className="text-xs text-slate-500">เลือกรูปแบบการเพิ่มข้อมูลเข้าสู่ระบบ RAG และ ChromaDB Vector Database</p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-200 space-x-2 bg-slate-100 p-1.5 rounded-xl">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 py-2.5 px-4 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'upload' ? 'bg-white text-psu-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload size={16} />
          <span>รูปแบบที่ 1: อัปโหลดเอกสาร (PDF/TXT)</span>
        </button>
        <button
          onClick={() => setActiveTab('faq')}
          className={`flex-1 py-2.5 px-4 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'faq' ? 'bg-white text-psu-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HelpCircle size={16} />
          <span>รูปแบบที่ 2: เพิ่ม FAQ ด้วยตนเอง</span>
        </button>
        <button
          onClick={() => setActiveTab('text')}
          className={`flex-1 py-2.5 px-4 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === 'text' ? 'bg-white text-psu-primary shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText size={16} />
          <span>รูปแบบที่ 3: เพิ่มข้อความทั่วไป</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      {/* Mode 1: Document Upload */}
      {activeTab === 'upload' && (
        <Card title="อัปโหลดไฟล์เอกสาร (PDF หรือ TXT)">
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <Input
              label="ชื่อเอกสาร"
              placeholder="เช่น คู่มือการสมัครกู้ยืม กยศ. ม.สงขลานครินทร์"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">รายละเอียดเอกสารเพิ่มเติม</label>
              <textarea
                rows={2}
                placeholder="อธิบายรายละเอียดสั้นๆ..."
                value={uploadDesc}
                onChange={(e) => setUploadDesc(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-psu-primary focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="หมวดหมู่"
                options={CATEGORY_OPTIONS}
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
              />
              <Input
                label="ปีของเอกสาร (พ.ศ.)"
                type="number"
                value={uploadYear}
                onChange={(e) => setUploadYear(parseInt(e.target.value) || 2567)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">เลือกไฟล์ PDF หรือ TXT</label>
              <input
                type="file"
                accept=".pdf,.txt"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-slate-50"
              />
              <p className="mt-1 text-[11px] text-slate-400">ขนาดไฟล์ไม่เกิน 10MB (รองรับ PDF, TXT)</p>
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="w-full">
              อัปโหลดและสร้าง Vector Embeddings
            </Button>
          </form>
        </Card>
      )}

      {/* Mode 2: Manual FAQ Entry */}
      {activeTab === 'faq' && (
        <Card title="เพิ่มคำถามและคำตอบ (FAQ)">
          <form onSubmit={handleFaqSubmit} className="space-y-4">
            <Input
              label="คำถาม (Question)"
              placeholder="เช่น ใครสามารถสมัครกู้ กยศ. ได้บ้าง?"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">คำตอบ (Answer)</label>
              <textarea
                rows={4}
                placeholder="ระบุคำตอบอย่างชัดเจน..."
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                required
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-psu-primary focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="หมวดหมู่"
                options={CATEGORY_OPTIONS}
                value={faqCategory}
                onChange={(e) => setFaqCategory(e.target.value)}
              />
              <Input
                label="ปีของข้อมูล (พ.ศ.)"
                type="number"
                value={faqYear}
                onChange={(e) => setFaqYear(parseInt(e.target.value) || 2567)}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="w-full">
              บันทึก FAQ และประมวลผล RAG Chunk
            </Button>
          </form>
        </Card>
      )}

      {/* Mode 3: General Text Entry */}
      {activeTab === 'text' && (
        <Card title="เพิ่มเนื้อหาข้อความทั่วไป (Text)">
          <form onSubmit={handleTextSubmit} className="space-y-4">
            <Input
              label="ชื่อข้อมูล / หัวข้อ"
              placeholder="เช่น ประกาศหลักเกณฑ์การกู้ยืมเงิน กยศ. ปีการศึกษา 2567"
              value={textTitle}
              onChange={(e) => setTextTitle(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">เนื้อหาข้อความ</label>
              <textarea
                rows={6}
                placeholder="พิมพ์หรือวางข้อความเนื้อหาทั้งหมดที่ต้องการให้ AI เรียนรู้..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                required
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-psu-primary focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="หมวดหมู่"
                options={CATEGORY_OPTIONS}
                value={textCategory}
                onChange={(e) => setTextCategory(e.target.value)}
              />
              <Input
                label="ปีของข้อมูล (พ.ศ.)"
                type="number"
                value={textYear}
                onChange={(e) => setTextYear(parseInt(e.target.value) || 2567)}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="w-full">
              บันทึกเนื้อหาและตัด Chunks ลง Vector DB
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
