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
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl sm:text-3xl font-black tracking-wider shrink-0 shadow-md shadow-blue-500/10 border-2 border-blue-100">
              {initials}
            </div>
          )}

          <div className="space-y-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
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

      {/* Profile Body: Completion Bar & Candidate Profile Details (With generous padding) */}
      <div className="p-6 sm:p-8">
        {/* Khung tổng: Mức độ hoàn thiện hồ sơ */}
        <div className="border-t-2 border-b-2 border-blue-400 bg-white sm:p-6 ">
          <h3 className="font-bold uppercase ">
            Mức độ hoàn thiện hồ sơ
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed pb-2">
            {completion.missingLabels.length > 0
              && `Các trường còn thiếu: ${completion.missingLabels.join(', ')}.`
            }
          </p>
          {/* Profile Information */}
          <div className="space-y-3">

            {/* Hàng 1: Position Goal, Address, Education */}
            <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6">

              {/* Item 1: Position Goal */}
              <div className="bg-white flex flex-col gap-2 shadow-2xs ">
                <div className="flex items-center gap-2.5 text-slate-700 ">
                  <Briefcase className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Mục tiêu vị trí & nghề nghiệp
                  </span>
                </div>
                {candidate.positionGoal ? (
                  <div className="rounded-xl bg-slate-50/70 border border-slate-500 text-sm font-semibold text-slate-900 min-h-[50px] flex items-center">
                    {candidate.positionGoal}
                  </div>
                ) : (
                  <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50/70 border border-slate-500 text-xs sm:text-sm font-medium text-slate-500  min-h-[50px] flex items-center">
                    Chưa thiết lập vị trí mục tiêu
                  </div>
                )}
              </div>

              {/* Item 2: Current Address */}
              <div className="bg-white flex flex-col gap-2 shadow-2xs ">
                <div className="flex items-center gap-2.5 text-slate-700 ">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Địa chỉ hiện tại
                  </span>
                </div>
                {candidate.address ? (
                  <div className="rounded-xl bg-slate-50/70 border border-slate-500 text-sm font-semibold text-slate-900 min-h-[50px] flex items-center">
                    {candidate.address}
                  </div>
                ) : (
                  <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50/70 border border-slate-500 text-xs sm:text-sm font-medium text-slate-500  min-h-[50px] flex items-center">
                    Chưa cập nhật địa chỉ
                  </div>
                )}
              </div>

              {/* Item 3: Education */}
              <div className="bg-white flex flex-col gap-2 shadow-2xs ">
                <div className="flex items-center gap-2.5 text-slate-700 ">
                  <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Học vấn & Bằng cấp
                  </span>
                </div>
                {candidate.education ? (
                  <div className="rounded-xl bg-slate-50/70 border border-slate-500 text-sm font-semibold text-slate-900 min-h-[50px] flex items-center">
                    {candidate.education}
                  </div>
                ) : (
                  <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50/70 border border-slate-500 text-xs sm:text-sm font-medium text-slate-500  min-h-[50px] flex items-center">
                    Chưa cập nhật thông tin học vấn
                  </div>
                )}
              </div>

            </div>

            {/* Hàng 2: Bio & Experience */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">

              {/* Item 4: Bio */}
              <div className="bg-white flex flex-col gap-2 shadow-2xs ">
                <div className="flex items-center gap-2.5 text-slate-700 ">
                  <User className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Giới thiệu bản thân
                  </span>
                </div>
                {candidate.bio ? (
                  <div className="rounded-xl bg-slate-50/70 border border-slate-500 text-sm font-semibold text-slate-900 min-h-[100px] flex items-center">
                    {candidate.bio}
                  </div>
                ) : (
                  <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50/70 border border-slate-500 text-xs sm:text-sm font-medium text-slate-500  min-h-[100px] flex items-center">
                    Chưa viết phần giới thiệu bản thân.
                  </div>
                )}
              </div>


              {/* Item 5: Experience */}
              <div className="bg-white flex flex-col gap-2 shadow-2xs ">
                <div className="flex items-center gap-2.5 text-slate-700 ">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Kinh nghiệm làm việc & Dự án
                  </span>
                </div>
                {candidate.experience ? (
                  <div className="rounded-xl bg-slate-50/70 border border-slate-500 text-sm font-semibold text-slate-900 min-h-[100px] flex items-center">
                    {formatExperience(candidate.experience)}
                  </div>
                ) : (
                  <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50/70 border border-slate-500 text-xs sm:text-sm font-medium text-slate-500  min-h-[100px] flex items-center">
                    Chưa có thông tin kinh nghiệm làm việc chi tiết nào được ghi nhận.
                  </div>
                )}
              </div>


            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
