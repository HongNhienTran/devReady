import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AdminSampleJd, AdminSampleJdRequest } from '@/types';
import { SAMPLE_JD_POSITIONS } from './JobDescriptionsTab';

interface JobDescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  jd: AdminSampleJd | null;
  isSaving?: boolean;
  onSave: (payload: AdminSampleJdRequest, existingId?: string) => Promise<void> | void;
}

export const JobDescriptionModal: React.FC<JobDescriptionModalProps> = ({
  isOpen,
  onClose,
  jd,
  isSaving = false,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [position, setPosition] = useState('FRONTEND_DEVELOPER');
  const [level, setLevel] = useState('ALL');
  const [coreSkillsText, setCoreSkillsText] = useState('');
  const [bonusSkillsText, setBonusSkillsText] = useState('');
  const [content, setContent] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (jd) {
      setTitle(jd.title || '');
      setPosition(jd.position || 'FRONTEND_DEVELOPER');
      setLevel(jd.level || 'ALL');
      setCoreSkillsText(jd.coreSkills ? jd.coreSkills.join(', ') : '');
      setBonusSkillsText(jd.bonusSkills ? jd.bonusSkills.join(', ') : '');
      setContent(jd.content || '');
      setIsActive(jd.isActive ?? true);
    } else {
      setTitle('');
      setPosition('FRONTEND_DEVELOPER');
      setLevel('ALL');
      setCoreSkillsText('');
      setBonusSkillsText('');
      setContent('');
      setIsActive(true);
    }
  }, [jd, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const coreSkills = coreSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const bonusSkills = bonusSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await onSave(
      {
        title: title.trim(),
        position,
        level,
        coreSkills,
        bonusSkills,
        content: content.trim(),
        isActive,
      },
      jd?.id
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={jd?.id ? 'Chỉnh sửa JD Mẫu Luyện Tập' : 'Thêm JD Mẫu Luyện Tập Mới'}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Tiêu đề JD mẫu <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Backend Developer (Java / Spring Boot)"
            className="bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vị trí ứng tuyển (Position) <span className="text-rose-500">*</span>
            </label>
            <select
              value={position}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPosition(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:border-blue-500 outline-none"
            >
              {SAMPLE_JD_POSITIONS.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Cấp bậc gợi ý (Level)
            </label>
            <select
              value={level}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLevel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:border-blue-500 outline-none"
            >
              <option value="ALL">Dùng chung (Intern & Fresher)</option>
              <option value="INTERN">Thực tập sinh (Intern)</option>
              <option value="FRESHER">Mới tốt nghiệp (Fresher)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Kỹ năng cốt lõi (cách nhau bởi dấu phẩy)
          </label>
          <Input
            value={coreSkillsText}
            onChange={(e) => setCoreSkillsText(e.target.value)}
            placeholder="VD: Java 17+, Spring Boot, RESTful API, PostgreSQL, Git"
            className="bg-white text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Kỹ năng điểm cộng (tùy chọn, cách nhau bởi dấu phẩy)
          </label>
          <Input
            value={bonusSkillsText}
            onChange={(e) => setBonusSkillsText(e.target.value)}
            placeholder="VD: Docker, Redis, Unit Test (JUnit)"
            className="bg-white text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Nội dung JD đầy đủ (điền tự động vào ô JD của ứng viên) <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              'Vị trí: Backend Developer (Intern / Fresher)\n\nMô tả công việc:\n- Tham gia phát triển RESTful API...\n\nYêu cầu kỹ năng:\n- Nắm vững OOP, SQL...'
            }
            className="w-full p-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500 leading-relaxed"
          />
        </div>

        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
          <span className="text-xs font-semibold text-slate-700">
            Hiển thị JD mẫu này trong menu "Chọn JD mẫu" ở trang Phỏng vấn của ứng viên
          </span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={isSaving}>
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!title.trim() || !content.trim() || isSaving}
          >
            {isSaving ? 'Đang lưu...' : jd?.id ? 'Lưu Thay Đổi' : 'Tạo JD Mẫu'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
