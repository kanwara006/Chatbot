import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, comment: string) => Promise<void>;
  messageId: number;
}

const REASONS = [
  'คำตอบไม่ตรงคำถาม',
  'ข้อมูลไม่ครบ',
  'ข้อมูลล้าสมัย',
  'แหล่งอ้างอิงไม่เกี่ยวข้อง',
  'อ่านแล้วไม่เข้าใจ',
  'อื่น ๆ'
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>(REASONS[0]);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(selectedReason, comment);
      onClose();
      setComment('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ส่งข้อเสนอแนะเกี่ยวกับคำตอบ (ไม่ถูกใจ)"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            ยกเลิก
          </Button>
          <Button variant="danger" onClick={handleSubmit} isLoading={isSubmitting}>
            ส่งคำติชม
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p className="text-slate-600 font-medium">
          โปรดเลือกเหตุผลที่คุณไม่ถูกใจคำตอบนี้ เพื่อช่วยปรับปรุงระบบ RAG ของเราให้ดียิ่งขึ้น:
        </p>

        <div className="space-y-2">
          {REASONS.map((r) => (
            <label
              key={r}
              className={`flex items-center p-2.5 rounded-lg border cursor-pointer transition ${
                selectedReason === r
                  ? 'border-red-500 bg-red-50/50 text-red-900 font-medium'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <input
                type="radio"
                name="reason"
                value={r}
                checked={selectedReason === r}
                onChange={() => setSelectedReason(r)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 mr-3"
              />
              <span>{r}</span>
            </label>
          ))}
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">
            ความคิดเห็นเพิ่มเติม (ถ้ามี):
          </label>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="พิมพ์รายละเอียดเพิ่มเติม..."
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:outline-none"
          />
        </div>
      </div>
    </Modal>
  );
};
