import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { candidateService } from '@/services/candidateService';
import { resumeService, CvItem } from '@/services/resumeService';
import { interviewService } from '@/services/interviewService';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import {
  Position,
  InterviewSession,
  ProfileTab,
  EducationItem,
  ExperienceItem,
} from '@/types';
import { ProfileSidebar } from '@/components/profile/ProfileSidebar';
import { ProfileInfoTab } from '@/components/profile/ProfileInfoTab';
import { ProfileCvTab } from '@/components/profile/ProfileCvTab';
import { ProfileHistoryTab } from '@/components/profile/ProfileHistoryTab';
import { ProfileSecurityTab } from '@/components/profile/ProfileSecurityTab';
import { ResumeInvalidCvModal } from '@/components/resume/ResumeInvalidCvModal';

// Re-export types for backward compatibility
export type { ProfileTab, EducationItem, ExperienceItem };

export const ProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const hasPassword = user?.hasPassword !== false;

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

  // ================= PROFILE FORM STATES =================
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

  // Education Handlers
  const handleAddEducation = () => {
    setEducations((prev) => [
      ...prev,
      {
        id: `edu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        degree: 'Kỹ sư',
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

  // Experience Handlers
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

  // ================= CV MANAGEMENT STATES =================
  const [savedCvs, setSavedCvs] = useState<CvItem[]>([]);
  const [isLoadingCvs, setIsLoadingCvs] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isInvalidCvModalOpen, setIsInvalidCvModalOpen] = useState(false);
  const [invalidCvError, setInvalidCvError] = useState<string | null>(null);
  const [invalidCvFileName, setInvalidCvFileName] = useState<string | null>(null);

  // ================= INTERVIEW & ATS HISTORY STATES =================
  const [interviewHistory, setInterviewHistory] = useState<InterviewSession[]>([]);
  const [cvAnalysisHistory, setCvAnalysisHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // ================= SECURITY TAB STATES =================
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState<string | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const passwordTimerRef = useRef<number | null>(null);

  // Dọn timer chuyển trang sau khi đổi mật khẩu nếu component bị unmount trước đó
  useEffect(() => {
    return () => {
      if (passwordTimerRef.current !== null) {
        window.clearTimeout(passwordTimerRef.current);
        passwordTimerRef.current = null;
      }
    };
  }, []);

  // ================= FETCH PROFILE =================
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const res = await candidateService.getProfile();
        if (res.success && res.data) {
          const data = res.data;
          setProfile(data);
          setFullName(data.fullName || user?.fullName || '');
          setPhone(data.phone || '');
          setAddress(data.address || 'TP. Hồ Chí Minh');
          setBio(data.bio || '');
          setPositionGoal(data.positionGoal || 'FRONTEND_DEVELOPER');

          // Parse Education JSON
          if (data.education) {
            try {
              const parsed = JSON.parse(data.education);
              if (Array.isArray(parsed)) {
                setEducations(parsed);
              } else {
                setEducations([
                  {
                    id: 'edu_default',
                    degree: 'Đại học / Cử nhân',
                    school: String(data.education),
                    major: '',
                  },
                ]);
              }
            } catch {
              setEducations([
                {
                  id: 'edu_default',
                  degree: 'Đại học / Cử nhân',
                  school: String(data.education),
                  major: '',
                },
              ]);
            }
          }

          // Parse Experience JSON
          if (data.experience) {
            try {
              const parsed = JSON.parse(data.experience);
              if (Array.isArray(parsed)) {
                setExperiences(parsed);
              }
            } catch {
              setExperiences([]);
            }
          }

          if (data.avatar) {
            setAvatar(data.avatar);
          }
        }
      } catch {
        setErrorMessage('Không thể tải thông tin hồ sơ. Vui lòng thử lại sau.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // ================= FETCH CVS =================
  const fetchCvs = async () => {
    try {
      setIsLoadingCvs(true);
      const res = await resumeService.getCandidateResumes();
      setSavedCvs(res.data || []);
    } catch {
      setSavedCvs([]);
    } finally {
      setIsLoadingCvs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'cv' || activeTab === 'history') {
      fetchCvs();
    }
  }, [activeTab]);

  // ================= FETCH HISTORY =================
  useEffect(() => {
    if (activeTab === 'history') {
      const fetchHistory = async () => {
        try {
          setIsLoadingHistory(true);
          const history = await interviewService.getCandidateInterviewHistory();
          setInterviewHistory(history || []);

          try {
            const analysesRes = await resumeService.getCandidateAnalysisHistory();
            setCvAnalysisHistory(analysesRes.data || []);
          } catch {
            setCvAnalysisHistory([]);
          }
        } catch {
          setInterviewHistory([]);
        } finally {
          setIsLoadingHistory(false);
        }
      };

      fetchHistory();
    }
  }, [activeTab]);

  // ================= SAVE PROFILE =================
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setSuccessMessage(null);
      setErrorMessage(null);

      const educationPayload = JSON.stringify(educations);
      const experiencePayload = JSON.stringify(experiences);

      const updatedRes = await candidateService.updateProfile({
        fullName,
        phone,
        address,
        bio,
        education: educationPayload,
        experience: experiencePayload,
      });

      let latestProfile = updatedRes.data;
      if (positionGoal) {
        const goalRes = await candidateService.setCareerGoals({
          positionGoal,
        });
        if (goalRes.data) {
          latestProfile = goalRes.data;
        }
      }

      setProfile(latestProfile);
      setSuccessMessage('Hồ sơ cá nhân và mục tiêu nghề nghiệp đã được lưu thành công!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || 'Có lỗi xảy ra khi lưu hồ sơ. Vui lòng thử lại.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ================= AVATAR HANDLERS =================
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, JPEG, WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Kích thước ảnh không được vượt quá 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        setIsUpdatingAvatar(true);
        await candidateService.updateProfile({ avatar: base64Data });
        setAvatar(base64Data);
      } catch {
        alert('Không thể tải ảnh lên máy chủ. Vui lòng thử lại.');
      } finally {
        setIsUpdatingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetAvatar = async () => {
    try {
      setIsUpdatingAvatar(true);
      await candidateService.updateProfile({ avatar: '/devie.svg' });
      setAvatar('/devie.svg');
    } catch {
      alert('Không thể đặt lại ảnh mặc định.');
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  // ================= CV HANDLERS =================
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingCv(true);
      const res = await resumeService.uploadResume(file);
      if (res.data) {
        setSavedCvs((prev) => [res.data, ...prev]);
      }
    } catch (err: any) {
      const statusCode = err?.status || err?.code || err?.response?.data?.status || err?.response?.status;
      const msg = err?.message || err?.response?.data?.message || (typeof err === 'string' ? err : 'Không thể tải lên CV.');
      const lowerMsg = String(msg).toLowerCase();
      
      const isInvalidCv = statusCode === 3004 || statusCode === 3005 ||
        lowerMsg.includes('không đạt chuẩn') ||
        lowerMsg.includes('không đủ tiêu chuẩn') || 
        lowerMsg.includes('thiếu danh mục') || 
        lowerMsg.includes('số lượng từ') || 
        lowerMsg.includes('hồ sơ ứng tuyển') ||
        lowerMsg.includes('không phải là một bản cv') ||
        lowerMsg.includes('chi tiết lỗi') ||
        lowerMsg.includes('chuẩn ats') ||
        lowerMsg.includes('gatekeeper') ||
        lowerMsg.includes('hình ảnh') ||
        lowerMsg.includes('file scan') ||
        lowerMsg.includes('text layer') ||
        lowerMsg.includes('tử huyệt ats') ||
        lowerMsg.includes('invalid_resume_content') ||
        lowerMsg.includes('resume_scanned_or_image_only');

      if (isInvalidCv) {
        setInvalidCvError(msg);
        setInvalidCvFileName(file.name);
        setIsInvalidCvModalOpen(true);
      } else {
        alert(msg);
      }
    } finally {
      setIsUploadingCv(false);
      e.target.value = '';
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
    } catch {
      alert('Không thể đặt CV làm mặc định.');
    }
  };

  const handleDeleteCv = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tệp CV này khỏi kho lưu trữ không?')) return;
    try {
      await resumeService.deleteCv(id);
      setSavedCvs((prev) => prev.filter((cv) => cv.id !== id));
    } catch {
      alert('Không thể xóa CV.');
    }
  };

  // ================= SECURITY HANDLERS =================
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUpdatingPassword) return;
    setSecuritySuccess(null);
    setSecurityError(null);

    if ((hasPassword && !currentPassword.trim()) || !newPassword.trim() || !confirmPassword.trim()) {
      setSecurityError('Vui lòng điền đầy đủ thông tin mật khẩu.');
      return;
    }

    if (newPassword.length < 6 || newPassword.length > 50) {
      setSecurityError('Mật khẩu mới phải từ 6 đến 50 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError('Mật khẩu mới và xác nhận mật khẩu không khớp!');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await authService.changePassword(hasPassword ? currentPassword : undefined, newPassword);
      setSecuritySuccess((hasPassword ? 'Đổi mật khẩu thành công!' : 'Đặt mật khẩu thành công!') + ' Đang chuyển về trang đăng nhập...');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      // Backend đã vô hiệu hóa mọi token (kể cả phiên hiện tại) nên cần đăng nhập lại bằng mật khẩu mới.
      // Giữ trạng thái "đang xử lý" cho tới khi chuyển trang để tránh gửi lại form.
      if (passwordTimerRef.current !== null) {
        window.clearTimeout(passwordTimerRef.current);
      }
      passwordTimerRef.current = window.setTimeout(() => {
        passwordTimerRef.current = null;
        // Backend đã thu hồi token khi đổi mật khẩu, không cần gọi /auth/logout nữa
        logout(true);
        navigate('/login');
      }, 1500);
    } catch (err: any) {
      setSecurityError(
        err?.message || err?.response?.data?.message || 'Không thể đổi mật khẩu lúc này.'
      );
      setIsUpdatingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Helpers
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Vừa xong';
    return new Date(dateString).toLocaleDateString('vi-VN');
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
        {/* LEFT DASHBOARD SIDEBAR (4 COLS) */}
        <ProfileSidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          savedCvsCount={savedCvs.length}
          fullName={fullName || user?.fullName || ''}
          bio={bio}
          avatar={avatar}
          onAvatarUpload={handleAvatarUpload}
          onResetAvatar={handleResetAvatar}
          isUpdatingAvatar={isUpdatingAvatar}
          onLogout={handleLogout}
        />

        {/* RIGHT TAB CONTENTS (8 COLS) */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === 'info' && (
            <ProfileInfoTab
              fullName={fullName}
              setFullName={setFullName}
              userEmail={user?.email || 'candidate@devready.com'}
              phone={phone}
              setPhone={setPhone}
              address={address}
              setAddress={setAddress}
              positionGoal={positionGoal}
              setPositionGoal={setPositionGoal}
              targetLevel={targetLevel}
              setTargetLevel={setTargetLevel}
              educations={educations}
              onAddEducation={handleAddEducation}
              onUpdateEducation={handleUpdateEducation}
              onDeleteEducation={handleDeleteEducation}
              experiences={experiences}
              onAddExperience={handleAddExperience}
              onUpdateExperience={handleUpdateExperience}
              onDeleteExperience={handleDeleteExperience}
              bio={bio}
              setBio={setBio}
              isSaving={isSaving}
              onSaveProfile={handleSaveProfile}
              successMessage={successMessage}
              errorMessage={errorMessage}
            />
          )}

          {activeTab === 'cv' && (
            <ProfileCvTab
              savedCvs={savedCvs}
              isLoadingCvs={isLoadingCvs}
              isUploadingCv={isUploadingCv}
              onFileUpload={handleFileUpload}
              onSetDefaultCv={handleSetDefaultCv}
              onDeleteCv={handleDeleteCv}
              formatFileSize={formatFileSize}
              formatDate={formatDate}
            />
          )}

          {activeTab === 'history' && (
            <ProfileHistoryTab
              interviewHistory={interviewHistory}
              cvAnalysisHistory={cvAnalysisHistory}
              savedCvsCount={savedCvs.length}
              isLoadingHistory={isLoadingHistory}
            />
          )}

          {activeTab === 'security' && (
            <ProfileSecurityTab
              currentPassword={currentPassword}
              setCurrentPassword={setCurrentPassword}
              newPassword={newPassword}
              setNewPassword={setNewPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
              onUpdatePassword={handleUpdatePassword}
              isUpdatingPassword={isUpdatingPassword}
              securitySuccess={securitySuccess}
              securityError={securityError}
              hasPassword={hasPassword}
            />
          )}
        </div>
      </div>

      {/* Invalid CV Gatekeeper Pop-up Modal */}
      <ResumeInvalidCvModal
        isOpen={isInvalidCvModalOpen}
        onClose={() => setIsInvalidCvModalOpen(false)}
        errorMessage={invalidCvError}
        fileName={invalidCvFileName}
        onSelectAnotherFile={() => {
          setIsInvalidCvModalOpen(false);
          const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
          if (fileInput) {
            fileInput.value = '';
            fileInput.click();
          }
        }}
      />
    </div>
  );
};

export default ProfilePage;
