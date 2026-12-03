import React from 'react';
import { Clock, BarChart2 } from 'lucide-react';
import { QuizItem } from '@/services/quizService';

interface QuizFolderCardProps {
  quiz: QuizItem;
  onSelect: (quiz: QuizItem) => void;
}

/**
 * Icon trang tài liệu có 3 gạch ngang bo góc chuẩn theo thiết kế mẫu
 */
const DocumentSheetIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <line x1="7" y1="8" x2="13" y2="8" />
    <line x1="7" y1="12" x2="17" y2="12" />
    <line x1="7" y1="16" x2="14" y2="16" />
  </svg>
);

export const QuizFolderCard: React.FC<QuizFolderCardProps> = ({ quiz, onSelect }) => {
  const questionCount = quiz.totalQuestions || quiz.questions?.length || 0;
  const duration = quiz.durationMinutes || 45;

  // Chuẩn hóa tên Topic
  const topicName = quiz.topic || 'Chung';

  // Xác định mức độ (Cơ bản / Nâng cao)
  const isAdvanced = ['INTERMEDIATE', 'ADVANCED', 'EXPERT', 'HARD'].includes(
    (quiz.level || '').toUpperCase()
  );
  const levelLabel = isAdvanced ? 'Nâng cao' : 'Cơ bản';

  // Định dạng tiêu đề chính xác theo mẫu: "Quiz – [Topic]"
  // Giữ tên thật của đề; chỉ dùng "Quiz – [Topic]" khi BE không trả về tên
  const rawTitle = typeof quiz.title === 'string' ? quiz.title.trim() : '';
  const displayTitle = rawTitle || `Quiz – ${topicName}`;

  // Mô tả chính xác theo thiết kế mẫu
  const description =
    `Kiểm tra và củng cố kiến thức ${topicName} qua các câu hỏi trắc nghiệm đa dạng, có giải thích chi tiết.`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Mở đề: ${displayTitle}`}
      onClick={() => onSelect(quiz)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(quiz);
        }
      }}
      className="group relative flex flex-col h-full rounded-3xl border-2 border-[#FEF9E7] dark:border-amber-900/60 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md motion-safe:hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
    >
      {/* 1. Phần đỉnh thẻ: Nền trắng tinh khiết hiển thị ảnh 3D folder */}
      <div className="relative w-full h-44 sm:h-48 shrink-0 flex items-center justify-center pt-2 overflow-hidden bg-white dark:bg-slate-900">
        {/* 3D Folder Illustration đã tách nền trên nền trắng */}
        <img
          src="/icons/quiz_folder_3d.png"
          alt={displayTitle}
          className="w-56 sm:w-60 h-auto object-contain select-none pointer-events-none transform -translate-y-2 group-hover:scale-105 group-hover:-translate-y-3 transition-transform duration-300"
          loading="lazy"
        />
      </div>

      {/* 2. Lớp thẻ nội dung phía trên: Nền màu vàng folder thật trùng màu với viền card */}
      <div className="relative z-10 -mt-10 sm:-mt-12 flex-1 flex flex-col">
        {/* Đường cắt uốn lượn hình Tab bìa kẹp hồ sơ với nền vàng folder */}
        <div className="relative -mb-[1px] shrink-0">
          <svg
            viewBox="0 0 360 24"
            preserveAspectRatio="none"
            className="w-full h-6 block fill-[#FEF9E7] dark:fill-slate-900"
          >
            {/* Vùng fill nền vàng folder */}
            <path
              d="M 0 24 L 0 8 Q 0 0 10 0 L 180 0 C 196 0 204 10 220 10 L 350 10 Q 360 10 360 18 L 360 24 Z"
            />
          </svg>
        </div>

        {/* 3. Thân thẻ nền màu vàng folder thật chứa nội dung, viền trùng màu nền */}
        <div className="bg-[#FEF9E7] dark:bg-slate-900 flex-1 flex flex-col justify-between rounded-b-[22px] overflow-hidden">
          <div className="px-6 pt-1 pb-4 space-y-2">
            {/* Tiêu đề "Quiz – [Tên]" font chữ đậm navy sắc nét */}
            <h3
              className="text-lg sm:text-[19px] font-black text-[#1E2958] dark:text-white tracking-tight leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-1"
              title={displayTitle}
            >
              {displayTitle}
            </h3>

            {/* Đường kẻ ngang thanh mảnh dưới tiêu đề */}
            <div className="border-b border-amber-200/50 dark:border-slate-800" />

            {/* Đoạn mô tả bài thi */}
            <p className="text-xs sm:text-[13px] text-[#556980] dark:text-slate-400 font-medium leading-relaxed line-clamp-2">
              {description}
            </p>
          </div>

          {/* Metadata hàng ngang: Phần xanh đụng sát đáy component, liền mạch không viền */}
          <div className="w-full bg-[#EBF4FE] dark:bg-blue-950/60 px-6 py-3 flex items-center flex-wrap gap-2.5 sm:gap-3 text-xs sm:text-[13px] text-[#1E40AF] dark:text-blue-300 font-semibold mt-auto">
            {/* Sheet icon: X câu */}
            <span className="flex items-center gap-1.5">
              <DocumentSheetIcon className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <strong className="font-bold text-[#1E3A8A] dark:text-white">{questionCount}</strong> câu
            </span>

            {/* Dấu phân cách dọc */}
            <span className="text-[#BFDBFE] dark:text-slate-700 font-light">|</span>

            {/* Clock icon: Y phút */}
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <strong className="font-bold text-[#1E3A8A] dark:text-white">{duration}</strong> phút
            </span>

            {/* Dấu phân cách dọc */}
            <span className="text-[#BFDBFE] dark:text-slate-700 font-light">|</span>

            {/* Mức độ: Cơ bản / Nâng cao */}
            <span className="flex items-center gap-1.5">
              <BarChart2 className={`w-4 h-4 ${isAdvanced ? 'text-amber-600 dark:text-amber-400' : 'text-[#2563EB] dark:text-blue-400'}`} />
              <strong className={`font-bold ${isAdvanced ? 'text-amber-700 dark:text-amber-300' : 'text-[#1E3A8A] dark:text-white'}`}>
                {levelLabel}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
