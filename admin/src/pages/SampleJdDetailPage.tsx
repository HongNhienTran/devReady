import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminSampleJdService } from '@/services/adminSampleJdService';
import { SAMPLE_JD_POSITIONS } from '@/components/knowledge/JobDescriptionsTab';
import { AdminSampleJd } from '@/types';

export const SampleJdDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isNew = !id || id === 'new';

  const stateJd = (location.state as { jd?: AdminSampleJd } | null)?.jd;

  const [title, setTitle] = useState(stateJd?.title || '');
  const [position, setPosition] = useState(stateJd?.position || 'FRONTEND_DEVELOPER');
  const [level, setLevel] = useState(stateJd?.level || 'ALL');
  const [coreSkillsText, setCoreSkillsText] = useState(
    stateJd?.coreSkills ? stateJd.coreSkills.join(', ') : ''
  );
  const [bonusSkillsText, setBonusSkillsText] = useState(
    stateJd?.bonusSkills ? stateJd.bonusSkills.join(', ') : ''
  );
  const [content, setContent] = useState(stateJd?.content || '');
  const [isActive, setIsActive] = useState(stateJd?.isActive ?? true);

  const [isLoading, setIsLoading] = useState<boolean>(!isNew && !stateJd);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isNew || stateJd) return;
    let mounted = true;
    setIsLoading(true);
    adminSampleJdService
      .getAll()
      .then((res) => {
        if (!mounted) return;
        const found = (res.data || []).find((item) => item.id === id);
        if (found) {
          setTitle(found.title || '');
          setPosition(found.position || 'FRONTEND_DEVELOPER');
          setLevel(found.level || 'ALL');
          setCoreSkillsText(found.coreSkills ? found.coreSkills.join(', ') : '');
          setBonusSkillsText(found.bonusSkills ? found.bonusSkills.join(', ') : '');
          setContent(found.content || '');
          setIsActive(found.isActive ?? true);
        } else {
          setErrorMsg('Không tìm thấy bản JD mẫu này.');
        }
      })
      .catch(() => {
        if (mounted) setErrorMsg('Không thể tải thông tin JD mẫu từ máy chủ.');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id, isNew, stateJd]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setIsSaving(true);
    setErrorMsg(null);

    const payload = {
      title: title.trim(),
      position,
      level,
      coreSkills: coreSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
      bonusSkills: bonusSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
      content: content.trim(),
      isActive,
    };

    try {
      if (isNew) {
        await adminSampleJdService.create(payload);
      } else if (id) {
        await adminSampleJdService.update(id, payload);
      }
      navigate('/knowledge?tab=jds');
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Lưu JD mẫu thất bại. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fadeIn pb-10">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/knowledge?tab=jds')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách JD mẫu</span>
        </button>
      </div>

      {isLoading ? (
        <Card className="p-12 text-center">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-500">Đang tải thông tin JD mẫu...</p>
        </Card>
      ) : (
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {isNew ? 'Thêm JD Mẫu Luyện Tập Mới' : 'Chỉnh sửa JD Mẫu Luyện Tập'}
              </h1>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Tiêu đề JD mẫu <span className="text-rose-500">*</span>
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Backend Developer (Java / Spring Boot)"
                className="bg-white text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Vị trí ứng tuyển <span className="text-rose-500">*</span>
                </label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-blue-500 outline-none"
                >
                  {SAMPLE_JD_POSITIONS.map((pos) => (
                    <option key={pos.value} value={pos.value}>
                      {pos.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Cấp bậc gợi ý
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-blue-500 outline-none"
                >
                  <option value="ALL">Dùng chung (Intern &amp; Fresher)</option>
                  <option value="INTERN">Thực tập sinh (Intern)</option>
                  <option value="FRESHER">Mới tốt nghiệp (Fresher)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Kỹ năng cốt lõi (cách nhau bởi dấu phẩy)
                </label>
                <Input
                  value={coreSkillsText}
                  onChange={(e) => setCoreSkillsText(e.target.value)}
                  placeholder="VD: Java 17+, Spring Boot, RESTful API, PostgreSQL"
                  className="bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Kỹ năng điểm cộng (tùy chọn)
                </label>
                <Input
                  value={bonusSkillsText}
                  onChange={(e) => setBonusSkillsText(e.target.value)}
                  placeholder="VD: Docker, Redis, Unit Test (JUnit)"
                  className="bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Nội dung JD đầy đủ <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={14}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  'Vị trí: Backend Developer (Intern / Fresher)\n\nMô tả công việc:\n- Tham gia phát triển RESTful API...\n\nYêu cầu kỹ năng:\n- Nắm vững OOP, SQL...'
                }
                className="w-full p-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 outline-none focus:border-blue-500 leading-relaxed"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-sm font-semibold text-slate-700">
                Hiển thị JD mẫu này trong mục &ldquo;Chọn JD mẫu&rdquo; của ứng viên
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/knowledge?tab=jds')}
                disabled={isSaving}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={!title.trim() || !content.trim() || isSaving}
                leftIcon={<Save className="w-4 h-4" />}
              >
                {isSaving ? 'Đang lưu...' : isNew ? 'Tạo JD Mẫu' : 'Lưu Thay Đổi'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};
