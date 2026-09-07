import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StandardJobDescription } from './JobDescriptionsTab';

interface JobDescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  jd: Partial<StandardJobDescription> | null;
  onSave: (jd: Partial<StandardJobDescription>) => void;
}

export const JobDescriptionModal: React.FC<JobDescriptionModalProps> = ({
  isOpen,
  onClose,
  jd,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('MIDDLE');
  const [category, setCategory] = useState('BACKEND');
  const [coreSkillsText, setCoreSkillsText] = useState('');
  const [bonusSkillsText, setBonusSkillsText] = useState('');
  const [responsibilities, setResponsibilities] = useState('');

  useEffect(() => {
    if (jd) {
      setTitle(jd.title || '');
      setLevel(jd.level || 'MIDDLE');
      setCategory(jd.category || 'BACKEND');
      setCoreSkillsText(jd.coreSkills ? jd.coreSkills.join(', ') : '');
      setBonusSkillsText(jd.bonusSkills ? jd.bonusSkills.join(', ') : '');
      setResponsibilities(jd.responsibilities || '');
    }
  }, [jd]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const coreSkills = coreSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const bonusSkills = bonusSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...jd,
      title: title.trim(),
      level,
      category,
      coreSkills,
      bonusSkills,
      responsibilities: responsibilities.trim(),
      ragChunksCount: jd?.ragChunksCount || Math.max(6, Math.floor(responsibilities.length / 150)),
      updatedAt: 'Vừa xong',
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={jd?.id ? 'Chỉnh sửa Bản JD Chuẩn Hóa' : 'Thêm Bản JD Mẫu Mới (RAG Knowledge)'}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Chức danh vị trí (Job Title) <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Senior Backend Engineer (Java / Spring Boot)"
            className="bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Nhóm ngành (Category)
            </label>
            <select
              value={category}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="BACKEND">Backend</option>
              <option value="FRONTEND">Frontend</option>
              <option value="FULLSTACK">Fullstack</option>
              <option value="DEVOPS">DevOps & Cloud</option>
              <option value="DATA">Data & AI</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Cấp bậc tuyển dụng (Level)
            </label>
            <select
              value={level}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLevel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
            >
              <option value="FRESHER">Fresher</option>
              <option value="JUNIOR">Junior</option>
              <option value="MIDDLE">Middle</option>
              <option value="SENIOR">Senior</option>
              <option value="LEAD">Lead / Architect</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Kỹ năng bắt buộc (Must-have, cách nhau bởi dấu phẩy) <span className="text-rose-500">*</span>
          </label>
          <Input
            value={coreSkillsText}
            onChange={(e) => setCoreSkillsText(e.target.value)}
            placeholder="VD: Java 17+, Spring Boot, PostgreSQL, Kafka, Docker..."
            className="bg-white text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Kỹ năng cộng điểm (Nice-to-have, tùy chọn)
          </label>
          <Input
            value={bonusSkillsText}
            onChange={(e) => setBonusSkillsText(e.target.value)}
            placeholder="VD: Kubernetes, AWS, Redis, GraphQL..."
            className="bg-white text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Mô tả trách nhiệm & Tiêu chí phỏng vấn chính
          </label>
          <textarea
            rows={4}
            value={responsibilities}
            onChange={(e) => setResponsibilities(e.target.value)}
            placeholder="Nhập chi tiết trách nhiệm, yêu cầu thực tế dự án để AI sử dụng làm bối cảnh phỏng vấn..."
            className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500 leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={!title.trim()}>
            {jd?.id ? 'Lưu Thay Đổi' : 'Tạo & Vector Hóa Ngay'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
