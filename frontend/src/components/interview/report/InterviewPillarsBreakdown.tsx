import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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

  const filterQuery = session?.position || session?.topic || '';
  const displayTargetName = session?.position ? ` (${session.position})` : '';
  const flashcardUrl = `/flashcards?search=${encodeURIComponent(filterQuery)}`;
  const quizUrl = `/quizzes?search=${encodeURIComponent(filterQuery)}`;

  const pillars = [
    {
      title: 'Kiến thức chuyên môn',
      weight: isVideo ? 'Trọng số 45%' : 'Trọng số 50%',
      score: techScore,
      imageSrc: '/icons/interview/pillar_technical.png',
      info: techInfo,
      ctaLinks: [
        {
          url: flashcardUrl,
          text: `Bộ thẻ Flashcard theo vị trí${displayTargetName}`,
        },
        {
          url: quizUrl,
          text: `Bộ Quiz ôn luyện theo vị trí${displayTargetName}`,
        },
      ],
    },
    {
      title: 'Giải quyết vấn đề',
      weight: isVideo ? 'Trọng số 25%' : 'Trọng số 30%',
      score: probScore,
      imageSrc: '/icons/interview/pillar_problem_solving.png',
      info: probInfo,
    },
    {
      title: 'Giao tiếp & Lập luận',
      weight: isVideo ? 'Trọng số 15%' : 'Trọng số 20%',
      score: commScore,
      imageSrc: '/icons/interview/pillar_communication.png',
      info: commInfo,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#17243A] dark:text-white">
            Đánh Giá Chi Tiết Theo Từng Tiêu Chí
          </h2>
        </div>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {pillars.map((pillar, idx) => {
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
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-[#E2E8F0]/70 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold tracking-wider text-[#64748B] dark:text-slate-400 uppercase">
                    KẾ HOẠCH CẢI THIỆN
                  </div>
                  <p className="text-sm leading-relaxed text-[#334155] dark:text-slate-300 font-normal">
                    {pillar.info.tip}
                  </p>
                  {pillar.ctaLinks && pillar.ctaLinks.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                      {pillar.ctaLinks.map((cta, cIdx) => (
                        <Link
                          key={cIdx}
                          to={cta.url}
                          className="flex items-center justify-between text-xs font-semibold text-[#2864E8] hover:text-[#1d4ed8] dark:hover:text-blue-400 group py-1 px-1.5 -mx-1.5 rounded-md hover:bg-blue-50/60 dark:hover:bg-blue-950/30 transition"
                        >
                          <span className="truncate">{cta.text}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform ml-1 text-[#2864E8] dark:text-blue-400" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
