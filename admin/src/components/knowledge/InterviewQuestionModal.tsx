import React, { useState, useEffect } from 'react';
import { X, HelpCircle, Code, Tag, Layers, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AdminQuestionBankItem, AdminQuestionBankRequest } from '@/types';

interface InterviewQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: AdminQuestionBankItem | null;
  isSaving: boolean;
  onSave: (payload: AdminQuestionBankRequest, existingId?: string) => Promise<void>;
}

const POSITION_OPTIONS = [
  { value: 'BACKEND_DEVELOPER', label: 'Backend' },
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps' },
  { value: 'AI_ENGINEER', label: 'AI Engineer' },
  { value: 'QA_QC_ENGINEER', label: 'QA / QC' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
];

const LEVEL_OPTIONS = [
  { value: 'ALL', label: 'Tất cả cấp bậc' },
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MID', label: 'Middle' },
  { value: 'SENIOR', label: 'Senior' },
];

const QUESTION_TYPE_OPTIONS = [
  { value: 'TECHNICAL', label: 'Chuyên môn Kỹ thuật (Technical Core)' },
  { value: 'SITUATIONAL', label: 'Tình huống Sự cố (Scenario / RCA)' },
  { value: 'BEHAVIORAL', label: 'Hành vi STAR (Behavioral)' },
  { value: 'WARM_UP', label: 'Khởi động / Giới thiệu (Warm-up)' },
  { value: 'CODING', label: 'Lập trình / Live Code' },
];

export const InterviewQuestionModal: React.FC<InterviewQuestionModalProps> = ({
  isOpen,
  onClose,
  question,
  isSaving,
  onSave,
}) => {
  const [content, setContent] = useState('');
  const [answerDetail, setAnswerDetail] = useState('');
  const [codeExamples, setCodeExamples] = useState('');
  const [category, setCategory] = useState('Java Core');
  const [tags, setTags] = useState('');
  const [selectedPositions, setSelectedPositions] = useState<string[]>(['BACKEND_DEVELOPER']);
  const [targetLevel, setTargetLevel] = useState('FRESHER');
  const [questionType, setQuestionType] = useState('TECHNICAL');
  const [source, setSource] = useState('DevReady Knowledge Bank');

  useEffect(() => {
    if (question) {
      setContent(question.question || '');
      setAnswerDetail(question.answerDetail || '');
      setCodeExamples(question.codeExamples || '');
      setCategory(question.category || 'Java Core');
      setTags(question.tags || '');
      const posArray = question.targetPositions ? question.targetPositions.split(',').map((p) => p.trim()) : ['BACKEND_DEVELOPER'];
      setSelectedPositions(posArray);
      setTargetLevel(question.targetLevel || 'FRESHER');
      setQuestionType(question.questionType || 'TECHNICAL');
      setSource(question.source || 'DevReady Knowledge Bank');
    } else {
      setContent('');
      setAnswerDetail('');
      setCodeExamples('');
      setCategory('Java Core');
      setTags('');
      setSelectedPositions(['BACKEND_DEVELOPER']);
      setTargetLevel('FRESHER');
      setQuestionType('TECHNICAL');
      setSource('DevReady Knowledge Bank');
    }
  }, [question, isOpen]);

  if (!isOpen) return null;

  const togglePosition = (pos: string) => {
    setSelectedPositions((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !category.trim()) {
      alert('Vui lòng điền nội dung câu hỏi và danh mục.');
      return;
    }

    const payload: AdminQuestionBankRequest = {
      question: content.trim(),
      answerDetail: answerDetail.trim(),
      codeExamples: codeExamples.trim(),
      category: category.trim(),
      tags: tags.trim(),
      targetPositions: selectedPositions.length > 0 ? selectedPositions.join(',') : 'BACKEND_DEVELOPER',
      targetLevel,
      questionType,
      source: source.trim(),
    };

    await onSave(payload, question?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {question ? 'Chỉnh Sửa Câu Hỏi Phỏng Vấn' : 'Thêm Mới Câu Hỏi Phỏng Vấn'}
              </h3>
              <p className="text-xs text-slate-500">
                Ngân hàng câu hỏi chuẩn hóa phục vụ RAG và AI Interview Engine
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4.5 flex-1 custom-scrollbar">
          {/* 1. Nội dung câu hỏi */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Nội dung câu hỏi <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Ví dụ: Phân biệt HashMap và ConcurrentHashMap trong Java? Khi nào nên sử dụng ConcurrentHashMap?"
              required
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
            />
          </div>

          {/* 2. Cấu hình phân loại & Vị trí */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Danh mục / Chuyên môn <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ví dụ: Java Core, ReactJS, SQL..."
                required
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cấp bậc phù hợp
              </label>
              <select
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Loại câu hỏi
              </label>
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {QUESTION_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Vị trí ứng dụng */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>Vị trí ứng dụng (Chọn một hoặc nhiều vị trí)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POSITION_OPTIONS.map((pos) => {
                const isSelected = selectedPositions.includes(pos.value);
                return (
                  <button
                    key={pos.value}
                    type="button"
                    onClick={() => togglePosition(pos.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Lời giải mẫu chi tiết */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Hướng dẫn trả lời / Lời giải mẫu chuẩn</span>
              <span className="text-[11px] font-normal text-slate-400">Hiển thị trong Report đánh giá</span>
            </label>
            <textarea
              rows={4}
              value={answerDetail}
              onChange={(e) => setAnswerDetail(e.target.value)}
              placeholder="Nêu các luận điểm chính, nguyên lý hoạt động, cách khoanh vùng hoặc kịch bản trả lời chuẩn..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* 5. Code mẫu minh họa (nếu có) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-slate-600" />
              <span>Đoạn code minh họa (Tùy chọn)</span>
            </label>
            <textarea
              rows={3}
              value={codeExamples}
              onChange={(e) => setCodeExamples(e.target.value)}
              placeholder="// Đoạn code minh họa ngắn gọn..."
              className="w-full p-3 rounded-xl border border-slate-200 font-mono text-xs text-slate-800 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* 6. Thẻ từ khóa & Nguồn */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                <span>Từ khóa quan trọng (cách nhau bởi dấu phẩy)</span>
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="lock, concurrency, thread-safe, bucket"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nguồn tham chiếu
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="DevReady Standard, Tech Interview..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl px-4 text-xs font-semibold"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="rounded-xl px-5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSaving ? 'Đang lưu...' : question ? 'Cập nhật' : 'Thêm mới'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

