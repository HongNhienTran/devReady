import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BenchmarkSampleCv } from './SampleCvsTab';

interface SampleCvModalProps {
  isOpen: boolean;
  onClose: () => void;
  cv: Partial<BenchmarkSampleCv> | null;
  onSave: (cv: Partial<BenchmarkSampleCv>) => void;
}

export const SampleCvModal: React.FC<SampleCvModalProps> = ({
  isOpen,
  onClose,
  cv,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [roleTarget, setRoleTarget] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Senior (4 - 6 năm)');
  const [industry, setIndustry] = useState('Fintech & Banking');
  const [atsScore, setAtsScore] = useState(90);
  const [keywordsText, setKeywordsText] = useState('');
  const [summaryExcerpt, setSummaryExcerpt] = useState('');

  useEffect(() => {
    if (cv) {
      setTitle(cv.title || '');
      setRoleTarget(cv.roleTarget || '');
      setExperienceLevel(cv.experienceLevel || 'Senior (4 - 6 năm)');
      setIndustry(cv.industry || 'Fintech & Banking');
      setAtsScore(cv.atsScore || 90);
      setKeywordsText(cv.highlightKeywords ? cv.highlightKeywords.join(', ') : '');
      setSummaryExcerpt(cv.summaryExcerpt || '');
    }
  }, [cv]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const highlightKeywords = keywordsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...cv,
      title: title.trim(),
      roleTarget: roleTarget.trim() || 'Software Engineer',
      experienceLevel,
      industry,
      atsScore: Number(atsScore) || 85,
      highlightKeywords,
      summaryExcerpt: summaryExcerpt.trim(),
      ragChunksCount: cv?.ragChunksCount || Math.max(5, Math.floor(summaryExcerpt.length / 100)),
      updatedAt: 'Vừa xong',
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={cv?.id ? 'Chỉnh sửa CV Mẫu Benchmark ATS' : 'Thêm CV Mẫu Benchmark Mới (RAG Knowledge)'}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Tiêu đề hồ sơ mẫu <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Senior Java Backend Engineer - Microservices & High-throughput"
            className="bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vị trí hướng tới (Role Target)
            </label>
            <Input
              value={roleTarget}
              onChange={(e) => setRoleTarget(e.target.value)}
              placeholder="VD: Backend Engineer / Architect"
              className="bg-white text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Cấp bậc & Kinh nghiệm
            </label>
            <select
              value={experienceLevel}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setExperienceLevel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="Intern / Fresher (0 - 1 năm)">Intern / Fresher (0 - 1 năm)</option>
              <option value="Junior (1 - 3 năm)">Junior (1 - 3 năm)</option>
              <option value="Middle (3 - 5 năm)">Middle (3 - 5 năm)</option>
              <option value="Senior (4 - 6 năm)">Senior (4 - 6 năm)</option>
              <option value="Lead / Specialist (6+ năm)">Lead / Specialist (6+ năm)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Lĩnh vực doanh nghiệp (Industry)
            </label>
            <select
              value={industry}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setIndustry(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="Fintech & Banking">Fintech & Banking</option>
              <option value="E-Commerce">E-Commerce & Retail</option>
              <option value="SaaS & Cloud">SaaS & Enterprise Cloud</option>
              <option value="AI & Big Data">AI & Data Analytics</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Điểm chuẩn ATS ước tính (80 - 100)
            </label>
            <Input
              type="number"
              min={70}
              max={100}
              value={atsScore}
              onChange={(e) => setAtsScore(Number(e.target.value))}
              className="bg-white text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Từ khóa vàng chuẩn ATS (cách nhau bởi dấu phẩy) <span className="text-rose-500">*</span>
          </label>
          <Input
            value={keywordsText}
            onChange={(e) => setKeywordsText(e.target.value)}
            placeholder="VD: Spring Cloud, Kafka, High Availability, ACID Transactions, Microservices..."
            className="bg-white text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Đoạn tóm tắt mở đầu chuẩn ATS (Summary Excerpt)
          </label>
          <textarea
            rows={4}
            value={summaryExcerpt}
            onChange={(e) => setSummaryExcerpt(e.target.value)}
            placeholder="Nhập đoạn tóm tắt kinh nghiệm hoặc các bullet points thành tựu nổi bật định dạng STAR để AI dùng đối sánh năng lực ứng viên..."
            className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500 leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={!title.trim()}>
            {cv?.id ? 'Lưu Thay Đổi' : 'Tạo & Vector Hóa Ngay'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
