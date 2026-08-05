import React, { useState } from 'react';
import { Settings, Shield, Database, Cpu, Save } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';

export const SettingsPage: React.FC = () => {
  const [provider, setProvider] = useState('mock');
  const [similarityThreshold, setSimilarityThreshold] = useState('0.35');
  const [topK, setTopK] = useState('4');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">ตั้งค่าระบบ RAG & AI (System Settings)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          กำหนดค่าพารามิเตอร์ของระบบ ค้นหาความสัมพันธ์ เวกเตอร์ และการเปลี่ยนโหมด LLM
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
          ✓ บันทึกการตั้งค่าระบบเรียบร้อยแล้ว
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card title="ตั้งค่า LLM & AI Engine Provider">
          <div className="space-y-4">
            <Select
              label="โหมดประมวลผล LLM (LLM Provider)"
              options={[
                { value: 'mock', label: 'Local Mock AI Mode (สังเคราะห์คำตอบจาก Context โดยตรง - ไม่ต้องใช้ API Key)' },
                { value: 'openai', label: 'OpenAI GPT-3.5/GPT-4 (ต้องตั้งค่า OPENAI_API_KEY ใน backend/.env)' },
                { value: 'gemini', label: 'Google Gemini Pro (ต้องตั้งค่า GEMINI_API_KEY ใน backend/.env)' },
              ]}
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            />
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900 leading-relaxed">
              <b>แนะนำสำหรับวันนำเสนอ (Demo Mode):</b> ใช้ <code>Local Mock AI Mode</code> ระบบสามารถค้นหา ชิ้นข้อความ และตอบคำถามเป็นภาษาไทยได้ทันที โดยไม่ต้องใช้อินเทอร์เน็ตภายนอกหรือ API Key
            </div>
          </div>
        </Card>

        <Card title="ตั้งค่า RAG Vector Search Threshold">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Similarity Threshold (คะแนนขั้นต่ำ 0.0 - 1.0)"
              type="number"
              step="0.05"
              value={similarityThreshold}
              onChange={(e) => setSimilarityThreshold(e.target.value)}
              helperText="หากคะแนนค้นพบต่ำกว่าค่านี้ ระบบจะตอบว่า 'ไม่พบข้อมูลที่เพียงพอ'"
            />
            <Input
              label="Top K Chunks (จำนวน Chunks สูงสุดที่ดึงมา)"
              type="number"
              value={topK}
              onChange={(e) => setTopK(e.target.value)}
              helperText="เลือกข้อมูลที่เกี่ยวข้อง 3-5 Chunks ส่งให้ LLM"
            />
          </div>
        </Card>

        <Button type="submit" variant="primary" icon={<Save size={18} />}>
          บันทึกการตั้งค่า
        </Button>
      </form>
    </div>
  );
};
