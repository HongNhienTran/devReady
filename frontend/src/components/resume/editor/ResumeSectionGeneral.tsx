import React from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { User, Mail, Phone, MapPin, Briefcase, Globe, Github } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

export const ResumeSectionGeneral: React.FC<Props> = ({ data, onChange }) => {
  const inputClass =
    'w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 transition-all';
  const labelClass = 'text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200';

  return (
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-5">
      <div className="flex items-center gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
          <User className="w-4.5 h-4.5 stroke-[2.2]" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
            Thông tin cá nhân &amp; Liên hệ
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thông tin đầu trang hiển thị trên bản in CV
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className={labelClass}>Họ và tên</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={data.fullName || ''}
              onChange={(e) => onChange({ fullName: e.target.value })}
              placeholder="Nguyễn Văn A"
              className={inputClass}
            />
          </div>
        </div>

        {/* Professional Title */}
        <div className="space-y-1.5">
          <label className={labelClass}>Chức danh / Vị trí</label>
          <div className="relative">
            <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={data.title || ''}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Fresher Backend Developer"
              className={inputClass}
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className={labelClass}>Email liên hệ</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={data.email || ''}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="developer@gmail.com"
              className={inputClass}
            />
          </div>
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label className={labelClass}>Số điện thoại</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              value={data.phone || ''}
              onChange={(e) => onChange({ phone: e.target.value })}
              placeholder="0912 345 678"
              className={inputClass}
            />
          </div>
        </div>

        {/* Location */}
        <div className="space-y-1.5">
          <label className={labelClass}>Địa chỉ / Thành phố</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={data.location || ''}
              onChange={(e) => onChange({ location: e.target.value })}
              placeholder="Hà Nội, Việt Nam"
              className={inputClass}
            />
          </div>
        </div>

        {/* LinkedIn */}
        <div className="space-y-1.5">
          <label className={labelClass}>LinkedIn URL</label>
          <div className="relative">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={data.linkedin || ''}
              onChange={(e) => onChange({ linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/username"
              className={inputClass}
            />
          </div>
        </div>

        {/* GitHub */}
        <div className="space-y-1.5 sm:col-span-2">
          <label className={labelClass}>GitHub / Portfolio</label>
          <div className="relative">
            <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={data.github || ''}
              onChange={(e) => onChange({ github: e.target.value })}
              placeholder="https://github.com/username"
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
