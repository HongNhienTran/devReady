import React from 'react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewPillarsBreakdownProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewPillarsBreakdown: React.FC<InterviewPillarsBreakdownProps> = ({
  report,
  session,
}) => {
  const isVideo = session?.mode === 'VIDEO_CALL';

  const getTechnicalDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Nắm chắc các khái niệm nền tảng, thuật toán và cấu trúc dữ liệu theo yêu cầu vị trí.',
          'Áp dụng tốt best practices, giải thích rõ ràng nguyên lý hoạt động của công nghệ.',
          'Khả năng liên hệ kiến thức với các bài toán thực tế trong dự án rất tự tin.',
        ],
        tip: 'Tiếp tục đào sâu vào kiến trúc hệ thống phân tán và tối ưu hóa hiệu năng chuyên sâu.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Nắm được các khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu cơ chế hoạt động.',
          'Cần củng cố thêm các thuật ngữ chuyên môn và cách thức tổ chức mã nguồn chuẩn mực.',
          'Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng từ kinh nghiệm thực chiến.',
        ],
        tip: 'Luyện tập thêm các câu hỏi phỏng vấn chuyên sâu và xây dựng mini-project để kiểm chứng lý thuyết.',
      };
    }
    return {
      details: [
        'Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.',
        'Chưa trình bày được giải pháp kỹ thuật cụ thể cho các câu hỏi tình huống.',
        'Cần ôn tập lại từ tài liệu kỹ thuật cốt lõi và các tiêu chuẩn lập trình cơ bản.',
      ],
      tip: 'Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn được gợi ý.',
    };
  };

  const getProblemSolvingDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Tiếp cận bài toán có phương pháp, biết phân tách vấn đề phức tạp thành các phần nhỏ.',
          'Đưa ra giải pháp khả thi, phân tích được ưu nhược điểm và phương án dự phòng.',
          'Tư duy logic nhạy bén, phản xạ tốt trước các câu hỏi đào sâu hoặc đổi yêu cầu bất ngờ.',
        ],
        tip: 'Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao và tối ưu chi phí hạ tầng.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Đã đưa ra được hướng giải quyết nhưng chưa tính toán hết các trường hợp biên (edge cases).',
          'Còn phụ thuộc nhiều vào gợi ý của người phỏng vấn khi gặp tình huống phức tạp.',
          'Giải pháp giải quyết được phần ngọn nhưng chưa đào sâu tìm nguyên nhân gốc rễ (root cause).',
        ],
        tip: 'Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.',
      };
    }
    return {
      details: [
        'Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích và đặt câu hỏi làm rõ đề bài.',
        'Giải pháp đưa ra còn mơ hồ hoặc không khả thi trong môi trường sản xuất thực tế.',
        'Dễ mất phương hướng khi người phỏng vấn đặt câu hỏi phản biện.',
      ],
      tip: 'Rèn luyện tư duy phản biện qua các bài toán System Design và tình huống xử lý sự cố thực tế.',
    };
  };

  const getCommunicationDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Trình bày mạch lạc, tự tin, phát âm rõ ràng và tốc độ nói phù hợp.',
          'Cấu trúc câu trả lời logic (tập trung vào trọng tâm câu hỏi trước khi mở rộng).',
          'Lắng nghe tích cực, tương tác khéo léo và tạo được thiện cảm với người phỏng vấn.',
        ],
        tip: 'Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực trong mọi vòng phỏng vấn.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Diễn đạt đôi chỗ còn dài dòng, lan man hoặc dùng nhiều từ đệm (à, ừm).',
          'Chưa biết cách tóm lược ý chính khi trả lời các câu hỏi rộng.',
          'Thi thoảng ngắt lời hoặc chưa nắm bắt trọn vẹn ý tứ trong câu hỏi của giám khảo.',
        ],
        tip: 'Áp dụng nguyên tắc "Kết luận trước - Diễn giải sau" để câu trả lời luôn sắc bén.',
      };
    }
    return {
      details: [
        'Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt ấp úng hoặc trả lời lạc đề.',
        'Chưa duy trì được sự tự tin và nhịp điệu tương tác trong suốt buổi phỏng vấn.',
        'Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu.',
      ],
      tip: 'Luyện tập trả lời trước gương hoặc ghi âm lại giọng nói để tự điều chỉnh nhịp điệu và từ đệm.',
    };
  };

  const techScore = Math.round(report.technicalScore || 0);
  const probScore = Math.round(report.problemSolvingScore || 0);
  const commScore = Math.round(report.communicationScore || 0);

  const techInfo = getTechnicalDetails(techScore);
  const probInfo = getProblemSolvingDetails(probScore);
  const commInfo = getCommunicationDetails(commScore);

  const pillars = [
    {
      title: 'Kiến thức chuyên môn',
      weight: isVideo ? 'Trọng số 45%' : 'Trọng số 50%',
      score: techScore,
      imageSrc: '/icons/interview/pillar_technical.png',
      pillBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300 border-blue-100/80 dark:border-blue-900/40',
      barColor: 'bg-blue-600',
      analysisTitle: 'Phân tích chuyên môn & kiến thức:',
      info: techInfo,
      markerColor: 'marker:text-blue-500',
      tipColor: 'text-blue-700 dark:text-blue-300',
    },
    {
      title: 'Giải quyết vấn đề',
      weight: isVideo ? 'Trọng số 25%' : 'Trọng số 30%',
      score: probScore,
      imageSrc: '/icons/interview/pillar_problem_solving.png',
      pillBg: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300 border-cyan-100/80 dark:border-cyan-900/40',
      barColor: 'bg-cyan-600',
      analysisTitle: 'Phân tích tư duy & giải quyết vấn đề:',
      info: probInfo,
      markerColor: 'marker:text-cyan-500',
      tipColor: 'text-cyan-700 dark:text-cyan-300',
    },
    {
      title: 'Giao tiếp & Lập luận',
      weight: isVideo ? 'Trọng số 15%' : 'Trọng số 20%',
      score: commScore,
      imageSrc: '/icons/interview/pillar_communication.png',
      pillBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-100/80 dark:border-emerald-900/40',
      barColor: 'bg-emerald-500',
      analysisTitle: 'Phân tích diễn đạt & lập luận:',
      info: commInfo,
      markerColor: 'marker:text-emerald-500',
      tipColor: 'text-emerald-700 dark:text-emerald-300',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            Đánh Giá Chi Tiết Theo Từng Tiêu Chí
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Phân tích 3 trụ cột năng lực cốt lõi kèm theo nhận xét chi tiết và định hướng phát triển
          </p>
        </div>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map((pillar, idx) => {
          return (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-700/80 space-y-5 flex flex-col justify-between hover:shadow-md transition-shadow duration-200"
            >
              {/* Top Score Box */}
              <div className="space-y-4 flex flex-col items-center text-center">
                {/* Clean 2D Icon */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-xs border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 p-0.5 flex items-center justify-center">
                  <img
                    src={pillar.imageSrc}
                    alt={pillar.title}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>

                {/* Title & Weight */}
                <div className="space-y-1 w-full">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <div>
                    <span
                      className={`inline-block text-xs font-bold px-3 py-0.5 rounded-full border ${pillar.pillBg}`}
                    >
                      {pillar.weight}
                    </span>
                  </div>
                </div>

                {/* Score */}
                <div className="w-full pt-1 flex items-baseline justify-center gap-1 text-slate-900 dark:text-white">
                  <span className="text-4xl font-black tracking-tight">
                    {pillar.score}
                  </span>
                  <span className="text-sm font-extrabold text-slate-500 dark:text-slate-400">
                    /100
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${pillar.barColor} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.min(100, Math.max(0, pillar.score))}%` }}
                  />
                </div>
              </div>

              {/* Attached Detailed Analysis & Recommendations */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-semibold">
                <div className="font-bold text-slate-900 dark:text-white">
                  <span>{pillar.analysisTitle}</span>
                </div>
                <ul className={`space-y-1.5 pl-4 list-disc ${pillar.markerColor}`}>
                  {pillar.info.details.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <div className={`pt-2 border-t border-slate-100 dark:border-slate-800 ${pillar.tipColor}`}>
                  <span className="font-bold mr-1">Gợi ý:</span>
                  <span className="italic">{pillar.info.tip}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
