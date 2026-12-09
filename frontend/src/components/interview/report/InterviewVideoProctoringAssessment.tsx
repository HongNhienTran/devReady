import React from 'react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewVideoProctoringAssessmentProps {
  report: InterviewReport;
  session?: InterviewSession | null;
}

export const InterviewVideoProctoringAssessment: React.FC<InterviewVideoProctoringAssessmentProps> = ({
  report,
}) => {

  const focusScore = Math.round(report.focusScore || 0);
  const attireScore = Math.round(report.attireScore || 0);

  const getFocusDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Duy trì giao tiếp bằng mắt (eye-contact) trực diện với camera một cách tự nhiên và ổn định.',
          'Thể hiện sự tập trung cao độ và sẵn sàng tiếp nhận thông tin từ giám khảo.',
        ],
        tip: 'Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống trong lúc trả lời.',
          'Độ tập trung có xu hướng giảm nhẹ về cuối các câu hỏi tình huống dài.',
        ],
        tip: 'Hãy đặt camera ngang tầm mắt và dán một điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.',
      };
    }
    return {
      details: [
        'Thường xuyên nhìn ra ngoài khung hình, thiếu tương tác mắt với người phỏng vấn.',
        'Ánh mắt chuyển động liên tục thể hiện sự thiếu tự tin hoặc chưa tập trung vào câu hỏi.',
      ],
      tip: 'Đảm bảo không gian phỏng vấn yên tĩnh, đóng toàn bộ các ứng dụng gây xao nhãng trước khi vào phòng phỏng vấn.',
    };
  };

  const getAttireDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Trang phục lịch sự, chỉnh chu và phù hợp với tiêu chuẩn môi trường doanh nghiệp công nghệ.',
          'Tư thế ngồi thẳng thắn, góc máy quay ngang tầm mắt, đủ sáng và khung hình chuyên nghiệp.',
        ],
        tip: 'Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Trang phục ở mức chấp nhận được, có thể nâng cấp thêm tính chuyên nghiệp (áo có cổ hoặc sơ mi).',
          'Ánh sáng phòng hơi tối hoặc bị ngược sáng khiến khung hình chưa thật sự rõ nét.',
        ],
        tip: 'Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.',
      };
    }
    return {
      details: [
        'Trang phục quá xuề xòa hoặc chưa phù hợp với một buổi phỏng vấn tuyển dụng chính thức.',
        'Góc máy quay chưa chuẩn hoặc phông nền lộn xộn ảnh hưởng đến độ tập trung của giám khảo.',
      ],
      tip: 'Chuẩn bị trang phục lịch sự và kiểm tra kỹ khung hình webcam trước khi bấm tham gia phỏng vấn.',
    };
  };

  const fallbackFocus =
    focusScore <= 0
      ? {
          details: ['Chưa ghi nhận dữ liệu camera về độ tập trung trong phiên phỏng vấn này.'],
          tip: 'Bật camera ổn định trong suốt phiên phỏng vấn Video Call để hệ thống phân tích ánh nhìn.',
        }
      : getFocusDetails(focusScore);

  const fallbackAttire =
    attireScore <= 0
      ? {
          details: ['Chưa ghi nhận dữ liệu hình ảnh về tác phong trong phiên phỏng vấn này.'],
          tip: 'Đảm bảo khung hình đủ sáng và bật webcam khi tham gia phỏng vấn Video Call.',
        }
      : getAttireDetails(attireScore);

  const focusInfo = {
    details:
      report.focusDetails && report.focusDetails.length > 0
        ? report.focusDetails.slice(0, 2)
        : fallbackFocus.details.slice(0, 2),
    tip: report.focusTip || fallbackFocus.tip,
  };

  const attireInfo = {
    details:
      report.attireDetails && report.attireDetails.length > 0
        ? report.attireDetails.slice(0, 2)
        : fallbackAttire.details.slice(0, 2),
    tip: report.attireTip || fallbackAttire.tip,
  };

  const videoPillars = [
    {
      indexLabel: '04',
      title: 'Độ tập trung',
      weight: 'Trọng số 7.5%',
      score: focusScore,
      color: '#EF4444',
      info: focusInfo,
    },
    {
      indexLabel: '05',
      title: 'Tác phong phỏng vấn',
      weight: 'Trọng số 7.5%',
      score: attireScore,
      color: '#06B6D4',
      info: attireInfo,
    },
  ];

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 border-b-[3px] border-b-slate-400/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Đánh Giá Tác Phong & Tập Trung (Video)
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {videoPillars.map((pillar) => (
          <div
            key={pillar.indexLabel}
            className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300/90 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 transition-all duration-200 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              {/* 1. Competency Color Dot, Title & Score */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: pillar.color }}
                  />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug truncate">
                    {pillar.title}
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                    ({pillar.weight})
                  </span>
                </div>
                <span className="font-black text-slate-900 dark:text-white text-sm sm:text-base shrink-0 tabular-nums">
                  {pillar.score}/100
                </span>
              </div>

              {/* 2. Progress Bar */}
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, pillar.score))}%`,
                    backgroundColor: pillar.color,
                  }}
                />
              </div>

              {/* 3. Nhận xét */}
              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Nhận xét
                </div>
                <div className="space-y-2">
                  {pillar.info.details.map((item, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums shrink-0 pt-1">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Gợi ý cải thiện */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border-2 border-slate-300/80 dark:border-slate-700/80 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Gợi ý cải thiện
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                {pillar.info.tip}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
