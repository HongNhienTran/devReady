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

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Đánh Giá Tác Phong & Độ Tập Trung
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
              Video Proctoring
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Phân tích hành vi thời gian thực qua thị giác máy tính trong suốt buổi phỏng vấn video
          </p>
        </div>
      </div>

      {/* 2 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Độ tập trung */}
        <div className="p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-700/80 space-y-5 flex flex-col justify-between">
          <div className="space-y-4 flex flex-col items-center text-center">
            {/* Icon */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-xs border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 p-0.5 flex items-center justify-center">
              <img
                src="/icons/interview/pillar_focus.png"
                alt="Độ tập trung"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            {/* Title & Weight */}
            <div className="space-y-1 w-full">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Độ tập trung
              </h3>
              <div>
                <span className="inline-block text-xs font-bold px-3 py-0.5 rounded-full border bg-cyan-50 text-cyan-600 dark:bg-cyan-950/50 dark:text-cyan-300 border-cyan-100/80 dark:border-cyan-900/40">
                  Trọng số 7.5%
                </span>
              </div>
            </div>

            {/* Score */}
            <div className="w-full pt-1 flex items-baseline justify-center gap-1 text-slate-900 dark:text-white">
              <span className="text-4xl font-black tracking-tight">{focusScore}</span>
              <span className="text-sm font-extrabold text-slate-500 dark:text-slate-400">/100</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, focusScore))}%` }}
              />
            </div>
          </div>

          {/* Detailed Observations List */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-semibold">
            <div className="font-bold text-slate-900 dark:text-white">
              <span>Phân tích ánh mắt & độ tập trung:</span>
            </div>
            <ul className="space-y-1.5 pl-4 list-disc marker:text-cyan-500">
              {focusInfo.details.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-cyan-700 dark:text-cyan-300">
              <span className="font-bold mr-1">Gợi ý:</span>
              <span className="italic">{focusInfo.tip}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Tác phong phỏng vấn */}
        <div className="p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-700/80 space-y-5 flex flex-col justify-between">
          <div className="space-y-4 flex flex-col items-center text-center">
            {/* Icon */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-xs border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 p-0.5 flex items-center justify-center">
              <img
                src="/icons/interview/pillar_manner.png"
                alt="Tác phong phỏng vấn"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            {/* Title & Weight */}
            <div className="space-y-1 w-full">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Tác phong phỏng vấn
              </h3>
              <div>
                <span className="inline-block text-xs font-bold px-3 py-0.5 rounded-full border bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/80 dark:border-amber-900/40">
                  Trọng số 7.5%
                </span>
              </div>
            </div>

            {/* Score */}
            <div className="w-full pt-1 flex items-baseline justify-center gap-1 text-slate-900 dark:text-white">
              <span className="text-4xl font-black tracking-tight">{attireScore}</span>
              <span className="text-sm font-extrabold text-slate-500 dark:text-slate-400">/100</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, attireScore))}%` }}
              />
            </div>
          </div>

          {/* Detailed Observations List */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-semibold">
            <div className="font-bold text-slate-900 dark:text-white">
              <span>Phân tích tác phong & trang phục:</span>
            </div>
            <ul className="space-y-1.5 pl-4 list-disc marker:text-amber-500">
              {attireInfo.details.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-amber-700 dark:text-amber-300">
              <span className="font-bold mr-1">Gợi ý:</span>
              <span className="italic">{attireInfo.tip}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
