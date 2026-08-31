import React from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { Printer } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
}

export const ResumePdfPreview: React.FC<Props> = ({ data }) => {
  const handlePrint = () => {
    const originalTitle = document.title;
    const cleanName = (data.fullName || 'CV').replace(/[^a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/g, '_');
    document.title = `${cleanName}_CV_ATS_Standard`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar (hidden in print) */}
      <div className="flex items-center justify-between print:hidden p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Bản Xem Trước Chuẩn ATS (A4 Preview)</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tối ưu 100% cho bot tuyển dụng. Bấm in hoặc chọn &ldquo;Save as PDF&rdquo; để xuất file.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Xuất PDF / In Bản ATS Ngay</span>
          </button>
        </div>
      </div>

      {/* A4 Paper Container */}
      <div className="w-full max-w-[800px] mx-auto bg-white text-slate-900 p-8 sm:p-12 rounded-2xl shadow-2xl border border-slate-200 font-sans space-y-6 print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none">
        {/* Header: Name & Contact */}
        <div className="border-b-2 border-slate-900 pb-5 text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-slate-900">
            {data.fullName || 'HỌ VÀ TÊN ỨNG VIÊN'}
          </h1>
          {data.title && (
            <p className="text-sm font-bold text-slate-700 uppercase tracking-widest">{data.title}</p>
          )}

          {/* Contact Details Line */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium pt-1">
            {data.email && <span>Email: {data.email}</span>}
            {data.phone && <span>• SĐT: {data.phone}</span>}
            {data.location && <span>• Địa chỉ: {data.location}</span>}
            {data.linkedin && <span>• LinkedIn: {data.linkedin.replace(/^https?:\/\//, '')}</span>}
            {data.github && <span>• GitHub: {data.github.replace(/^https?:\/\//, '')}</span>}
          </div>
        </div>

        {/* 1. Summary */}
        {data.summary && (
          <div className="space-y-1.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Tóm Tắt Nghề Nghiệp (Professional Summary)
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed text-justify">{data.summary}</p>
          </div>
        )}

        {/* 2. Technical Skills */}
        {data.skills && data.skills.length > 0 && (
          <div className="space-y-1.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Kỹ Năng Kỹ Thuật (Technical Skills)
            </h2>
            <p className="text-xs text-slate-800 leading-relaxed">
              <span className="font-bold">Công nghệ & Công cụ: </span>
              {data.skills.join(', ')}
            </p>
          </div>
        )}

        {/* 3. Projects */}
        {data.projects && data.projects.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Dự Án Nổi Bật (Featured Projects)
            </h2>
            <div className="space-y-3">
              {data.projects.map((proj, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-black text-slate-900">
                      {proj.name} {proj.role && <span className="font-normal italic">| {proj.role}</span>}
                    </span>
                    {proj.duration && <span className="text-slate-500 font-medium">{proj.duration}</span>}
                  </div>
                  {proj.technologies && proj.technologies.length > 0 && (
                    <p className="text-[11px] text-slate-600 italic">
                      Công nghệ: {proj.technologies.join(', ')}
                    </p>
                  )}
                  {proj.bulletPoints && proj.bulletPoints.length > 0 && (
                    <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 leading-relaxed">
                      {proj.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Experience */}
        {data.experience && data.experience.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Kinh Nghiệm Làm Việc (Work Experience)
            </h2>
            <div className="space-y-3">
              {data.experience.map((exp, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-black text-slate-900">
                      {exp.company} {exp.position && <span className="font-normal italic">| {exp.position}</span>}
                    </span>
                    {exp.duration && <span className="text-slate-500 font-medium">{exp.duration}</span>}
                  </div>
                  {exp.descriptions && exp.descriptions.length > 0 && (
                    <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 leading-relaxed">
                      {exp.descriptions.map((desc, dIdx) => (
                        <li key={dIdx}>{desc}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Education */}
        {data.education && data.education.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Học Vấn (Education)
            </h2>
            <div className="space-y-2">
              {data.education.map((edu, idx) => (
                <div key={idx} className="flex items-baseline justify-between text-xs">
                  <div>
                    <span className="font-black text-slate-900">{edu.school}</span>
                    <span className="text-slate-700">
                      {' '}
                      - {edu.degree} {edu.fieldOfStudy && `(${edu.fieldOfStudy})`}
                    </span>
                    {edu.gpa && <span className="text-slate-500 font-medium"> | GPA: {edu.gpa}</span>}
                  </div>
                  {edu.duration && <span className="text-slate-500 font-medium">{edu.duration}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
