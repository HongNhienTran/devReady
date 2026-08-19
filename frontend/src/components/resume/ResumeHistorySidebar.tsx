import React from 'react';
import { History, FileText, Award, ArrowRight } from 'lucide-react';
import { CvAnalysisItem } from '@/types';

interface ResumeHistorySidebarProps {
  historyItems?: CvAnalysisItem[];
  onViewReport?: (analysisId: string) => void;
}

const DEFAULT_CV_HISTORY: CvAnalysisItem[] = [
  {
    id: 'analysis-1',
    fileName: 'CV_Mobile_Developer_2026.pdf',
    position: 'Mobile Developer',
    level: 'INTERN',
    score: 88,
    date: '01/01/2026',
    strengths: [
      'Đầy đủ cấu trúc ATS chuẩn quốc tế',
      'Liệt kê rõ các dự án React Native & Expo',
      'Định lượng kết quả (Metrics) đạt chuẩn'
    ],
    weaknesses: [
      'Thiếu chứng chỉ Cloud (AWS/Firebase) liên quan',
      'Mô tả kinh nghiệm Unit Test chưa sâu'
    ],
    suggestions: [
      'Thêm từ khóa: CI/CD Fastlane, Redux Toolkit, Performance Optimization',
      'Bổ sung link GitHub cho các dự án cá nhân'
    ]
  },
  {
    id: 'analysis-2',
    fileName: 'CV_Frontend_Intern.pdf',
    position: 'Frontend Developer',
    level: 'INTERN',
    score: 76,
    date: '25/12/2025',
    strengths: [
      'Trình bày sáng sủa, dễ đọc',
      'Kỹ năng cốt lõi React và TypeScript rõ ràng'
    ],
    weaknesses: [
      'Chưa làm nổi bật kỹ năng CSS/Tailwind nâng cao',
      'Thiếu phần tóm tắt mục tiêu nghề nghiệp'
    ],
    suggestions: [
      'Tối ưu hóa các Action Verbs ở đầu mỗi dòng kinh nghiệm'
    ]
  }
];

export const ResumeHistorySidebar: React.FC<ResumeHistorySidebarProps> = ({
  historyItems = DEFAULT_CV_HISTORY,
  onViewReport
}) => {
  return (
    <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg">
          <History className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Lịch sử đánh giá CV</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {historyItems.length} bản
        </span>
      </div>

      {/* History Items List */}
      <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-0.5 custom-scrollbar">
        {historyItems.map((item) => {
          const isHighScore = item.score >= 80;
          return (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-600 transition-all duration-200 shadow-sm space-y-2.5 group"
            >
              {/* Top Row: Icon + File Name & Target */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60">
                  <FileText className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.fileName}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Vị trí: <span className="font-medium text-slate-700 dark:text-slate-300">{item.position} ({item.level})</span>
                  </p>
                </div>
              </div>

              {/* Details & Score */}
              <div className="text-xs space-y-1 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                <div className="flex items-center justify-between">
                  <span>Điểm tương thích ATS:</span>
                  <span
                    className={`font-bold flex items-center gap-1 text-xs px-2 py-0.5 rounded-md ${
                      isHighScore
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    {item.score}/100
                  </span>
                </div>
              </div>

              {/* Bottom Footer: Date + Action */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-slate-400 dark:text-slate-500">
                  Ngày: {item.date}
                </span>

                <button
                  type="button"
                  onClick={() => onViewReport?.(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-200 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:hover:bg-brand-600 dark:text-slate-200 text-slate-700 transition-all duration-200 shadow-2xs active:scale-95 cursor-pointer"
                >
                  <span>Xem lại</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {historyItems.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500 space-y-1">
          <History className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p>Chưa có lịch sử đánh giá CV.</p>
          <p>Tải lên bản CV đầu tiên để kiểm tra độ tương thích ATS ngay!</p>
        </div>
      )}
    </div>
  );
};
