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
    if (score >= 85) return 'bg-emerald-500';
    if (score >= 70) return 'bg-blue-500';
    return 'bg-rose-500';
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
      title: 'Độ tập trung',
      weight: 'Trọng số 7.5%',
      score: focusScore,
      imageSrc: '/icons/interview/pillar_focus.png',
      info: focusInfo,
    },
    {
      title: 'Tác phong phỏng vấn',
      weight: 'Trọng số 7.5%',
      score: attireScore,
      imageSrc: '/icons/interview/pillar_manner.png',
      info: attireInfo,
    },
  ];

  return (
    <div className="space-y-5">
      {/* 2 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {videoPillars.map((pillar, idx) => {
          return (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] hover:-translate-y-0.5 dark:shadow-none flex flex-col justify-between transition-all duration-200"
            >
              <div>
                {/* 1. Competency Title & Icon */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 shrink-0 flex items-center justify-center">
                      <img
                        src={pillar.imageSrc}
                        alt={pillar.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <h3 className="text-[22px] sm:text-[24px] font-bold text-[#17243A] dark:text-white leading-[1.35]">
                      {pillar.title}
                    </h3>
                  </div>
                </div>

                {/* Score & Progress Bar */}
                <div className="mt-5 mb-6 space-y-2.5">
                  <div className="flex items-baseline gap-1 text-[#17243A] dark:text-white">
                    <span className="text-[52px] sm:text-[54px] font-bold tracking-tight tabular-nums leading-none">
                      {pillar.score}
                    </span>
                    <span className="text-[18px] sm:text-[19px] font-medium text-[#64748B] dark:text-slate-400">
                      /100
                    </span>
                  </div>

                  {/* 2. Progress Bar */}
                  <div className="w-full h-2 bg-[#E5EBF3] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getBarColor(pillar.score)} rounded-full transition-all duration-300`}
                      style={{
                        width: `${Math.min(100, Math.max(0, pillar.score))}%`,
                      }}
                    />
                  </div>
                </div>

                {/* 3. NHẬN XÉT Section */}
                <div className="space-y-3.5">
                  <div className="text-[15px] sm:text-[16px] font-extrabold tracking-wide text-[#17243A] dark:text-slate-100 uppercase">
                    NHẬN XÉT
                  </div>
                  <div className="space-y-4">
                    {pillar.info.details.map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span className="text-[13px] sm:text-[14px] font-bold text-[#17243A] dark:text-slate-300 tabular-nums shrink-0 pt-0.5">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#17243A] dark:text-slate-100 font-semibold">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. KẾ HOẠCH CẢI THIỆN Section */}
              <div className="mt-6 pt-5 border-t border-[#D9E2EF] dark:border-slate-800">
                <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/40 border border-[#D9E2EF] dark:border-slate-800/80 space-y-3.5">
                  <div className="text-[15px] sm:text-[16px] font-extrabold tracking-wide text-[#17243A] dark:text-slate-100 uppercase">
                    GỢI Ý CẢI THIỆN
                  </div>
                  <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#17243A] dark:text-slate-100 font-semibold">
                    {pillar.info.tip}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
