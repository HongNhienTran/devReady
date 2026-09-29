import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';
import { MatchScoreBreakdown } from '@/services/candidateService';

interface MatchScoreDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  breakdown: MatchScoreBreakdown | null | undefined;
  overallScore?: number | null;
  positionTitle: string;
}

export const MatchScoreDetailModal: React.FC<MatchScoreDetailModalProps> = ({
  isOpen,
  onClose,
  breakdown,
  overallScore,
  positionTitle,
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const score = breakdown?.overallScore ?? overallScore ?? 0;
  const cleanPositionTitle = (positionTitle || 'Vị trí mục tiêu').replace(/\s*\([^)]*\)/g, '').trim();

  const handleAction = (path: string) => {
    onClose();
    navigate(path);
  };

  // Tính toán màu sắc và trạng thái theo điểm số
  const getScoreTheme = (val: number) => {
    if (val >= 80) {
      return {
        stroke: '#10B981', // emerald-500
        text: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40',
        border: 'border-emerald-200 dark:border-emerald-800/60',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
        bar: 'bg-emerald-500',
        label: breakdown?.ratingLabel || 'Rất phù hợp',
      };
    }
    if (val >= 65) {
      return {
        stroke: '#4F46E5', // indigo-600
        text: 'text-brand-600 dark:text-brand-400',
        bg: 'bg-brand-50 dark:bg-brand-950/40',
        border: 'border-brand-200 dark:border-brand-800/60',
        badge: 'bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-300',
        bar: 'bg-brand-600',
        label: breakdown?.ratingLabel || 'Khá phù hợp',
      };
    }
    if (val >= 50) {
      return {
        stroke: '#F59E0B', // amber-500
        text: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        border: 'border-amber-200 dark:border-amber-800/60',
        badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
        bar: 'bg-amber-500',
        label: breakdown?.ratingLabel || 'Cần rèn luyện thêm',
      };
    }
    return {
      stroke: '#EF4444', // rose-500
      text: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/40',
      border: 'border-rose-200 dark:border-rose-800/60',
      badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
      bar: 'bg-rose-500',
      label: breakdown?.ratingLabel || 'Cần bổ sung kiến thức',
    };
  };

  const theme = getScoreTheme(score);

  // Lời thoại nhận định tự nhiên từ Devie
  const getDevieQuote = (): string => {
    if (!breakdown || (!breakdown.hasCv && !breakdown.hasInterview && !breakdown.hasLearning)) {
      return `Chào bạn! Mình là Devie. Hiện tại hệ thống chưa ghi nhận đủ dữ liệu kiểm tra cho mục tiêu ${cleanPositionTitle}. Hãy tải lên CV hoặc làm một vài câu Quiz để mình đối soát năng lực và vẽ lộ trình cải thiện cho bạn nhé!`;
    }

    const { cvScore, interviewScore, realityGap, penalty, hasCv, hasInterview } = breakdown;

    let gapSentence = '';
    if (penalty && penalty > 0 && realityGap) {
      gapSentence = ` Đặc biệt, điểm CV (${Math.round(cvScore || 0)}đ) và phỏng vấn (${Math.round(interviewScore || 0)}đ) đang lệch nhau ${Math.round(realityGap)} điểm — bạn cần luyện phản xạ nói nhiều hơn để tương xứng với những gì viết trong CV.`;
    }

    if (score >= 80) {
      return `“Hồ sơ và năng lực của bạn rất sáng giá cho vị trí ${cleanPositionTitle}! ${
        hasInterview 
          ? 'Phong thái và câu trả lời phỏng vấn của bạn đã tạo được độ tin cậy cao.' 
          : 'Tuy nhiên bạn chưa tham gia phỏng vấn thử nhiều; hãy thử 1 phiên mock interview để chắc chắn 100% khi gặp nhà tuyển dụng.'
      }${gapSentence} Cứ giữ vững phong độ này nhé!”`;
    }

    if (score >= 65) {
      let advice = '';
      if (!hasInterview) advice = 'Bạn nên thử ngay 1 phiên phỏng vấn giả lập để xem khả năng ứng biến dưới áp lực thực tế.';
      else if (!hasCv) advice = 'Bạn nên nộp bản CV mới nhất để mình rà soát từ khóa ATS chuẩn theo ngành.';
      else if ((interviewScore || 0) < (cvScore || 0)) advice = 'Lý thuyết trong CV bạn viết khá tốt, chỉ cần tự tin hơn khi đối thoại trực tiếp.';
      else advice = 'Hãy hoàn thiện thêm một số câu Flashcard và Quiz chuyên sâu để nâng điểm tổng thể.';

      return `“Bạn đã có nền móng rất tốt cho vị trí ${cleanPositionTitle}. ${advice}${gapSentence} Chỉ cần tập trung rèn luyện thêm một chút nữa là bạn sẽ tự tin bước vào vòng phỏng vấn chính thức!”`;
    }

    if (score >= 50) {
      let focus = '';
      if (!hasInterview) focus = 'Bước đi nhanh nhất lúc này là hoàn thành một buổi phỏng vấn thử cùng mình.';
      else if (!hasCv) focus = 'Hãy bổ sung CV để mình kiểm tra mức độ khớp kỹ năng.';
      else focus = 'Hãy dành 15-20 phút mỗi ngày ôn lại các câu hỏi kỹ năng trọng tâm.';

      return `“Tiềm năng của bạn đối với vị trí ${cleanPositionTitle} là rất rõ ràng, nhưng một số tiêu chí then chốt vẫn cần được mài giũa thêm. ${focus}${gapSentence} Mình sẽ luôn đồng hành hỗ trợ bạn!”`;
    }

    return `“Đừng nản lòng nhé! Vị trí ${cleanPositionTitle} có yêu cầu chuyên môn cao, và chúng ta hoàn toàn có thể chinh phục từng nấc một. Hãy bắt đầu từ việc chuẩn hóa lại CV và làm các bộ Quiz kiến thức căn bản trước nhé!”`;
  };

  // Thông số vẽ SVG Circular Progress Ring
  const radius = 42;
  const strokeWidth = 7;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[94vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-200 relative text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          title="Đóng"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 1. Header (gọn gàng, tinh tế) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pr-8 pb-1 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Báo Cáo Đánh Giá Độ Phù Hợp Mục Tiêu
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Vị trí ứng tuyển: <span className="font-semibold text-slate-800 dark:text-slate-200">{cleanPositionTitle}</span>
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            Dữ liệu tổng hợp Real-time
          </span>
        </div>

        {/* 2. Hàng trên: Khung tròn điểm & Lời thoại nhận định của Devie đứng cùng hàng */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          
          {/* Cột trái (4.5 / 12): Khung tròn điểm số & Trạng thái */}
          <div className="lg:col-span-4 p-4 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-slate-50/60 dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-800/40 border border-slate-200/80 dark:border-slate-750 flex flex-col items-center justify-center text-center shadow-2xs">
            <div className="flex items-center gap-3.5 sm:gap-4">
              {/* Circular SVG Gauge */}
              <div className="relative shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    className="text-slate-200 dark:text-slate-800"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke={theme.stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                    {score}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                    /100
                  </span>
                </div>
              </div>

              {/* Thông tin nhãn điểm */}
              <div className="text-left space-y-1">
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${theme.badge}`}>
                  {theme.label}
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {score >= 80 ? 'Năng lực đáp ứng xuất sắc yêu cầu.' : score >= 65 ? 'Nền tảng khá tốt, cần hoàn thiện thêm.' : 'Cần rèn luyện để bù đắp tiêu chuẩn.'}
                </p>
                {breakdown?.penalty && breakdown.penalty > 0 ? (
                  <span className="inline-block text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    Trừ {Math.round(breakdown.penalty)}đ lệch thực tế
                  </span>
                ) : null}
              </div>
            </div>

            {/* Trọng số tóm tắt */}
            {breakdown?.formulaDescription && (
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 w-full text-[11px] text-slate-400 dark:text-slate-500 text-center">
                <span>Công thức: </span>
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  {breakdown.formulaDescription}
                </span>
              </div>
            )}
          </div>

          {/* Cột phải (7.5 / 12): Lời thoại nhận định của Devie */}
          <div className="lg:col-span-8 p-3.5 sm:p-4 rounded-2xl bg-amber-50/40 dark:bg-slate-800/60 border border-amber-200/70 dark:border-slate-700 flex items-center gap-3 sm:gap-4 shadow-2xs">
            {/* Devie Avatar */}
            <div className="shrink-0 flex flex-col items-center gap-1">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-slate-700 p-1 flex items-center justify-center shadow-xs">
                <img
                  src="/Devie_Guide.png"
                  alt="Devie AI Mentor"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-[10px] font-extrabold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                Devie
              </span>
            </div>

            {/* Khung lời thoại với đuôi mũi tên */}
            <div className="relative flex-1 bg-white dark:bg-slate-900 p-3 sm:p-3.5 rounded-2xl border border-amber-200/60 dark:border-slate-750 shadow-2xs">
              <div className="hidden sm:block absolute top-5 -left-2 w-3.5 h-3.5 bg-white dark:bg-slate-900 rotate-45 border-l border-b border-amber-200/60 dark:border-slate-750" />
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide block">
                  Lời thoại nhận định của Devie
                </span>
                <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed font-normal italic">
                  {getDevieQuote()}
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* 3. Hàng dưới: 3 Thành phần đánh giá nằm ngang (3 Columns) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Chi tiết 3 thành phần năng lực
            </h3>
            <span className="text-[11px] text-slate-400">
              Thang điểm chuẩn 100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Thành phần 1: CV ATS */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Đối soát CV ATS
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                    35%
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {breakdown?.hasCv ? 'Điểm khớp từ khóa' : 'Chưa có bản CV'}
                  </span>
                  <div>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {breakdown?.cvScore != null ? `${Math.round(breakdown.cvScore)}` : '--'}
                    </span>
                    <span className="text-[10px] text-slate-400">/100</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${breakdown?.cvScore != null ? Math.min(100, Math.max(0, breakdown.cvScore)) : 0}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAction('/resume')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition cursor-pointer"
                >
                  <span>{breakdown?.hasCv ? 'Tối ưu lại CV' : 'Tải lên CV ngay'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Thành phần 2: Phỏng vấn */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Phỏng vấn giả lập
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                    45%
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {breakdown?.hasInterview ? 'TB các phiên hoàn thành' : 'Chưa có phiên phỏng vấn'}
                  </span>
                  <div>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {breakdown?.interviewScore != null ? `${Math.round(breakdown.interviewScore)}` : '--'}
                    </span>
                    <span className="text-[10px] text-slate-400">/100</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${breakdown?.interviewScore != null ? Math.min(100, Math.max(0, breakdown.interviewScore)) : 0}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAction('/interview')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition cursor-pointer"
                >
                  <span>{breakdown?.hasInterview ? 'Luyện phiên mới' : 'Bắt đầu phỏng vấn'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Thành phần 3: Quiz & Flashcard */}
            <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Rèn luyện kiến thức
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                    20%
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[130px]" title={`Quiz: ${breakdown?.quizScore != null ? Math.round(breakdown.quizScore) + 'đ' : '--'} · Flashcard: ${breakdown?.flashcardMastery != null ? Math.round(breakdown.flashcardMastery) + '%' : '--'}`}>
                    Quiz: {breakdown?.quizScore != null ? `${Math.round(breakdown.quizScore)}đ` : '--'} · Card: {breakdown?.flashcardMastery != null ? `${Math.round(breakdown.flashcardMastery)}%` : '--'}
                  </span>
                  <div>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {breakdown?.learningScore != null ? `${Math.round(breakdown.learningScore)}` : '--'}
                    </span>
                    <span className="text-[10px] text-slate-400">/100</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${breakdown?.learningScore != null ? Math.min(100, Math.max(0, breakdown.learningScore)) : 0}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAction('/learning')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 transition cursor-pointer"
                >
                  <span>Ôn luyện câu hỏi</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Cảnh báo độ lệch thực tế (Reality Gap Penalty) nếu có - thiết kế thanh ngang gọn */}
        {breakdown?.penalty && breakdown.penalty > 0 ? (
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-800/60 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
            <span>
              <strong>Lưu ý:</strong> Điểm CV ({Math.round(breakdown.cvScore || 0)}đ) và Phỏng vấn ({Math.round(breakdown.interviewScore || 0)}đ) chênh lệch {Math.round(breakdown.realityGap || 0)}đ (&gt; 20đ). Hệ số cân bằng áp dụng trừ {Math.round(breakdown.penalty)} điểm.
            </span>
          </div>
        ) : null}

        {/* 5. Footer gọn gàng */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            Đóng báo cáo
          </button>
        </div>
      </div>
    </div>
  );
};
