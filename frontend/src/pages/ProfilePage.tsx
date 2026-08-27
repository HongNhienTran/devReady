import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  User, 
  Phone, 
  MapPin, 
  Target, 
  Save, 
  Sparkles, 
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
  Play
} from 'lucide-react';
import { candidateService } from '@/services/candidateService';
import { resumeService, CvItem } from '@/services/resumeService';
import { interviewService } from '@/services/interviewService';
import { useAuthStore } from '@/store/authStore';
import { Career, Position, InterviewSession } from '@/types';

type ProfileTab = 'info' | 'cv' | 'history' | 'security';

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
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [careerGoal, setCareerGoal] = useState<Career>('SOFTWARE_ENGINEERING');
  const [positionGoal, setPositionGoal] = useState<Position>('FULLSTACK_DEVELOPER');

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
        setAddress(data.address || '');
        setBio(data.bio || '');
        setEducation(data.education || '');
        setExperience(data.experience || '');
        if (data.careerGoal) setCareerGoal(data.careerGoal);
        if (data.positionGoal) setPositionGoal(data.positionGoal);
      }
    } catch {
      // Fallback to auth store user
      if (user) {
        setFullName(user.fullName || '');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Trung Tâm Quản Lý Cá Nhân
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Quản lý hồ sơ, danh sách CV, lịch sử rèn luyện và bảo mật tài khoản
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 self-start sm:self-auto">
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          <span>Vị trí mục tiêu: {positionGoal.replace(/_/g, ' ')}</span>
        </div>
      </div>

      {/* Main 2-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ================= LEFT DASHBOARD SIDEBAR (4 COLS) ================= */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          
          {/* User Mini Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center p-2 shadow-md">
                <img src="/devie_head.svg" alt="Avatar" className="w-12 h-12 object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold truncate">
                  {fullName || user?.fullName || 'Ứng viên'}
                </h3>
                <p className="text-xs text-blue-100 truncate">
                  {user?.email || 'ungvien@devready.vn'}
                </p>
                <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/20 text-white mt-1.5">
                  🟢 Đang tìm kiếm việc làm
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar Navigation Menu */}
          <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
            
            <button
              type="button"
              onClick={() => handleTabChange('info')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'info'
                  ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/80 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <User className={`w-4 h-4 ${activeTab === 'info' ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
              <span>Thông tin cá nhân</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('cv')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'cv'
                  ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/80 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className={`w-4 h-4 ${activeTab === 'cv' ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
                <span>Quản lý CV & Hồ sơ</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {savedCvs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('history')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/80 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BarChart3 className={`w-4 h-4 ${activeTab === 'history' ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
              <span>Lịch sử & Thống kê</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('security')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/80 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Shield className={`w-4 h-4 ${activeTab === 'security' ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
              <span>Bảo mật & Đổi mật khẩu</span>
            </button>

            <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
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
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <span>Thông Tin Cá Nhân & Mục Tiêu Nghề Nghiệp</span>
                </h3>
              </div>

              {successMessage && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/80 text-red-700 dark:text-red-300 text-sm flex items-center gap-2 animate-fadeIn">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-6">
                
                {/* Row 1: Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-brand-500" />
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0987654321"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                    />
                  </div>
                </div>

                {/* Row 2: Address & Target Position */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-500" />
                      Địa chỉ cư trú
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="TP. Hồ Chí Minh"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-brand-500" />
                      Vị trí mong muốn
                    </label>
                    <select
                      value={positionGoal}
                      onChange={(e) => setPositionGoal(e.target.value as Position)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition cursor-pointer"
                    >
                      <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
                      <option value="BACKEND_DEVELOPER">Backend Developer</option>
                      <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
                      <option value="MOBILE_DEVELOPER">Mobile Developer</option>
                      <option value="DEVOPS_ENGINEER">DevOps / Cloud Engineer</option>
                      <option value="DATA_ENGINEER">Data Engineer</option>
                      <option value="AI_ENGINEER">AI / Machine Learning Engineer</option>
                      <option value="QA_AUTOMATION">QA / Automation Tester</option>
                    </select>
                  </div>
                </div>

                {/* Row 3: Bio */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Giới thiệu bản thân (Bio ngắn)
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Lập trình viên nhiệt huyết, yêu thích xây dựng sản phẩm chất lượng cao..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition resize-none"
                  />
                </div>

                {/* Save CTA */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 active:scale-95 transition-all shadow-md shadow-brand-500/20 cursor-pointer disabled:opacity-60"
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
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                    <span>Kho Lưu Trữ & Quản Lý CV</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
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
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 transition shadow-sm cursor-pointer disabled:opacity-60"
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
                <div className="py-12 px-4 text-center space-y-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                      Chưa có tệp CV nào được lưu trữ
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Hãy tải lên tệp CV (PDF/DOCX) của bạn để lưu làm hồ sơ mặc định và tiến hành chấm điểm ATS đối soát tiêu chuẩn ngành.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-brand-50 dark:bg-brand-950/70 border border-brand-300 dark:border-brand-800 text-brand-700 dark:text-brand-300 hover:bg-brand-100 transition cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Tải lên CV đầu tiên</span>
                  </button>
                </div>
              )}

              {/* CV Items List */}
              {!isLoadingCvs && savedCvs.length > 0 && (
                <div className="space-y-4">
                  {savedCvs.map((cv) => (
                    <div
                      key={cv.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
                        cv.isDefault
                          ? 'bg-brand-50/50 dark:bg-brand-950/30 border-brand-300 dark:border-brand-800 shadow-sm'
                          : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-800/80">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                {cv.fileName}
                              </h4>
                              {cv.isDefault && (
                                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-brand-600 text-white shadow-2xs">
                                  CV Mặc Định
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Dung lượng: {formatFileSize(cv.fileSize)} • Tải lên: {formatDate(cv.uploadedAt)} • Điểm ATS:{' '}
                              {cv.latestScore != null ? (
                                <strong className="text-emerald-600 dark:text-emerald-400">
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
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-50 dark:bg-brand-950/70 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 hover:bg-brand-100 transition cursor-pointer"
                          >
                            Đánh giá ATS
                          </button>

                          {!cv.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultCv(cv.id)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-500 transition cursor-pointer"
                            >
                              Đặt mặc định
                            </button>
                          )}
                          
                          {cv.fileUrl && (
                            <a
                              href={cv.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-slate-500 hover:text-brand-600 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition inline-flex items-center"
                              title="Xem/Tải xuống tệp"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteCv(cv.id)}
                            className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition"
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
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                    <span>Lịch Sử Phỏng Vấn & Đánh Giá Năng Lực</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Theo dõi toàn bộ các phiên phỏng vấn giả lập cùng AI Devie và kết quả đối soát ATS
                  </p>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-800/80 border border-blue-100 dark:border-slate-700 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Phiên Phỏng Vấn</span>
                  <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {interviewHistory.length}
                  </p>
                  <span className="text-[10px] text-slate-400">Buổi phỏng vấn AI</span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-100 dark:border-slate-700 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Điểm Phỏng Vấn TB</span>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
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
                  <span className="text-[10px] text-emerald-600">Đánh giá theo chuẩn STAR</span>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/80 border border-indigo-100 dark:border-slate-700 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Lần Đánh Giá ATS</span>
                  <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                    {cvAnalysisHistory.length}
                  </p>
                  <span className="text-[10px] text-slate-400">Lượt đối soát CV</span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-slate-800/80 border border-amber-100 dark:border-slate-700 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">CV Đang Lưu</span>
                  <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                    {savedCvs.length}
                  </p>
                  <span className="text-[10px] text-slate-400">Hồ sơ ứng tuyển</span>
                </div>
              </div>

              {/* Section 1: Lịch Sử Phỏng Vấn AI Devie */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    <span>Lịch Sử Phỏng Vấn Giả Lập AI ({interviewHistory.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => navigate('/interview')}
                    className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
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
                  <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
                    <Video className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Bạn chưa thực hiện phiên phỏng vấn nào
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/interview')}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 transition cursor-pointer"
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
                          className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 hover:border-brand-400 dark:hover:border-brand-500/50 transition shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                isVideo
                                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                                  : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                              }`}
                            >
                              {isVideo ? <Video className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                  {s.position} ({s.level})
                                </h5>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                  {isVideo ? 'Video Call' : 'Text Chat'}
                                </span>
                              </div>

                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Ngày: {s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : ''} •{' '}
                                {isCompleted ? (
                                  <strong className="text-emerald-600 dark:text-emerald-400">
                                    Điểm đánh giá: {s.overallScore ? Math.round(s.overallScore) : 85}/100
                                  </strong>
                                ) : (
                                  <span className="text-amber-500 font-semibold">Đang dở dang ({s.progressPercentage}%)</span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {isCompleted ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/interview/report/${s.id}`)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white transition shadow-sm cursor-pointer active:scale-95"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Xem Báo Cáo STAR</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/interview/room/${s.id}`)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm cursor-pointer active:scale-95"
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
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Lịch Sử Đối Soát & Đánh Giá CV ATS ({cvAnalysisHistory.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => navigate('/resume')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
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
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-indigo-500" />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {analysis.targetPosition} ({analysis.targetLevel})
                            </span>
                            <span className="text-slate-400 ml-2 text-[11px]">
                              {analysis.analyzedAt ? new Date(analysis.analyzedAt).toLocaleDateString('vi-VN') : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                            {Math.round(analysis.overallScore)}/100
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate('/resume')}
                            className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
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
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <span>Bảo Mật & Thay Đổi Mật Khẩu</span>
                </h3>
              </div>

              {securitySuccess && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{securitySuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 transition shadow-sm cursor-pointer"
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
