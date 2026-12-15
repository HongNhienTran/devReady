import React from 'react';
import {
  Mail,
  Phone,
  Calendar,
  Clock,
  Briefcase,
  MapPin,
  GraduationCap,
  FileText,
  User,
} from 'lucide-react';
import { CandidateDetailItem } from '@/types';
import {
  getInitials,
  formatDateOnly,
  formatEducation,
  formatExperience,
  ProfileCompletionInfo,
} from './candidateDetailUtils';

interface CandidateProfileCardProps {
  candidate: CandidateDetailItem;
  completion: ProfileCompletionInfo;
}

export const CandidateProfileCard: React.FC<CandidateProfileCardProps> = ({
  candidate,
  completion,
}) => {
  // Determine last active label based on latest activity
  const getLastActiveLabel = () => {
    const dates: number[] = [];
    if (candidate.createdAt) dates.push(new Date(candidate.createdAt).getTime());
    if (candidate.interviews && candidate.interviews.length > 0) {
      candidate.interviews.forEach((i) => {
        if (i.createdAt) dates.push(new Date(i.createdAt).getTime());
      });
    }
    if (candidate.cvs && candidate.cvs.length > 0) {
      candidate.cvs.forEach((c) => {
        if (c.uploadedAt) dates.push(new Date(c.uploadedAt).getTime());
      });
    }

    if (dates.length === 0) return 'Vừa mới đăng ký';
    const maxTime = Math.max(...dates);
    const diffMs = Date.now() - maxTime;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays <= 0 && diffHours <= 1) return 'Vừa mới hoạt động';
    if (diffDays <= 0) return `${diffHours} giờ trước`;
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return formatDateOnly(new Date(maxTime).toISOString());
  };

  const initials = getInitials(candidate.fullName);

  return (
    <section className="bg-white rounded-2xl  shadow-xs overflow-hidden">
      {/* Top Banner: Avatar, Identity & Key Contact Info (User ID removed as requested) */}
      <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-linear-to-r from-blue-50/40 via-white to-white">
        <div className="flex items-start sm:items-center gap-5 sm:gap-6">
          {/* Avatar with Blue-600 background & High Contrast Initials */}
          {candidate.avatar ? (
            <img
              src={candidate.avatar}
              alt={candidate.fullName || 'Candidate Avatar'}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-blue-200 shadow-sm shrink-0"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl sm:text-3xl font-extrabold tracking-wider shrink-0 shadow-md shadow-blue-500/10 border-2 border-blue-100">
              {initials}
            </div>
          )}

          <div className="space-y-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {candidate.fullName || 'Chưa cập nhật họ tên'}
            </h1>

            {/* Candidate Metadata List */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-slate-600 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <strong className="text-slate-900">Email:</strong> {candidate.email}
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                <strong className="text-slate-900">SĐT:</strong> {candidate.phone || 'Chưa cập nhật'}
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                <strong className="text-slate-900">Tham gia:</strong> {formatDateOnly(candidate.createdAt)}
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <strong className="text-slate-900">Hoạt động:</strong> {getLastActiveLabel()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Body: Completion Bar & Candidate Profile Details */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Header: Mức độ hoàn thiện hồ sơ + Badge + Progress bar */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                Mức độ hoàn thiện hồ sơ (candidate_profiles)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {completion.percentage}% ({completion.filledCount}/{completion.totalFields})
              </span>
            </div>

            {/* Progress bar on right */}
            <div className="w-40 sm:w-56 h-2.5 bg-slate-200/80 rounded-full overflow-hidden shrink-0">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-500">
            {completion.missingLabels.length > 0
              ? `Các trường còn thiếu: ${completion.missingLabels.join(', ')}.`
              : 'Hồ sơ đã được điền đầy đủ các thông tin cá nhân.'}
          </p>
        </div>

        {/* 5 Cards Grid */}
        <div className="space-y-4">
          {/* Hàng 1: 3 cột (Mục tiêu vị trí, Địa chỉ hiện tại, Học vấn & Bằng cấp) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: Mục tiêu vị trí & nghề nghiệp */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Mục tiêu vị trí & nghề nghiệp
                </span>
              </div>
              {candidate.positionGoal ? (
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/20 text-xs sm:text-[13px] font-semibold text-slate-900 min-h-[46px] flex items-center">
                  {candidate.positionGoal}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-200/90 bg-white text-xs sm:text-[13px] font-normal text-slate-500 min-h-[46px] flex items-center">
                  Chưa thiết lập vị trí mục tiêu
                </div>
              )}
            </div>

            {/* Card 2: Địa chỉ hiện tại */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Địa chỉ hiện tại
                </span>
              </div>
              {candidate.address ? (
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/20 text-xs sm:text-[13px] font-semibold text-slate-900 min-h-[46px] flex items-center">
                  {candidate.address}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-200/90 bg-white text-xs sm:text-[13px] font-normal text-slate-500 min-h-[46px] flex items-center">
                  Chưa cập nhật địa chỉ
                </div>
              )}
            </div>

            {/* Card 3: Học vấn & Bằng cấp */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Học vấn & Bằng cấp
                </span>
              </div>
              {candidate.education ? (
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/20 text-xs sm:text-[13px] font-semibold text-slate-900 min-h-[46px] flex items-center">
                  {formatEducation(candidate.education)}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-200/90 bg-white text-xs sm:text-[13px] font-normal text-slate-500 min-h-[46px] flex items-center">
                  Chưa cập nhật thông tin học vấn
                </div>
              )}
            </div>
          </div>

          {/* Hàng 2: 2 cột (Giới thiệu bản thân Bio, Kinh nghiệm làm việc & Dự án) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Card 4: Giới thiệu bản thân (Bio) */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <User className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Giới thiệu bản thân (Bio)
                </span>
              </div>
              {candidate.bio ? (
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/20 text-xs sm:text-[13px] font-medium text-slate-900 min-h-[72px] flex items-start leading-relaxed whitespace-pre-line">
                  {candidate.bio}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-200/90 bg-white text-xs sm:text-[13px] font-normal text-slate-500 min-h-[72px] flex items-start">
                  Ứng viên chưa viết phần giới thiệu bản thân (Bio).
                </div>
              )}
            </div>

            {/* Card 5: Kinh nghiệm làm việc & Dự án */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 flex flex-col justify-between shadow-2xs">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Kinh nghiệm làm việc & Dự án
                </span>
              </div>
              {candidate.experience ? (
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/20 text-xs sm:text-[13px] font-medium text-slate-900 min-h-[72px] flex items-start leading-relaxed whitespace-pre-line">
                  {formatExperience(candidate.experience)}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-dashed border-blue-200/90 bg-white text-xs sm:text-[13px] font-normal text-slate-500 min-h-[72px] flex items-start">
                  Chưa có thông tin kinh nghiệm làm việc chi tiết nào được ghi nhận.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
