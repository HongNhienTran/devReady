import React, { useState, useEffect } from 'react';
import { Mail, Send, X, Users, Eye, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Candidate } from '@/types/candidateManagement';

interface CandidateReengageEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  targets: Candidate[];
  onConfirmSend: (payload: {
    candidateIds: string[];
    subject: string;
    message: string;
  }) => Promise<void>;
  isSending?: boolean;
}

const DEFAULT_SUBJECT = '[devReady] Lời mời trải nghiệm luyện phỏng vấn AI & chấm điểm CV ATS!';

const DEFAULT_MESSAGE = `Xin chào bạn,

Chúng tôi nhận thấy bạn đã đăng ký tài khoản trên nền tảng devReady nhưng chưa hoàn thành phiên phỏng vấn thử hoặc tải lên CV để phân tích độ khớp.

devReady là nền tảng AI đồng hành giúp bạn tự tin chinh phục các kỳ phỏng vấn IT:
• Phỏng vấn AI 1-1 với trợ lý AI chuyên biệt theo đúng vị trí bạn quan tâm.
• Phân tích độ khớp CV ATS dựa trên bộ từ khóa và tiêu chí tuyển dụng thực tế.
• Ngân hàng câu hỏi RAG đa dạng từ kiến thức cốt lõi đến kỹ năng xử lý tình huống.

Hãy dành 5 phút hôm nay để đăng nhập và thử sức với một phiên phỏng vấn thử hoàn toàn miễn phí nhé!`;

export const CandidateReengageEmailModal: React.FC<CandidateReengageEmailModalProps> = ({
  isOpen,
  onClose,
  targets,
  onConfirmSend,
  isSending = false,
}) => {
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    if (isOpen) {
      setSubject(DEFAULT_SUBJECT);
      setMessage(DEFAULT_MESSAGE);
      setActiveTab('edit');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim() || targets.length === 0) return;

    await onConfirmSend({
      candidateIds: targets.map((t) => t.id),
      subject: subject.trim(),
      message: message.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-4 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200 shadow-2xs shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Gửi email mời trải nghiệm
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mời các ứng viên chưa kích hoạt quay lại hoàn thành hồ sơ & phỏng vấn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recipients Summary */}
        <div className="p-3 bg-slate-50 border border-slate-400 rounded-2xl text-xs">
          <div className="flex items-center justify-between text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Người nhận :</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pt-1 ">
            {targets.map((c) => (
              <span
                key={c.id}
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-400  text-slate-800 font-medium text-[11px] shadow-2xs truncate max-w-xs"
              >
                {c.name} <span className="text-slate-400">({c.email})</span>
              </span>
            ))}
          </div>
        </div>

        {/* Tab switch: Soạn thảo vs Xem trước */}
        <div className="flex items-center justify-between">
          <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${activeTab === 'edit'
                ? 'bg-blue-500 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Edit3 className="w-3.5 h-3.5 " />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${activeTab === 'preview'
                ? 'bg-blue-500 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Eye className="w-3.5 h-3.5 " />
            </button>
          </div>

        </div>

        {/* Tab 1: Soạn thảo */}
        {activeTab === 'edit' && (
          <form id="reengage-email-form" onSubmit={handleSubmit} className="space-y-3.5 flex-1 overflow-y-auto ">
            <div >
              <label className="block text-xs font-bold text-slate-700 mb-1.5 ">
                Tiêu đề email (Subject)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Nhập tiêu đề email..."
                required
                className="w-full h-10 px-3.5 rounded-xl border border-slate-400 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nội dung email
              </label>
              <textarea
                rows={7}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung lời mời..."
                required
                className="w-full p-3.5 rounded-xl border border-slate-400 text-xs text-slate-800 font-medium leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all resize-y"
              />
            </div>
          </form>
        )}

        {/* Tab 2: Xem trước HTML Email */}
        {activeTab === 'preview' && (
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-3">
            <div className="font-semibold text-slate-500 pb-2 border-b border-slate-500 text-[11px]">
              <span className="font-bold text-slate-700">Tiêu đề:</span> {subject}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-500 shadow-2xs space-y-4">
              <div className="text-center pb-2 border-b border-slate-100">
                <span className="text-lg font-extrabold text-slate-900 tracking-tight">
                  dev<span className="text-blue-600">Ready</span>
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Nền tảng Luyện Phỏng Vấn AI & Đánh Giá CV ATS Công Nghệ
                </p>
              </div>

              <div className="text-slate-800 font-bold">
                Xin chào {targets[0]?.name || 'Ứng viên'}! 👋
              </div>

              <div className="text-slate-700 leading-relaxed whitespace-pre-line text-xs">
                {message}
              </div>

              <div className="text-center pt-2">
                <div className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs">
                  Bắt đầu trải nghiệm ngay →
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isSending}
            disabled={targets.length === 0 || !subject.trim() || !message.trim()}
            onClick={() => {
              onConfirmSend({
                candidateIds: targets.map((t) => t.id),
                subject: subject.trim(),
                message: message.trim(),
              });
            }}
            className="text-xs font-bold flex items-center gap-1.5"
          >
            <span className='flex flex-row gap-2'><Send className="w-3.5 h-3.5" />Gửi email ({targets.length})</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

