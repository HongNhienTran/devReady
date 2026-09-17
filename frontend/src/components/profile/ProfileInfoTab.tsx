import React from 'react';
import {
  User,
  Phone,
  MapPin,
  Target,
  Compass,
  GraduationCap,
  Briefcase,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Mail,
} from 'lucide-react';
import {
  Position,
  EducationItem,
  ExperienceItem,
  DEGREE_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  TARGET_LEVEL_OPTIONS,
  POSITION_OPTIONS,
  VIETNAM_PROVINCES,
} from '@/types';

interface ProfileInfoTabProps {
  fullName: string;
  setFullName: (val: string) => void;
  userEmail: string;
  phone: string;
  setPhone: (val: string) => void;
  address: string;
  setAddress: (val: string) => void;
  positionGoal: Position | '';
  setPositionGoal: (val: Position | '') => void;
  targetLevel: 'INTERN' | 'FRESHER';
  setTargetLevel: (val: 'INTERN' | 'FRESHER') => void;
  educations: EducationItem[];
  onAddEducation: () => void;
  onUpdateEducation: (id: string, field: keyof EducationItem, value: string) => void;
  onDeleteEducation: (id: string) => void;
  experiences: ExperienceItem[];
  onAddExperience: () => void;
  onUpdateExperience: (id: string, field: keyof ExperienceItem, value: any) => void;
  onDeleteExperience: (id: string) => void;
  bio: string;
  setBio: (val: string) => void;
  isSaving: boolean;
  onSaveProfile: (e: React.FormEvent) => void;
  successMessage: string | null;
  errorMessage: string | null;
}

export const ProfileInfoTab: React.FC<ProfileInfoTabProps> = ({
  fullName,
  setFullName,
  userEmail,
  phone,
  setPhone,
  address,
  setAddress,
  positionGoal,
  setPositionGoal,
  targetLevel,
  setTargetLevel,
  educations,
  onAddEducation,
  onUpdateEducation,
  onDeleteEducation,
  experiences,
  onAddExperience,
  onUpdateExperience,
  onDeleteExperience,
  bio,
  setBio,
  isSaving,
  onSaveProfile,
  successMessage,
  errorMessage,
}) => {
  return (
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

      <form onSubmit={onSaveProfile} className="space-y-5">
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
              value={userEmail || 'candidate@devready.com'}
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
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-brand-600" />
              <span>Học vấn & Quá trình đào tạo ({educations.length})</span>
            </label>
            <button
              type="button"
              onClick={onAddEducation}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition cursor-pointer border border-brand-200 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm học vấn</span>
            </button>
          </div>

          {educations.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
              <p className="text-xs text-slate-500">
                Chưa có thông tin học vấn. Bạn có thể thêm trường Đại học, Cao đẳng, Trung cấp hoặc Khóa đào tạo nghề.
              </p>
              <button
                type="button"
                onClick={onAddEducation}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm học vấn ngay</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {educations.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold">
                        {index + 1}
                      </span>
                      Học vị / Bằng cấp #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteEducation(item.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition cursor-pointer"
                      title="Xóa mục học vấn này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Bằng cấp / Học vị */}
                    <div className="sm:col-span-4 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Bằng cấp / Học vị <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={item.degree}
                        onChange={(e) => onUpdateEducation(item.id, 'degree', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition cursor-pointer font-medium"
                      >
                        {DEGREE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Tên trường đào tạo */}
                    <div className="sm:col-span-5 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Tên trường đào tạo / Trung tâm <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={item.school}
                        onChange={(e) => onUpdateEducation(item.id, 'school', e.target.value)}
                        placeholder="VD: ĐH Bách Khoa, CĐ Kỹ Thuật, VTC Academy..."
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 placeholder-slate-400 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition"
                      />
                    </div>

                    {/* Chuyên ngành */}
                    <div className="sm:col-span-3 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Chuyên ngành đào tạo
                      </label>
                      <input
                        type="text"
                        value={item.major}
                        onChange={(e) => onUpdateEducation(item.id, 'major', e.target.value)}
                        placeholder="VD: CNTT, Phần mềm..."
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 placeholder-slate-400 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Khối 3: Kinh nghiệm làm việc thực tế */}
        <div className="space-y-3 pt-3 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-brand-600" />
              <span>Kinh nghiệm làm việc & Dự án ({experiences.length})</span>
            </label>
            <button
              type="button"
              onClick={onAddExperience}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition cursor-pointer border border-brand-200 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm kinh nghiệm</span>
            </button>
          </div>

          {experiences.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
              <p className="text-xs text-slate-500">
                Chưa có kinh nghiệm làm việc nào được thêm. Hãy thêm kinh nghiệm thực tập hoặc dự án thực tế của bạn!
              </p>
              <button
                type="button"
                onClick={onAddExperience}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm kinh nghiệm ngay</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {experiences.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold">
                        {index + 1}
                      </span>
                      Kinh nghiệm #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExperience(item.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition cursor-pointer"
                      title="Xóa mục kinh nghiệm này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Vị trí */}
                    <div className="sm:col-span-5 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Vị trí đảm nhiệm <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={item.position}
                        onChange={(e) => onUpdateExperience(item.id, 'position', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition cursor-pointer font-medium"
                      >
                        {POSITION_OPTIONS.map((pos) => (
                          <option key={pos.value} value={pos.value}>
                            {pos.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Cấp bậc */}
                    <div className="sm:col-span-4 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Cấp bậc <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={item.level}
                        onChange={(e) => onUpdateExperience(item.id, 'level', e.target.value)}
                        className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition cursor-pointer font-medium"
                      >
                        {EXPERIENCE_LEVEL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Thời gian làm việc */}
                    <div className="sm:col-span-3 space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Thời gian tích lũy
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={item.durationNumber || 1}
                          onChange={(e) => onUpdateExperience(item.id, 'durationNumber', parseInt(e.target.value) || 1)}
                          className="w-16 h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs text-center outline-none focus:ring-1 focus:ring-brand-500 font-semibold"
                        />
                        <select
                          value={item.durationUnit}
                          onChange={(e) => onUpdateExperience(item.id, 'durationUnit', e.target.value)}
                          className="flex-1 h-9 px-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer font-medium"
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
                      onChange={(e) => onUpdateExperience(item.id, 'company', e.target.value)}
                      placeholder="VD: FPT Software, Viettel Telecom, Đồ án nghiên cứu..."
                      className="w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 placeholder-slate-400 text-xs outline-none focus:ring-1 focus:ring-brand-500 transition"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Khối 4: Bio ngắn */}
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

        {/* Action Button */}
        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Đang lưu...</span>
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
  );
};
