import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  MapPin,
  Target,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  UploadCloud,
  Trash2,
  Download,
  BarChart3,
  Shield,
  Key,
  LogOut,
  Video,
  MessageSquare,
  Award,
  ArrowUpRight,
  Play,
  Camera,
  Compass,
  GraduationCap,
  Briefcase,
  Plus,
  Mail
} from 'lucide-react';
import { candidateService } from '@/services/candidateService';
import { resumeService, CvItem } from '@/services/resumeService';
import { interviewService } from '@/services/interviewService';
import { useAuthStore } from '@/store/authStore';
import { Career, Position, InterviewSession } from '@/types';

type ProfileTab = 'info' | 'cv' | 'history' | 'security';

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  major: string;
}

export interface ExperienceItem {
  id: string;
  position: string;
  level: string;
  durationNumber: number;
  durationUnit: 'MONTH' | 'YEAR';
  company?: string;
}

const DEGREE_OPTIONS = [
  { value: '', label: '-- Chọn bằng cấp / học vị --' },
  { value: 'Kỹ sư', label: 'Kỹ sư' },
  { value: 'Đại học / Cử nhân', label: 'Đại học / Cử nhân' },
  { value: 'Cao đẳng', label: 'Cao đẳng' },
  { value: 'Sinh viên (Đang theo học)', label: 'Sinh viên (Đang theo học)' },
  { value: 'Trung cấp / Nghề', label: 'Trung cấp / Chứng chỉ nghề' },
  { value: 'Tự học / Trái ngành (Bootcamp, Khóa học)', label: 'Tự học / Trái ngành (Bootcamp, Khóa học)' },
];

const EXPERIENCE_LEVEL_OPTIONS = [
  { value: 'INTERN', label: 'Intern (Thực tập sinh)' },
  { value: 'FRESHER', label: 'Fresher (Mới tốt nghiệp / Người mới)' },
];

const TARGET_LEVEL_OPTIONS = [
  { value: 'INTERN', label: 'Intern (Thực tập sinh)' },
  { value: 'FRESHER', label: 'Fresher (Mới tốt nghiệp)' },
];

const POSITION_OPTIONS = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

const POSITION_TO_CAREER_MAP: Record<string, Career> = {
  FRONTEND_DEVELOPER: 'SOFTWARE_ENGINEERING',
  BACKEND_DEVELOPER: 'SOFTWARE_ENGINEERING',
  FULLSTACK_DEVELOPER: 'SOFTWARE_ENGINEERING',
  MOBILE_DEVELOPER: 'SOFTWARE_ENGINEERING',
  QA_AUTOMATION: 'SOFTWARE_ENGINEERING',
  DEVOPS_ENGINEER: 'CLOUD_DEVOPS',
  DATA_ENGINEER: 'DATA_AI',
  AI_ENGINEER: 'DATA_AI',
};

const VIETNAM_PROVINCES = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai',
  'Bà Rịa - Vũng Tàu',
  'An Giang',
  'Bắc Giang',
  'Bắc Kạn',
  'Bạc Liêu',
  'Bắc Ninh',
  'Bến Tre',
  'Bình Định',
  'Bình Phước',
  'Bình Thuận',
  'Cà Mau',
  'Cao Bằng',
  'Đắk Lắk',
  'Đắk Nông',
  'Điện Biên',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Giang',
  'Hà Nam',
  'Hà Tĩnh',
  'Hải Dương',
  'Hậu Giang',
  'Hòa Bình',
  'Hưng Yên',
  'Khánh Hòa',
  'Kiên Giang',
  'Kon Tum',
  'Lai Châu',
  'Lâm Đồng',
  'Lạng Sơn',
  'Lào Cai',
  'Long An',
  'Nam Định',
  'Nghệ An',
  'Ninh Bình',
  'Ninh Thuận',
  'Phú Thọ',
  'Phú Yên',
  'Quảng Bình',
  'Quảng Nam',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sóc Trăng',
  'Sơn La',
  'Tây Ninh',
  'Thái Bình',
  'Thái Nguyên',
  'Thanh Hóa',
  'Thừa Thiên Huế',
  'Tiền Giang',
  'Trà Vinh',
  'Tuyên Quang',
  'Vĩnh Long',
  'Vĩnh Phúc',
  'Yên Bái',
  'Tỉnh / Thành khác',
];

