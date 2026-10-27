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
          'Ít đảo mắt hoặc phân tâm bởi các yếu tố bên ngoài khu vực phỏng vấn.',
          'Thể hiện sự tập trung cao độ và sẵn sàng tiếp nhận thông tin từ giám khảo.',
        ],
        tip: 'Tiếp tục duy trì cự ly ngồi và góc nhìn màn hình chuẩn mực như hiện tại.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Thỉnh thoảng nhìn lệch khỏi camera hoặc nhìn xuống ghi chú trong lúc trả lời.',
          'Cần rèn luyện thói quen nhìn thẳng vào webcam thay vì nhìn vào hình ảnh của bản thân.',
          'Độ tập trung có xu hướng giảm nhẹ về cuối các câu hỏi tình huống dài.',
        ],
        tip: 'Hãy đặt camera ngang tầm mắt và dán một điểm đánh dấu nhỏ cạnh webcam để dễ định hình ánh nhìn.',
      };
    }
    return {
      details: [
        'Thường xuyên nhìn ra ngoài khung hình, thiếu tương tác mắt với người phỏng vấn.',
        'Có biểu hiện phân tâm rõ rệt hoặc thao tác với thiết bị khác trong lúc phỏng vấn.',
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
          'Không gian phía sau gọn gàng, không có tạp âm hoặc chuyển động gây xao nhãng.',
        ],
        tip: 'Tác phong chuyên nghiệp này tạo ấn tượng ban đầu rất tốt với nhà tuyển dụng.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Trang phục ở mức chấp nhận được nhưng có thể nâng cấp thêm tính chuyên nghiệp (áo có cổ hoặc sơ mi).',
          'Ánh sáng phòng hơi tối hoặc bị ngược sáng khiến khung hình chưa thật sự rõ nét.',
          'Tư thế ngồi thi thoảng bị tựa sâu hoặc rung lắc nhẹ khi nói.',
        ],
        tip: 'Cải thiện nguồn sáng chiếu trực diện vào khuôn mặt và ngồi vững vàng trong suốt buổi.',
      };
    }
    return {
      details: [
        'Trang phục quá xuề xòa hoặc chưa phù hợp với một buổi phỏng vấn tuyển dụng chính thức.',
        'Góc máy quay quá thấp hoặc quá cao, phông nền lộn xộn ảnh hưởng đến độ tập trung của giám khảo.',
        'Tác phong ngồi còn thiếu nghiêm túc hoặc chuyển động liên tục trong lúc trò chuyện.',
      ],
      tip: 'Chuẩn bị trang phục lịch sự và kiểm tra kỹ khung hình webcam trước khi bấm tham gia phỏng vấn.',
    };
  };

  const focusInfo = getFocusDetails(focusScore);
  const attireInfo = getAttireDetails(attireScore);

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
              className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_2px_8px_rgba(23,36,58,0.04)] dark:shadow-none flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                {/* Header: Icon + Title + Weight */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center">
                      <img
                        src={pillar.imageSrc}
                        alt={pillar.title}
                        className="w-full h-full object-contain drop-shadow-xs"
                      />
                    </div>
                    <h3 className="text-base sm:text-[17px] font-semibold text-[#17243A] dark:text-white leading-tight">
                      {pillar.title}
                    </h3>
                  </div>
                </div>

                {/* Score & Progress Bar */}
                <div className="mt-4 mb-5 space-y-2">
                  <div className="flex items-baseline gap-1 text-[#17243A] dark:text-white">
                    <span className="text-4xl font-bold tracking-tight">
                      {pillar.score}
                    </span>
                    <span className="text-base font-normal text-[#64748B] dark:text-slate-400">
                      /100
                    </span>
                  </div>

                  {/* Minimalist Progress Bar */}
                  <div className="w-full h-2 bg-[#E8EDF4] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2864E8] rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, pillar.score))}%`,
                      }}
                    />
                  </div>
                </div>

                {/* NHẬN ĐỊNH Section */}
                <div className="space-y-3">
                  <div className="text-xs font-bold tracking-wider text-[#64748B] dark:text-slate-400 uppercase">
                    NHẬN ĐỊNH
                  </div>
                  <ul className="space-y-3.5">
                    {pillar.info.details.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 mt-2 shrink-0" />
                        <span className="text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* KẾ HOẠCH CẢI THIỆN Section */}
              <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-slate-800">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-[#E2E8F0]/70 dark:border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold tracking-wider text-[#64748B] dark:text-slate-400 uppercase">
                    KẾ HOẠCH CẢI THIỆN
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155] dark:text-slate-300 font-normal">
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
