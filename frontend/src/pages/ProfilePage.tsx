import React, { useEffect, useState } from 'react';
import { 
  User, 
  Phone, 
  MapPin, 
  GraduationCap, 
  Briefcase, 
  Target, 
  Save, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { candidateService, CandidateProfile } from '@/services/candidateService';
import { Career, Position } from '@/types';

export const ProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [careerGoal, setCareerGoal] = useState<Career>('SOFTWARE_ENGINEERING');
  const [positionGoal, setPositionGoal] = useState<Position>('FULLSTACK_DEVELOPER');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await candidateService.getProfile();
      if (response.success && response.data) {
        const data = response.data;
        setProfile(data);
        setFullName(data.fullName || '');
        setPhone(data.phone || '');
        setAddress(data.address || '');
        setBio(data.bio || '');
        setEducation(data.education || '');
        setExperience(data.experience || '');
        if (data.careerGoal) setCareerGoal(data.careerGoal);
        if (data.positionGoal) setPositionGoal(data.positionGoal);
      }
    } catch (err: any) {
      setErrorMessage('Không thể tải thông tin hồ sơ.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await candidateService.updateProfile({
        fullName,
        phone,
        address,
        bio,
        education,
        experience,
      });

      await candidateService.setCareerGoals({
        careerGoal,
        positionGoal,
      });

      setSuccessMessage('Hồ sơ cá nhân và mục tiêu nghề nghiệp đã được cập nhật thành công!');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Cập nhật hồ sơ thất bại.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Hồ Sơ Ứng Viên</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">Quản lý thông tin cá nhân và định hướng nghề nghiệp</p>
        </div>
        <Badge variant="primary" className="self-start sm:self-auto py-1.5 px-3">
          <Sparkles className="w-3.5 h-3.5 mr-1" />
          {positionGoal ? positionGoal.replace(/_/g, ' ') : 'Chưa thiết lập'}
        </Badge>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Thông tin cơ bản */}
        <Card className="p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Thông Tin Cá Nhân
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Họ và tên
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Email
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || ''}
                className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 text-sm cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Số điện thoại
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912 345 678"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Địa chỉ
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="TP. Hồ Chí Minh, Việt Nam"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Giới thiệu bản thân (Bio)
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tóm tắt ngắn về bản thân, thế mạnh và đam mê công nghệ..."
              className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </Card>

        {/* Section 2: Mục tiêu nghề nghiệp */}
        <Card className="p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Mục Tiêu Nghề Nghiệp (Dành cho AI Devie)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Chuyên ngành
              </label>
              <select
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value as Career)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="SOFTWARE_ENGINEERING">Kỹ Thuật Phần Mềm</option>
                <option value="DATA_AI">Dữ Liệu & Trí Tuệ Nhân Tạo</option>
                <option value="CLOUD_DEVOPS">Điện Toán Đám Mây & DevOps</option>
                <option value="CYBER_SECURITY">An Toàn Thông Tin & Bảo Mật</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Vị trí mục tiêu
              </label>
              <select
                value={positionGoal}
                onChange={(e) => setPositionGoal(e.target.value as Position)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="BACKEND_DEVELOPER">Backend Developer (Java, Spring, Node)</option>
                <option value="FRONTEND_DEVELOPER">Frontend Developer (React, TypeScript)</option>
                <option value="FULLSTACK_DEVELOPER">Fullstack Developer (Java + React)</option>
                <option value="MOBILE_DEVELOPER">Mobile Developer (Flutter, React Native)</option>
                <option value="DATA_ENGINEER">Data Engineer</option>
                <option value="AI_ENGINEER">AI / LLM Engineer</option>
                <option value="DEVOPS_ENGINEER">DevOps / Cloud Engineer</option>
                <option value="QA_AUTOMATION">QA / Automation Tester</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Section 3: Học vấn & Kinh nghiệm */}
        <Card className="p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Học Vấn & Kinh Nghiệm Làm Việc
          </h3>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Học vấn (Education)
              </label>
              <textarea
                rows={2}
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="Ví dụ: Đại học Bách Khoa TP.HCM - Chuyên ngành Khoa học Máy tính (2020 - 2024)"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Kinh nghiệm làm việc & Dự án (Experience)
              </label>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Ví dụ: 1 năm kinh nghiệm Backend Developer tại Công ty XYZ. Tham gia xây dựng hệ thống thanh toán với Spring Boot và PostgreSQL..."
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            size="lg"
            isLoading={isSaving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </div>
  );
};
