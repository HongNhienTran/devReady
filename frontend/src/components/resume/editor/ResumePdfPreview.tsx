import React, { useState, useMemo } from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { Printer, Globe } from 'lucide-react';
import { categorizeSkills } from '@/utils/skillCategorizer';

interface Props {
  data: CvStructuredContentDto;
}

const LABELS = {
  en: {
    summary: 'PROFESSIONAL SUMMARY',
    skills: 'TECHNICAL SKILLS',
    skillsSubtitle: 'Technologies & Tools:',
    projects: 'FEATURED PROJECTS',
    technologies: 'Technologies:',
    experience: 'WORK EXPERIENCE',
    education: 'EDUCATION',
    certifications: 'CERTIFICATIONS',
    phone: 'Phone:',
    location: 'Address:',
    email: 'Email:',
    gpa: 'GPA:',
  },
  vi: {
    summary: 'TÓM TẮT NGHỀ NGHIỆP',
    skills: 'KỸ NĂNG KỸ THUẬT',
    skillsSubtitle: 'Công nghệ & Công cụ:',
    projects: 'DỰ ÁN NỔI BẬT',
    technologies: 'Công nghệ:',
    experience: 'KINH NGHIỆM LÀM VIỆC',
    education: 'HỌC VẤN',
    certifications: 'CHỨNG CHỈ',
    phone: 'SĐT:',
    location: 'Địa chỉ:',
    email: 'Email:',
    gpa: 'GPA:',
  },
};

export const ResumePdfPreview: React.FC<Props> = ({ data }) => {
  // Tự động phát hiện ngôn ngữ dựa trên nội dung mô tả của CV (Summary, Experience, Projects)
  const detectedLanguage = useMemo((): 'en' | 'vi' => {
    const textChunks: string[] = [];
    if (data.summary) textChunks.push(data.summary);

    (data.experience || []).forEach((exp) => {
      if (exp.position) textChunks.push(exp.position);
      (exp.descriptions || []).forEach((d) => textChunks.push(d));
    });

    (data.projects || []).forEach((proj) => {
      if (proj.role) textChunks.push(proj.role);
      (proj.bulletPoints || []).forEach((b) => textChunks.push(b));
    });

    const fullContent = textChunks.join(' ');
    if (!fullContent.trim()) return 'en';

    // Đếm ký tự có dấu tiếng Việt đặc trưng trong phần nội dung
    const marks = fullContent.match(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi);
    const markCount = marks ? marks.length : 0;

    const viKeywords = /\b(và|của|trong|với|các|được|cho|khi|phát triển|xây dựng|thực hiện|kinh nghiệm|dự án|chịu trách nhiệm|báo cáo)\b/gi;
    const viWordMatches = fullContent.match(viKeywords);
    const viWordCount = viWordMatches ? viWordMatches.length : 0;

    return markCount > 5 || viWordCount >= 2 ? 'vi' : 'en';
  }, [data]);

  const [language, setLanguage] = useState<'en' | 'vi'>(detectedLanguage);

  // Đồng bộ lại ngôn ngữ khi data thay đổi (nếu user chưa can thiệp)
  React.useEffect(() => {
    setLanguage(detectedLanguage);
  }, [detectedLanguage]);

  const t = LABELS[language];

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Bản Xem Trước Chuẩn ATS (A4 Preview)</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tiêu đề hiển thị theo ngôn ngữ CV ({language === 'en' ? 'Tiếng Anh' : 'Tiếng Việt'}). Bấm in hoặc chọn &ldquo;Save as PDF&rdquo; để xuất file.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Switcher Tiếng Anh / Tiếng Việt */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
            <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                language === 'en'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Tiếng Anh (EN)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('vi')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                language === 'vi'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Tiếng Việt (VI)
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 sm:px-5 py-2 rounded-xl font-bold text-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Xuất PDF / In</span>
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
            {data.email && <span>{t.email} {data.email}</span>}
            {data.phone && <span>• {t.phone} {data.phone}</span>}
            {data.location && <span>• {t.location} {data.location}</span>}
            {data.linkedin && <span>• LinkedIn: {data.linkedin.replace(/^https?:\/\//, '')}</span>}
            {data.github && <span>• GitHub: {data.github.replace(/^https?:\/\//, '')}</span>}
          </div>
        </div>

        {/* 1. Summary */}
        {data.summary && (
          <div className="space-y-1.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              {t.summary}
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed text-justify">{data.summary}</p>
          </div>
        )}

        {/* 2. Skills (Technical & Soft Skills) */}
        {((data.skills && data.skills.length > 0) || (data.softSkills && data.softSkills.length > 0)) && (() => {
          const grouped = data.skills ? categorizeSkills(data.skills) : [];
          const isEn = detectedLanguage === 'en';

          return (
            <div className="space-y-1.5">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
                {t.skills}
              </h2>
              <div className="space-y-1 text-xs text-slate-800 leading-relaxed">
                {grouped.length > 0 ? (
                  grouped.map((group) => (
                    <div key={group.meta.id} className="flex flex-wrap items-baseline gap-1">
                      <span className="font-bold text-slate-900 whitespace-nowrap">
                        • {isEn ? group.meta.titleEn : group.meta.titleVi}:
                      </span>
                      <span>{group.skills.join(', ')}</span>
                    </div>
                  ))
                ) : data.skills && data.skills.length > 0 ? (
                  <p className="text-xs text-slate-800 leading-relaxed">
                    <span className="font-bold">{t.skillsSubtitle} </span>
                    {data.skills.join(', ')}
                  </p>
                ) : null}

                {/* Soft Skills Line */}
                {data.softSkills && data.softSkills.length > 0 && (
                  <div className="flex flex-wrap items-baseline gap-1 pt-0.5">
                    <span className="font-bold text-slate-900 whitespace-nowrap">
                      • {isEn ? 'Soft Skills' : 'Kỹ năng mềm'}:
                    </span>
                    <span>{data.softSkills.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* 3. Projects */}
        {data.projects && data.projects.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              {t.projects}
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
                      {t.technologies} {proj.technologies.join(', ')}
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
              {t.experience}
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
              {t.education}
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
                    {edu.gpa && <span className="text-slate-500 font-medium"> | {t.gpa} {edu.gpa}</span>}
                  </div>
                  {edu.duration && <span className="text-slate-500 font-medium">{edu.duration}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              {t.certifications}
            </h2>
            <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 leading-relaxed">
              {data.certifications.map((cert, idx) => (
                <li key={idx}>{cert}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 7. Awards & Achievements (Optional) */}
        {data.awards && data.awards.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              {language === 'en' ? 'AWARDS & ACHIEVEMENTS' : 'GIẢI THƯỞNG & THÀNH TỰU'}
            </h2>
            <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 leading-relaxed">
              {data.awards.map((award, idx) => (
                <li key={idx}>{award}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
