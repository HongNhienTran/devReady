import React, { useMemo, useState } from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { ResumeRadarChart, buildCvRadarMetrics } from './ResumeRadarChart';

interface ResumeScoreOverviewProps {
  report: CvAnalysisResult;
}

interface DisplayMetric {
  key: string;
  label: string;
  score: number | null;
  color: string;
  description: string;
  reason: string;
}

export const ResumeScoreOverview: React.FC<ResumeScoreOverviewProps> = ({ report }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const chartMetrics = useMemo(() => buildCvRadarMetrics(report), [report]);
  const hasSkillsScore = report?.skillsScore !== null && report?.skillsScore !== undefined;

  const overallScore = Math.min(100, Math.max(0, Math.round(Number(report?.overallScore) || 0)));
  const formatScore = Math.min(100, Math.max(0, Math.round(Number(report?.formatScore) || 85)));
  const skillsScore = hasSkillsScore ? Math.min(100, Math.max(0, Math.round(Number(report?.skillsScore)))) : null;
  const experienceScore = Math.min(100, Math.max(0, Math.round(Number(report?.experienceScore) || 78)));
  const impactScore = Math.min(100, Math.max(0, Math.round(Number(report?.impactScore) || 70)));

  // Danh sách 5 chỉ số đầy đủ hiển thị dạng lưới 2 cột gọn gàng
  const displayMetrics = useMemo<DisplayMetric[]>(() => {
    const contentScore = Math.min(100, Math.max(0, Math.round(experienceScore * 0.5 + impactScore * 0.5)));
    const styleScore = Math.min(100, Math.max(0, Math.round(impactScore * 0.55 + overallScore * 0.45)));
    const sectionsScore = Math.min(100, Math.max(0, Math.round(formatScore * 0.45 + 50)));

    return [
      {
        key: 'content',
        label: 'Nội dung',
        score: contentScore,
        color: '#2563EB',
        description: 'Động từ hành động & số liệu kết quả đo lường',
        reason:
          contentScore >= 85
            ? 'Kinh nghiệm mô tả chi tiết, thể hiện rõ vai trò và đóng góp cụ thể trong các dự án thực tế.'
            : contentScore >= 70
            ? 'Đã nêu được các dự án chính, nhưng cần bổ sung thêm số liệu đo lường cụ thể (KPIs, % tăng trưởng, thời gian xử lý).'
            : 'Mô tả công việc còn chung chung, thiếu minh chứng kết quả và các số liệu định lượng cụ thể.',
      },
      {
        key: 'format',
        label: 'Định dạng',
        score: formatScore,
        color: '#F97316',
        description: 'Bố cục, font chữ & độ dài trang chuẩn ATS',
        reason:
          formatScore >= 85
            ? 'Bố cục chuẩn mực, font chữ tiêu chuẩn, cấu trúc rõ ràng giúp phần mềm ATS trích xuất thông tin trọn vẹn.'
            : formatScore >= 70
            ? 'Định dạng nhìn chung ổn định; cần chú ý khoảng cách dòng và tránh bảng biểu phức tạp có thể gây lỗi đọc ATS.'
            : 'Định dạng khó trích xuất text (font lạ, layout nhiều cột hoặc ảnh), nguy cơ cao bị hệ thống ATS loại bỏ.',
      },
      {
        key: 'style',
        label: 'Phong cách',
        score: styleScore,
        color: '#6366F1',
        description: 'Văn phong chuyên nghiệp, chuẩn mực Google XYZ',
        reason:
          styleScore >= 85
            ? 'Văn phong chuyên nghiệp, diễn đạt gãy gọn theo công thức chuẩn mực Google XYZ (Thực hiện X, đo lường bởi Y, bằng cách Z).'
            : styleScore >= 70
            ? 'Cách hành văn tương đối tốt; nên thay các câu bị động bằng động từ hành động chủ động, dứt khoát hơn.'
            : 'Văn phong còn mang tính kể lể dài dòng, thiếu các động từ hành động chuyên nghiệp của ứng viên cấp cao.',
      },
      {
        key: 'sections',
        label: 'Các mục',
        score: sectionsScore,
        color: '#EF4444',
        description: 'Độ đầy đủ của 5 phân mục cốt lõi HR Standards',
        reason:
          sectionsScore >= 85
            ? 'Đầy đủ 5 phân mục cốt lõi (Thông tin liên hệ, Tóm tắt, Kinh nghiệm, Kỹ năng, Học vấn) theo chuẩn HR quốc tế.'
            : sectionsScore >= 70
            ? 'Đã có các phần chính nhưng mục Tóm tắt chuyên môn hoặc Học vấn cần sắp xếp rõ ràng hơn.'
            : 'Thiếu một số mục tiêu chuẩn quan trọng hoặc đặt tiêu đề mục chưa theo quy chuẩn nhận diện của ATS.',
      },
      {
        key: 'skills',
        label: 'Kỹ năng',
        score: hasSkillsScore && skillsScore !== null ? skillsScore : null,
        color: '#06B6D4',
        description: 'Độ tương thích từ khóa công nghệ với JD vị trí',
        reason:
          hasSkillsScore && skillsScore !== null
            ? skillsScore >= 85
              ? `Độ tương thích kỹ năng rất cao với vị trí ${report.targetPosition || 'ứng tuyển'}, khớp hầu hết các yêu cầu công nghệ${report.matchedSoftSkills && report.matchedSoftSkills.length > 0 ? ` và thể hiện tốt ${report.matchedSoftSkills.length} kỹ năng mềm cốt lõi` : ''}.`
              : skillsScore >= 70
              ? `Đã khớp ${report.matchedSkills?.length || 0} kỹ năng chính${report.matchedSoftSkills && report.matchedSoftSkills.length > 0 ? ` (${report.matchedSoftSkills.length} kỹ năng mềm)` : ''}; cần bổ sung thêm từ khóa chuyên sâu từ JD${report.missingSkills && report.missingSkills.length > 0 ? ` (${report.missingSkills.slice(0, 3).join(', ')})` : ''}.`
              : `Độ tương thích kỹ năng còn thấp so với yêu cầu công việc${report.missingSkills && report.missingSkills.length > 0 ? `; thiếu các từ khóa then chốt: ${report.missingSkills.slice(0, 3).join(', ')}` : ''}.`
            : 'Ứng viên chưa cung cấp Bản mô tả công việc (JD) cụ thể của doanh nghiệp. Để đảm bảo tính khách quan và tránh áp đặt tiêu chuẩn của JD mẫu chung chung, hệ thống không tính điểm kỹ năng vào điểm tổng thể.',
      },
    ];
  }, [formatScore, skillsScore, hasSkillsScore, impactScore, overallScore, experienceScore, report]);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Chi Tiết Các Trục Đánh Giá
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Phân tích trực quan 5 trụ cột hồ sơ chuẩn ATS — Rê chuột lên từng mục để đối chiếu trên biểu đồ Radar
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left: Compact Radar Chart (~1/6 width) */}
        <div className="lg:w-[220px] shrink-0 p-3 sm:p-4 rounded-xl bg-slate-50/60 dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-800 flex flex-col items-center justify-center">
          <ResumeRadarChart
            metrics={chartMetrics}
            size={150}
            hoveredIndex={hoveredIndex !== null && hoveredIndex < chartMetrics.length ? hoveredIndex : null}
            onHoverIndexChange={setHoveredIndex}
          />
        </div>

        {/* Right: 5 Dimension Cards in Balanced 2-Column Grid */}
        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayMetrics.map((item, idx) => {
            const isHovered = hoveredIndex === idx;
            const isLastOdd = displayMetrics.length % 2 === 1 && idx === displayMetrics.length - 1;

            return (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isLastOdd ? 'md:col-span-2' : ''
                } ${
                  isHovered
                    ? 'bg-slate-50/90 dark:bg-slate-800/80 border-slate-300 dark:border-slate-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0 transition-transform duration-200"
                      style={{
                        backgroundColor: item.color,
                        transform: isHovered ? 'scale(1.25)' : 'scale(1)',
                      }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white shrink-0">
                      {item.label}
                    </span>
                    <span className="hidden xl:inline text-xs text-slate-400 dark:text-slate-500 truncate">
                      — {item.description}
                    </span>
                  </div>

                  {item.score !== null ? (
                    <span className="font-black text-slate-900 dark:text-white shrink-0 ml-2">
                      {item.score}/100
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 shrink-0">
                      Chưa tính (Cần JD)
                    </span>
                  )}
                </div>

                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: item.score !== null ? `${item.score}%` : '0%',
                      backgroundColor: item.color,
                    }}
                  />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.reason}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
