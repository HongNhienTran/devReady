import React from 'react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewVideoProctoringAssessmentProps {
  report: InterviewReport;
  session?: InterviewSession | null;
}

export const InterviewVideoProctoringAssessment: React.FC<InterviewVideoProctoringAssessmentProps> = ({
  report,
}) => {
  const getBarColor = (score: number) => {
    if (score >= 70) return 'bg-[#2563EB]';
    return 'bg-[#6488C4]';
  };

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
      info: focusInfo,
    },
    {
      indexLabel: '05',
      title: 'Tác phong phỏng vấn',
      weight: 'Trọng số 7.5%',
      score: attireScore,
      info: attireInfo,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {videoPillars.map((pillar) => (
        <div
          key={pillar.indexLabel}
          className="p-5 rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border border-[#D8E4F3] dark:border-slate-800 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            {/* 1. Competency Index & Title */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-[#E7F0FC] dark:bg-blue-950/60 text-[#1E4FAD] dark:text-blue-300 text-xs font-bold tabular-nums shrink-0">
                  {pillar.indexLabel}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#10233F] dark:text-white leading-snug truncate">
                  {pillar.title}
                </h3>
              </div>
              <span className="text-xs font-medium text-[#556D8C] dark:text-slate-400 shrink-0 tabular-nums">
                {pillar.weight}
              </span>
            </div>

            {/* 2. Score & Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums leading-none text-[#10233F] dark:text-white">
                  {pillar.score}
                </span>
                <span className="text-sm font-medium text-[#556D8C] dark:text-slate-400 tabular-nums">
                  /100
                </span>
              </div>

              <div className="w-full h-2 bg-[#E3ECF7] dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getBarColor(pillar.score)} rounded-full transition-all duration-300`}
                  style={{ width: `${Math.min(100, Math.max(0, pillar.score))}%` }}
                />
              </div>
            </div>

            {/* 3. Nhận xét */}
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#556D8C] dark:text-slate-400">
                Nhận xét
              </div>
              <div className="space-y-2.5">
                {pillar.info.details.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="text-xs font-semibold text-[#556D8C] dark:text-slate-400 tabular-nums shrink-0 pt-1.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-[15px] leading-7 text-[#1F3352] dark:text-slate-200 font-normal">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Gợi ý cải thiện */}
          <div className="p-4 rounded-xl bg-[#EEF4FC] dark:bg-slate-800/50 border border-[#DAE6F6] dark:border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1E4B94] dark:text-blue-300">
              Gợi ý cải thiện
            </div>
            <p className="text-[15px] leading-7 text-[#1F3352] dark:text-slate-200 font-normal">
              {pillar.info.tip}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
