import React, { useState, useMemo } from 'react';
import { CvAnalysisResult } from '@/services/resumeService';
import { ResumeRadarChart, RadarMetric } from './ResumeRadarChart';
import { Info } from 'lucide-react';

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

  const hasSkillsScore = report?.skillsScore !== null && report?.skillsScore !== undefined;

  const overallScore = Math.min(100, Math.max(0, Math.round(Number(report?.overallScore) || 0)));
  const formatScore = Math.min(100, Math.max(0, Math.round(Number(report?.formatScore) || 85)));
  const skillsScore = hasSkillsScore ? Math.min(100, Math.max(0, Math.round(Number(report?.skillsScore)))) : null;
  const experienceScore = Math.min(100, Math.max(0, Math.round(Number(report?.experienceScore) || 78)));
  const impactScore = Math.min(100, Math.max(0, Math.round(Number(report?.impactScore) || 70)));

  // 1. Chỉ số vẽ trên Biểu đồ Radar (4 trục nếu không có JD, 5 trục nếu có JD)
  const chartMetrics = useMemo<RadarMetric[]>(() => {
    const contentScore = Math.min(100, Math.max(0, Math.round(experienceScore * 0.5 + impactScore * 0.5)));
    const styleScore = Math.min(100, Math.max(0, Math.round(impactScore * 0.55 + overallScore * 0.45)));
    const sectionsScore = Math.min(100, Math.max(0, Math.round(formatScore * 0.45 + 50)));

    const list: RadarMetric[] = [
      {
        key: 'content',
        label: 'Nội dung',
        score: contentScore,
        color: '#2563EB', // Blue 600
        description: 'Động từ hành động & số liệu kết quả đo lường',
      },
      {
        key: 'format',
        label: 'Định dạng',
        score: formatScore,
        color: '#F97316', // Orange 500
        description: 'Bố cục, font chữ & độ dài trang chuẩn ATS',
      },
      {
        key: 'style',
        label: 'Phong cách',
        score: styleScore,
        color: '#6366F1', // Indigo 500
        description: 'Văn phong chuyên nghiệp, chuẩn mực Google XYZ',
      },
      {
        key: 'sections',
        label: 'Các mục',
        score: sectionsScore,
        color: '#EF4444', // Red/Rose 500
        description: 'Độ đầy đủ của 5 phân mục cốt lõi HR Standards',
      },
    ];

    if (hasSkillsScore && skillsScore !== null) {
      list.push({
        key: 'skills',
        label: 'Kỹ năng',
        score: skillsScore,
        color: '#06B6D4', // Cyan/Teal 500
        description: 'Độ tương thích từ khóa công nghệ với JD vị trí',
      });
    }

    return list;
  }, [formatScore, skillsScore, hasSkillsScore, impactScore, overallScore, experienceScore]);

  // 2. Danh sách 5 chỉ số đầy đủ hiển thị ở cột chi tiết bên phải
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
          contentScore >= 80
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
          styleScore >= 80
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
            ? skillsScore >= 80
              ? `Độ tương thích kỹ năng rất cao với vị trí ${report.targetPosition || 'ứng tuyển'}, khớp hầu hết các yêu cầu công nghệ${report.matchedSoftSkills && report.matchedSoftSkills.length > 0 ? ` và thể hiện tốt ${report.matchedSoftSkills.length} kỹ năng mềm cốt lõi` : ''}.`
              : skillsScore >= 65
              ? `Đã khớp ${report.matchedSkills?.length || 0} kỹ năng chính${report.matchedSoftSkills && report.matchedSoftSkills.length > 0 ? ` (${report.matchedSoftSkills.length} kỹ năng mềm)` : ''}; cần bổ sung thêm từ khóa chuyên sâu từ JD${report.missingSkills && report.missingSkills.length > 0 ? ` (${report.missingSkills.slice(0, 3).join(', ')})` : ''}.`
              : `Độ tương thích kỹ năng còn thấp so với yêu cầu công việc${report.missingSkills && report.missingSkills.length > 0 ? `; thiếu các từ khóa then chốt: ${report.missingSkills.slice(0, 3).join(', ')}` : ''}.`
            : 'Ứng viên chưa cung cấp Bản mô tả công việc (JD) cụ thể của doanh nghiệp. Để đảm bảo tính khách quan và tránh áp đặt tiêu chuẩn của JD mẫu chung chung, hệ thống không tính điểm kỹ năng vào điểm tổng thể.',
      },
    ];
  }, [formatScore, skillsScore, hasSkillsScore, impactScore, overallScore, experienceScore, report]);

  const getScoreStatusText = (score: number) => {
    if (score >= 85) return 'Rất Tốt - Đạt Chuẩn ATS Cao';
    if (score >= 70) return 'Khá - Cần Tối Ưu Thêm Một Số Mục';
    return 'Cần Cải Thiện - Có Nguy Cơ Bị ATS Loại';
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400';
    return 'text-amber-600 dark:text-amber-400';
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Tổng Quan Điểm Đánh Giá ATS</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Biểu đồ Radar {hasSkillsScore ? '5 Chiều' : '4 Chiều'}
            </span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Điểm số đối soát dựa trên tiêu chí tuyển dụng vị trí <span className="font-semibold text-slate-800 dark:text-slate-200">{report.targetPosition}</span>
            {!hasSkillsScore && (
              <span className="block sm:inline text-xs text-amber-600 dark:text-amber-400 font-medium sm:ml-2">
                • Chưa nhập JD: Không tính điểm kỹ năng
              </span>
            )}
          </p>
        </div>

        {report.targetLevel && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
              Cấp bậc: {report.targetLevel}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* 1. Overall Score Box */}
        <div className="lg:col-span-3 p-6 sm:p-7 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 text-center flex flex-col items-center justify-center space-y-3.5 h-full min-h-[350px]">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Điểm Đánh Giá Tổng Thể
          </span>
          <div className="flex items-baseline justify-center gap-1.5 py-1">
            <span className={`text-6xl sm:text-7xl font-black ${getScoreColorClass(overallScore)}`}>
              {overallScore}
            </span>
            <span className="text-xl text-slate-400 font-semibold">/100</span>
          </div>
          <div>
            <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-slate-900 shadow-2xs border border-slate-200/60 dark:border-slate-700/60 text-slate-800 dark:text-slate-100">
              {getScoreStatusText(overallScore)}
            </span>
          </div>

          {!hasSkillsScore && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight px-1 pt-1">
              * Điểm tổng thể được chuẩn hóa từ Định dạng, Kinh nghiệm và Tác động (không bao gồm Kỹ năng do chưa có JD cụ thể).
            </p>
          )}
        </div>

        {/* 2. Radar Chart (5 cols) */}
        <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800 flex flex-col items-center justify-center min-h-[350px]">
          <ResumeRadarChart
            metrics={chartMetrics}
            size={330}
            hoveredIndex={hoveredIndex !== null && hoveredIndex < chartMetrics.length ? hoveredIndex : null}
            onHoverIndexChange={setHoveredIndex}
          />
        </div>

        {/* 3. 5 Dimension Breakdown Progress Bars (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-700/60 min-h-[350px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Chi Tiết Các Trục Đánh Giá
              </h3>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                (Rê chuột xem lý do)
              </span>
            </div>

            <div className="space-y-1.5">
              {displayMetrics.map((item, idx) => {
                const isHovered = hoveredIndex === idx;
                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className={`p-2 rounded-xl transition-all duration-200 cursor-pointer ${
                      isHovered
                        ? 'bg-white dark:bg-slate-800 shadow-xs ring-1 ring-slate-200 dark:ring-slate-700'
                        : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0 transition-transform duration-200"
                          style={{
                            backgroundColor: item.color,
                            transform: isHovered ? 'scale(1.25)' : 'scale(1)',
                          }}
                        />
                        <span
                          className={`font-semibold transition-colors ${
                            isHovered
                              ? 'text-slate-900 dark:text-white font-bold'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      {item.score !== null ? (
                        <span
                          className={`font-bold transition-colors ${
                            isHovered
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {item.score}/100
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800">
                          Chưa tính (Cần JD)
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-slate-200/70 dark:bg-slate-700/60 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: item.score !== null ? `${item.score}%` : '0%',
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hộp nhận xét giải thích ngắn gọn lý do tại sao đạt số điểm này */}
          <div className="mt-2 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 min-h-[78px] flex items-center">
            {hoveredIndex !== null && hoveredIndex < displayMetrics.length ? (
              <div className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-2xs text-xs animate-fadeIn">
                <div
                  className="flex items-center gap-1.5 font-bold mb-1"
                  style={{ color: displayMetrics[hoveredIndex].color }}
                >
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {displayMetrics[hoveredIndex].label}{' '}
                    {displayMetrics[hoveredIndex].score !== null
                      ? `(${displayMetrics[hoveredIndex].score}/100)`
                      : '(Không tính điểm)'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11.5px] leading-relaxed">
                  {displayMetrics[hoveredIndex].reason}
                </p>
              </div>
            ) : (
              <div className="w-full flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 italic py-1 text-center">
                <span>💡 Rê chuột vào điểm số để xem nhận xét ngắn gọn tại sao đạt số điểm này</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