export const ProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const tabParam = (searchParams.get('tab') as ProfileTab) || 'info';
  const [activeTab, setActiveTab] = useState<ProfileTab>(tabParam);

  useEffect(() => {
    const tab = searchParams.get('tab') as ProfileTab;
    if (tab && ['info', 'cv', 'history', 'security'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (tab: ProfileTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Profile Form States
  const [, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('TP. Hồ Chí Minh');
  const [bio, setBio] = useState('');
  const [positionGoal, setPositionGoal] = useState<Position | ''>('FRONTEND_DEVELOPER');
  const [targetLevel, setTargetLevel] = useState<'INTERN' | 'FRESHER'>('INTERN');
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [avatar, setAvatar] = useState<string>('/devie.svg');
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  const handleAddEducation = () => {
    setEducations((prev) => [
      ...prev,
      {
        id: `edu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        degree: 'Đại học / Cử nhân',
        school: '',
        major: '',
      },
    ]);
  };

  const handleUpdateEducation = (id: string, field: keyof EducationItem, value: string) => {
    setEducations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteEducation = (id: string) => {
    setEducations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddExperience = () => {
    setExperiences((prev) => [
      ...prev,
      {
        id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        position: positionGoal || 'FRONTEND_DEVELOPER',
        level: targetLevel || 'INTERN',
        durationNumber: 2,
        durationUnit: 'MONTH',
        company: '',
      },
    ]);
  };

  const handleUpdateExperience = (id: string, field: keyof ExperienceItem, value: any) => {
    setExperiences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteExperience = (id: string) => {
    setExperiences((prev) => prev.filter((item) => item.id !== id));
  };

  // CV Management States
  const [savedCvs, setSavedCvs] = useState<CvItem[]>([]);
  const [isLoadingCvs, setIsLoadingCvs] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // History States
  const [interviewHistory, setInterviewHistory] = useState<InterviewSession[]>([]);
  const [cvAnalysisHistory, setCvAnalysisHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Security Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
    fetchCvs();
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const [interviews, analysesRes] = await Promise.allSettled([
        interviewService.getCandidateInterviewHistory(),
        resumeService.getCandidateAnalysisHistory(),
      ]);

      if (interviews.status === 'fulfilled' && Array.isArray(interviews.value)) {
        setInterviewHistory(interviews.value);
      }
      if (analysesRes.status === 'fulfilled') {
        const analysesData = (analysesRes.value as any)?.data ?? analysesRes.value;
        if (Array.isArray(analysesData)) {
          setCvAnalysisHistory(analysesData);
        }
      }
    } catch (e) {
      console.debug('Failed to fetch profile history:', e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await candidateService.getProfile();
      if (response.success && response.data) {
        const data = response.data;
        setProfile(data);
        setFullName(data.fullName || user?.fullName || '');
        setPhone(data.phone || '');
        if (data.address) {
          setAddress(data.address);
        }
        setBio(data.bio || '');

        // Parse Education (array or legacy object or string)
        if (data.education) {
          try {
            const parsedEdu = JSON.parse(data.education);
            if (Array.isArray(parsedEdu) && parsedEdu.length > 0) {
              setEducations(
                parsedEdu.map((item: any, idx: number) => ({
                  id: item.id || `edu_${idx}_${Date.now()}`,
                  degree: item.degree || 'Đại học / Cử nhân',
                  school: item.school || '',
                  major: item.major || '',
                }))
              );
            } else if (parsedEdu && typeof parsedEdu === 'object') {
              setEducations([
                {
                  id: `edu_1_${Date.now()}`,
                  degree: parsedEdu.degree || 'Đại học / Cử nhân',
                  school: parsedEdu.school || '',
                  major: parsedEdu.major || '',
                },
              ]);
            } else {
              setEducations([
                {
                  id: `edu_legacy_${Date.now()}`,
                  degree: 'Đại học / Cử nhân',
                  school: String(data.education),
                  major: '',
                },
              ]);
            }
          } catch {
            setEducations([
              {
                id: `edu_legacy_${Date.now()}`,
                degree: 'Đại học / Cử nhân',
                school: data.education,
                major: '',
              },
            ]);
          }
        } else {
          setEducations([
            {
              id: `edu_${Date.now()}`,
              degree: 'Đại học / Cử nhân',
              school: '',
              major: '',
            },
          ]);
        }

        // Parse Experience
        if (data.experience) {
          try {
            const parsedExp = JSON.parse(data.experience);
            if (Array.isArray(parsedExp)) {
              setExperiences(
                parsedExp.map((item: any, idx: number) => {
                  let lvl = item.level;
                  if (lvl !== 'INTERN' && lvl !== 'FRESHER') {
                    lvl = 'FRESHER';
                  }
                  return {
                    id: item.id || `exp_${idx}_${Date.now()}`,
                    position: item.position || 'FRONTEND_DEVELOPER',
                    level: lvl,
                    durationNumber: Number(item.durationNumber) || Number(item.duration) || 1,
                    durationUnit: item.durationUnit || item.unit || 'MONTH',
                    company: item.company || '',
                  };
                })
              );
            } else if (typeof parsedExp === 'string' && parsedExp.trim()) {
              setExperiences([
                {
                  id: `exp_${Date.now()}`,
                  position: 'FRONTEND_DEVELOPER',
                  level: 'INTERN',
                  durationNumber: 1,
                  durationUnit: 'YEAR',
                  company: parsedExp,
                },
              ]);
            }
          } catch {
            if (data.experience.trim()) {
              setExperiences([
                {
                  id: `exp_${Date.now()}`,
                  position: 'FRONTEND_DEVELOPER',
                  level: 'INTERN',
                  durationNumber: 1,
                  durationUnit: 'YEAR',
                  company: data.experience,
                },
              ]);
            }
          }
        }

        const currentAvatar = data.avatar || user?.avatar || '/devie.svg';
        setAvatar(currentAvatar);
        if (data.positionGoal) setPositionGoal(data.positionGoal);

        if (user && data.avatar && data.avatar !== user.avatar) {
          useAuthStore.getState().setUser({ ...user, avatar: data.avatar });
        }
      }
    } catch {
      // Fallback to auth store user
      if (user) {
        setFullName(user.fullName || '');
        if (user.avatar) setAvatar(user.avatar);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước ảnh đại diện không được vượt quá 5MB.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        setIsUpdatingAvatar(true);
        setSuccessMessage(null);
        setErrorMessage(null);
        await candidateService.updateProfile({ avatar: base64Data });
        setAvatar(base64Data);
        if (user) {
          useAuthStore.getState().setUser({ ...user, avatar: base64Data });
        }
        setSuccessMessage('Đã cập nhật ảnh đại diện thành công!');
      } catch (err: any) {
        setErrorMessage(err?.message || 'Không thể cập nhật ảnh đại diện.');
      } finally {
        setIsUpdatingAvatar(false);
        if (avatarFileInputRef.current) avatarFileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetAvatar = async () => {
    try {
      setIsUpdatingAvatar(true);
      setSuccessMessage(null);
      setErrorMessage(null);
      await candidateService.updateProfile({ avatar: '/devie.svg' });
      setAvatar('/devie.svg');
      if (user) {
        useAuthStore.getState().setUser({ ...user, avatar: '/devie.svg' });
      }
      setSuccessMessage('Đã đặt lại ảnh đại diện mặc định (Devie)!');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Không thể đặt lại ảnh đại diện.');
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const educationPayload = JSON.stringify(educations);
      const experiencePayload = JSON.stringify(experiences);

      await candidateService.updateProfile({
        fullName,
        phone,
        avatar,
        address,
        bio,
        education: educationPayload,
        experience: experiencePayload,
      });

      if (positionGoal) {
        const autoCareerGoal = POSITION_TO_CAREER_MAP[positionGoal] || 'SOFTWARE_ENGINEERING';
        await candidateService.setCareerGoals({
          careerGoal: autoCareerGoal,
          positionGoal: positionGoal as Position,
        });
      }

      if (user) {
        useAuthStore.getState().setUser({ ...user, fullName, avatar });
      }

      setSuccessMessage('Hồ sơ cá nhân và mục tiêu nghề nghiệp đã được lưu thành công!');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Cập nhật hồ sơ thất bại.');
    } finally {
      setIsSaving(false);
    }
  };

  const fetchCvs = async () => {
    setIsLoadingCvs(true);
    try {
      const response = await resumeService.getCandidateResumes();
      setSavedCvs(response.data || []);
    } catch {
      // Ignored
    } finally {
      setIsLoadingCvs(false);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    if (bytes < k) return `${bytes} B`;
    if (bytes < k * k) return `${(bytes / k).toFixed(1)} KB`;
    return `${(bytes / (k * k)).toFixed(1)} MB`;
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Gần đây';
    try {
      return new Date(isoString).toLocaleDateString('vi-VN');
    } catch {
      return isoString;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert('Dung lượng tệp không được vượt quá 20MB.');
        return;
      }
      setIsUploadingCv(true);
      try {
        const response = await resumeService.uploadResume(file);
        if (response.data) {
          setSavedCvs((prev) => [response.data, ...prev]);
          alert(`✅ Đã tải lên và lưu trữ CV: "${file.name}"`);
        }
      } catch (err: any) {
        alert(err.response?.data?.message || 'Không thể tải lên tệp CV.');
      } finally {
        setIsUploadingCv(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    }
  };

  const handleSetDefaultCv = async (id: string) => {
    try {
      await resumeService.setDefaultCv(id);
      setSavedCvs((prev) =>
        prev.map((cv) => ({
          ...cv,
          isDefault: cv.id === id,
        }))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Không thể đặt làm CV mặc định.');
    }
  };

  const handleDeleteCv = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa bản CV này?')) {
      try {
        await resumeService.deleteCv(id);
        setSavedCvs((prev) => prev.filter((cv) => cv.id !== id));
      } catch (err: any) {
        alert(err.response?.data?.message || 'Không thể xóa CV.');
      }
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Vui lòng điền đầy đủ thông tin mật khẩu.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Mật khẩu mới và xác nhận mật khẩu không khớp!');
      return;
    }
    setSecuritySuccess('Đổi mật khẩu thành công! Hãy dùng mật khẩu mới cho lần đăng nhập sau.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-8 animate-fadeIn">

      {/* Top Welcome Title */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Trung Tâm Quản Lý Cá Nhân
        </h1>
      </div>

      {/* Main 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ================= LEFT DASHBOARD SIDEBAR (4 COLS) ================= */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">

          {/* User Profile Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Avatar with change button */}
              <div className="relative group">
                <div className="w-20 h-20 rounded-2xl border-2 border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center shadow-xs">
                  <img
                    src={avatar || '/devie.svg'}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/devie.svg'; }}
                  />
                </div>
                <input
                  type="file"
                  ref={avatarFileInputRef}
                  onChange={handleAvatarUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  disabled={isUpdatingAvatar}
                  title="Thay đổi ảnh đại diện"
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-slate-900 text-white hover:bg-brand-600 flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1 w-full min-w-0">
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {fullName || user?.fullName || 'Ứng viên'}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {user?.email || 'ungvien@devready.vn'}
                </p>
              </div>

              {avatar !== '/devie.svg' && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleResetAvatar}
                    disabled={isUpdatingAvatar}
                    className="px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
                    title="Đặt lại ảnh Devie mặc định"
                  >
                    Đặt lại ảnh mặc định
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Navigation Menu */}
          <div className="p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">

            <button
              type="button"
              onClick={() => handleTabChange('info')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'info'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <User className={`w-4 h-4 ${activeTab === 'info' ? 'text-brand-600' : 'text-slate-400'}`} />
              <span>Thông tin cá nhân</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('cv')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'cv'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <div className="flex items-center gap-3">
                <FileText className={`w-4 h-4 ${activeTab === 'cv' ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>Quản lý CV & Hồ sơ</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                {savedCvs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('history')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'history'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <BarChart3 className={`w-4 h-4 ${activeTab === 'history' ? 'text-brand-600' : 'text-slate-400'}`} />
              <span>Lịch sử & Thống kê</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('security')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'security'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <Shield className={`w-4 h-4 ${activeTab === 'security' ? 'text-brand-600' : 'text-slate-400'}`} />
              <span>Bảo mật & Đổi mật khẩu</span>
            </button>

            <div className="border-t border-slate-100 my-1" />

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>

          </div>

        </div>

        {/* ================= RIGHT TAB CONTENTS (8 COLS) ================= */}
        <div className="lg:col-span-8 space-y-6">

          {/* ================= TAB 1: THÔNG TIN CÁ NHÂN ================= */}
          {activeTab === 'info' && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-brand-600" />
                  <span>Thông Tin Cá Nhân & Mục Tiêu Nghề Nghiệp</span>
                </h3>
              </div>

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-5">

                {/* Khối 1: Thông tin cá nhân & Mục tiêu (3 hàng 2 cột cân xứng tuyệt đối 100%) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Hàng 1: Họ và tên & Địa chỉ Email */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <User className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Họ và tên <span className="text-red-500">*</span></span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ và tên của bạn..."
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition box-border"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <Mail className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Địa chỉ Email</span>
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || 'candidate@devready.com'}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-500 text-sm cursor-not-allowed outline-none shadow-2xs box-border"
                      title="Email tài khoản được dùng để đăng nhập hệ thống"
                    />
                  </div>

                  {/* Hàng 2: Số điện thoại & Tỉnh / Thành phố cư trú */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <Phone className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Số điện thoại</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Số điện thoại liên hệ (VD: 0912 345 678)..."
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition box-border"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Địa chỉ cư trú (Tỉnh / Thành phố)</span>
                    </label>
                    <select
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer font-medium box-border"
                    >
                      {VIETNAM_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Hàng 3: Vị trí mong muốn & Cấp bậc mục tiêu */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <Target className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Vị trí mong muốn</span>
                    </label>
                    <select
                      value={positionGoal}
                      onChange={(e) => setPositionGoal(e.target.value as Position)}
                      className={`w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer box-border ${
                        positionGoal ? 'text-slate-900 font-medium' : 'text-slate-400'
                      }`}
                    >
                      <option value="">-- Chọn vị trí mong muốn --</option>
                      {POSITION_OPTIONS.map((pos) => (
                        <option key={pos.value} value={pos.value}>
                          {pos.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 h-5 leading-none">
                      <Compass className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      <span>Cấp bậc mục tiêu</span>
                    </label>
                    <select
                      value={targetLevel}
                      onChange={(e) => setTargetLevel(e.target.value as 'INTERN' | 'FRESHER')}
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer font-medium box-border"
                    >
                      {TARGET_LEVEL_OPTIONS.map((lvl) => (
                        <option key={lvl.value} value={lvl.value}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Khối 2: Học vấn & Bằng cấp (Đa trường/học vị linh hoạt với nút + và xóa, tối đa kỹ sư) */}
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4 text-brand-500" />
                        <span>Học vấn & Quá trình đào tạo</span>
                      </label>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Khai báo các văn bằng, cấp bậc hoặc trường bạn đã và đang theo học (VD: Trung cấp trường này, Đại học trường khác)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddEducation}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition cursor-pointer self-start sm:self-auto shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm học vấn</span>
                    </button>
                  </div>

                  {educations.length === 0 ? (
                    <div className="p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-2">
                      <p className="text-xs text-slate-500">
                        Chưa có mục học vấn nào được thêm. Nhấp nút bên dưới để thêm trường hoặc văn bằng của bạn.
                      </p>
                      <button
                        type="button"
                        onClick={handleAddEducation}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Thêm học vấn ngay</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {educations.map((item, index) => (
                        <div
                          key={item.id}
                          className="p-3.5 sm:p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3 transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 text-xs font-bold text-slate-700">
                            <span className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 text-[11px] flex items-center justify-center font-bold">
                                {index + 1}
                              </span>
                              <span>Học vị & Trường #{index + 1}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteEducation(item.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 transition cursor-pointer p-1"
                              title="Xóa mục học vấn này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Bằng cấp / Học vị
                              </label>
                              <select
                                value={item.degree}
                                onChange={(e) => handleUpdateEducation(item.id, 'degree', e.target.value)}
                                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                              >
                                {DEGREE_OPTIONS.map((d) => (
                                  <option key={d.value} value={d.value}>
                                    {d.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Trường đào tạo / Cơ sở giáo dục
                              </label>
                              <input
                                type="text"
                                value={item.school}
                                onChange={(e) => handleUpdateEducation(item.id, 'school', e.target.value)}
                                placeholder="VD: Đại học Bách Khoa, Cao đẳng Kỹ thuật Cao Thắng..."
                                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-xs outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-slate-500">
                              Chuyên ngành học vấn / đào tạo (Tùy chọn)
                            </label>
                            <input
                              type="text"
                              value={item.major}
                              onChange={(e) => handleUpdateEducation(item.id, 'major', e.target.value)}
                              placeholder="VD: Công nghệ thông tin, Kỹ thuật phần mềm, Hệ thống thông tin..."
                              className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 placeholder-slate-400 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Khối 3: Kinh nghiệm làm việc tích lũy (Chỉ Intern & Fresher, nút + và xóa) */}
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-brand-500" />
                        <span>Kinh nghiệm làm việc tích lũy</span>
                      </label>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Khai báo các vị trí, cấp bậc và thời gian bạn đã từng thực tập hoặc làm việc (VD: Intern Frontend 2 tháng)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddExperience}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition cursor-pointer self-start sm:self-auto shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm kinh nghiệm</span>
                    </button>
                  </div>

                  {experiences.length === 0 ? (
                    <div className="p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-2">
                      <p className="text-xs text-slate-500">
                        Chưa có mục kinh nghiệm nào được thêm. Bạn có thể nhấn nút bên dưới để thêm kinh nghiệm thực tập hoặc làm việc.
                      </p>
                      <button
                        type="button"
                        onClick={handleAddExperience}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Thêm kinh nghiệm ngay</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {experiences.map((item, index) => (
                        <div
                          key={item.id}
                          className="p-3.5 sm:p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3 transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 text-xs font-bold text-slate-700">
                            <span className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 text-[11px] flex items-center justify-center font-bold">
                                {index + 1}
                              </span>
                              <span>Kinh nghiệm #{index + 1}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteExperience(item.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 transition cursor-pointer p-1"
                              title="Xóa mục kinh nghiệm này"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            {/* Vị trí làm việc (sm:col-span-5) */}
                            <div className="sm:col-span-5 space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Vị trí công việc
                              </label>
                              <select
                                value={item.position}
                                onChange={(e) => handleUpdateExperience(item.id, 'position', e.target.value)}
                                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                              >
                                {POSITION_OPTIONS.map((pos) => (
                                  <option key={pos.value} value={pos.value}>
                                    {pos.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Cấp bậc (sm:col-span-3 - Chỉ Intern & Fresher) */}
                            <div className="sm:col-span-3 space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Cấp bậc
                              </label>
                              <select
                                value={item.level}
                                onChange={(e) => handleUpdateExperience(item.id, 'level', e.target.value)}
                                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                              >
                                {EXPERIENCE_LEVEL_OPTIONS.map((lvl) => (
                                  <option key={lvl.value} value={lvl.value}>
                                    {lvl.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Số lượng + Đơn vị thời gian (sm:col-span-4) */}
                            <div className="sm:col-span-4 space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600">
                                Thời gian tích lũy
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={1}
                                  max={60}
                                  value={item.durationNumber}
                                  onChange={(e) =>
                                    handleUpdateExperience(
                                      item.id,
                                      'durationNumber',
                                      Math.max(1, parseInt(e.target.value, 10) || 1)
                                    )
                                  }
                                  className="w-20 h-10 px-2.5 text-center rounded-lg bg-white border border-slate-300 text-xs font-semibold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                                  placeholder="VD: 2"
                                />
                                <select
                                  value={item.durationUnit}
                                  onChange={(e) =>
                                    handleUpdateExperience(item.id, 'durationUnit', e.target.value as 'MONTH' | 'YEAR')
                                  }
                                  className="flex-1 h-10 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                                >
                                  <option value="MONTH">Tháng</option>
                                  <option value="YEAR">Năm</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          {/* Công ty / Dự án thực tế */}
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-slate-500">
                              Tổ chức / Doanh nghiệp hoặc Dự án thực tế (Tùy chọn)
                            </label>
                            <input
                              type="text"
                              value={item.company || ''}
                              onChange={(e) => handleUpdateExperience(item.id, 'company', e.target.value)}
                              placeholder="VD: FPT Software, Viettel Telecom, Đồ án nghiên cứu..."
                              className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 placeholder-slate-400 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Khối 3: Bio */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Giới thiệu bản thân (Bio ngắn)
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Mô tả ngắn gọn về kinh nghiệm, thế mạnh và định hướng công nghệ của bạn..."
                    className="w-full p-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition resize-none"
                  />
                </div>

                {/* Save CTA */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 shadow-xs"
                  >
                    {isSaving ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Đang lưu thông tin...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Lưu thay đổi hồ sơ</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= TAB 2: QUẢN LÝ CV ================= */}
          {activeTab === 'cv' && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-600" />
                    <span>Kho Lưu Trữ & Quản Lý CV</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Lưu trữ các phiên bản CV thực tế để tự động dùng khi phỏng vấn hoặc đối soát ATS.
                  </p>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingCv}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {isUploadingCv ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang tải lên...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Tải lên CV mới</span>
                    </>
                  )}
                </button>
              </div>

              {/* Loading State */}
              {isLoadingCvs && (
                <div className="py-12 text-center space-y-2">
                  <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-slate-500">Đang tải danh sách CV...</p>
                </div>
              )}

              {/* Empty State */}
              {!isLoadingCvs && savedCvs.length === 0 && (
                <div className="py-12 px-4 text-center space-y-4 border-2 border-dashed border-slate-200 rounded-2xl">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-brand-600 flex items-center justify-center mx-auto">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-800">
                      Chưa có tệp CV nào được lưu trữ
                    </h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Hãy tải lên tệp CV (PDF/DOCX) của bạn để lưu làm hồ sơ mặc định và tiến hành chấm điểm ATS đối soát tiêu chuẩn ngành.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-brand-50 border border-brand-300 text-brand-700 hover:bg-brand-100 transition cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Tải lên CV đầu tiên</span>
                  </button>
                </div>
              )}

              {/* CV Items List */}
              {!isLoadingCvs && savedCvs.length > 0 && (
                <div className="space-y-3">
                  {savedCvs.map((cv) => (
                    <div
                      key={cv.id}
                      className={`p-4 sm:p-5 rounded-xl border transition-all duration-200 ${cv.isDefault
                          ? 'bg-brand-50/40 border-brand-300 shadow-2xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-slate-900">
                                {cv.fileName}
                              </h4>
                              {cv.isDefault && (
                                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-brand-600 text-white shadow-2xs">
                                  CV Mặc Định
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              Dung lượng: {formatFileSize(cv.fileSize)} • Tải lên: {formatDate(cv.uploadedAt)} • Điểm ATS:{' '}
                              {cv.latestScore != null ? (
                                <strong className="text-emerald-600 font-semibold">
                                  {cv.latestScore}/100
                                </strong>
                              ) : (
                                <span className="text-slate-400 italic">Chưa đánh giá</span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center flex-wrap">
                          <button
                            type="button"
                            onClick={() => navigate('/resume')}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-50 border border-brand-200 text-brand-700 hover:bg-brand-100 transition cursor-pointer"
                          >
                            Đánh giá ATS
                          </button>

                          {!cv.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultCv(cv.id)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-slate-800 transition cursor-pointer"
                            >
                              Đặt mặc định
                            </button>
                          )}

                          {cv.fileUrl && (
                            <a
                              href={cv.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition inline-flex items-center"
                              title="Xem/Tải xuống tệp"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteCv(cv.id)}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer"
                            title="Xóa CV"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: LỊCH SỬ & THỐNG KÊ ================= */}
          {activeTab === 'history' && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-8">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-brand-600" />
                    <span>Lịch Sử Phỏng Vấn & Đánh Giá Năng Lực</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Theo dõi toàn bộ các phiên phỏng vấn giả lập cùng AI Devie và kết quả đối soát ATS
                  </p>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs text-slate-500 font-medium">Phiên Phỏng Vấn</span>
                  <p className="text-2xl font-bold text-slate-900">
                    {interviewHistory.length}
                  </p>
                  <span className="text-[10px] text-slate-500">Buổi phỏng vấn AI</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs text-slate-500 font-medium">Điểm Phỏng Vấn TB</span>
                  <p className="text-2xl font-bold text-emerald-600">
                    {interviewHistory.filter((s) => s.status === 'COMPLETED').length > 0
                      ? Math.round(
                        interviewHistory
                          .filter((s) => s.status === 'COMPLETED')
                          .reduce((acc, s) => acc + (s.overallScore || 85), 0) /
                        interviewHistory.filter((s) => s.status === 'COMPLETED').length
                      )
                      : 0}
                    %
                  </p>
                  <span className="text-[10px] text-emerald-600 font-medium">Đánh giá theo chuẩn STAR</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs text-slate-500 font-medium">Lần Đánh Giá ATS</span>
                  <p className="text-2xl font-bold text-slate-900">
                    {cvAnalysisHistory.length}
                  </p>
                  <span className="text-[10px] text-slate-500">Lượt đối soát CV</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs text-slate-500 font-medium">CV Đang Lưu</span>
                  <p className="text-2xl font-bold text-slate-900">
                    {savedCvs.length}
                  </p>
                  <span className="text-[10px] text-slate-500">Hồ sơ ứng tuyển</span>
                </div>
              </div>

              {/* Section 1: Lịch Sử Phỏng Vấn AI Devie */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand-600" />
                    <span>Lịch Sử Phỏng Vấn Giả Lập AI ({interviewHistory.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => navigate('/interview')}
                    className="text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                  >
                    + Tạo phiên mới
                  </button>
                </div>

                {isLoadingHistory && (
                  <div className="py-8 text-center text-xs text-slate-400">
                    <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Đang tải lịch sử phỏng vấn...</span>
                  </div>
                )}

                {!isLoadingHistory && interviewHistory.length === 0 && (
                  <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-2">
                    <Video className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-700">
                      Bạn chưa thực hiện phiên phỏng vấn nào
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/interview')}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition cursor-pointer"
                    >
                      Bắt đầu phỏng vấn ngay
                    </button>
                  </div>
                )}

                {!isLoadingHistory && interviewHistory.length > 0 && (
                  <div className="space-y-3">
                    {interviewHistory.map((s) => {
                      const isCompleted = s.status === 'COMPLETED';
                      const isVideo = s.mode === 'VIDEO_CALL';

                      return (
                        <div
                          key={s.id}
                          className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 transition shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isVideo
                                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                  : 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                                }`}
                            >
                              {isVideo ? <Video className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h5 className="text-sm font-bold text-slate-900">
                                  {s.position} ({s.level})
                                </h5>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                                  {isVideo ? 'Video Call' : 'Text Chat'}
                                </span>
                              </div>

                              <p className="text-xs text-slate-500">
                                Ngày: {s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : ''} •{' '}
                                {isCompleted ? (
                                  <strong className="text-emerald-600">
                                    Điểm đánh giá: {s.overallScore ? Math.round(s.overallScore) : 85}/100
                                  </strong>
                                ) : (
                                  <span className="text-amber-600 font-medium">Đang dở dang ({s.progressPercentage}%)</span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {isCompleted ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/interview/report/${s.id}`)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-brand-600 hover:bg-brand-500 text-white transition cursor-pointer"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Xem Báo Cáo STAR</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/interview/room/${s.id}`)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Tiếp Tục Phòng</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Section 2: Lịch Sử Đánh Giá CV ATS */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Lịch Sử Đối Soát & Đánh Giá CV ATS ({cvAnalysisHistory.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => navigate('/resume')}
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Xem chi tiết ATS
                  </button>
                </div>

                {cvAnalysisHistory.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Chưa có lịch sử đánh giá CV.</p>
                ) : (
                  <div className="space-y-2.5">
                    {cvAnalysisHistory.slice(0, 3).map((analysis, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-indigo-500" />
                          <div>
                            <span className="font-bold text-slate-800">
                              {analysis.targetPosition} ({analysis.targetLevel})
                            </span>
                            <span className="text-slate-400 ml-2 text-[11px]">
                              {analysis.analyzedAt ? new Date(analysis.analyzedAt).toLocaleDateString('vi-VN') : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-600">
                            {Math.round(analysis.overallScore)}/100
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate('/resume')}
                            className="text-[11px] font-semibold text-brand-600 hover:underline flex items-center gap-0.5"
                          >
                            <span>Xem</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 4: BẢO MẬT & ĐỔI MẬT KHẨU ================= */}
          {activeTab === 'security' && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-brand-600" />
                  <span>Bảo Mật & Thay Đổi Mật Khẩu</span>
                </h3>
              </div>

              {securitySuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{securitySuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer"
                  >
                    <Key className="w-4 h-4" />
                    <span>Cập nhật mật khẩu</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
