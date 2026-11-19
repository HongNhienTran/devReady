import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';
import { normalizeToPositionEnum } from '@/utils/positionUtils';

interface InterviewPillarsBreakdownProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewPillarsBreakdown: React.FC<InterviewPillarsBreakdownProps> = ({
  report,
  session,
}) => {
  const getBarColor = (score: number) => {
    if (score >= 85) return 'bg-emerald-500';
    if (score >= 70) return 'bg-blue-500';
    return 'bg-rose-500';
  };

  const getTechnicalDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Nắm chắc các khái niệm nền tảng, thuật toán và cấu trúc dữ liệu theo yêu cầu vị trí.',
          'Áp dụng tốt best practices, giải thích rõ ràng nguyên lý hoạt động của công nghệ.',
        ],
        tip: 'Tiếp tục đào sâu vào kiến trúc hệ thống phân tán và tối ưu hóa hiệu năng chuyên sâu.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Nắm được các khái niệm cơ bản nhưng còn lúng túng khi giải thích sâu cơ chế hoạt động.',
          'Có tư duy công nghệ đúng đắn nhưng thiếu dẫn chứng từ kinh nghiệm thực chiến.',
        ],
        tip: 'Luyện tập thêm các câu hỏi phỏng vấn chuyên sâu và xây dựng mini-project để kiểm chứng lý thuyết.',
      };
    }
    return {
      details: [
        'Hổng kiến thức nền tảng trọng tâm của vị trí ứng tuyển.',
        'Chưa trình bày được giải pháp kỹ thuật cụ thể cho các câu hỏi tình huống.',
      ],
      tip: 'Ưu tiên ôn tập theo lộ trình Flashcards và làm lại các bài Quiz chuyên môn được gợi ý.',
    };
  };

  const getProblemSolvingDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Tiếp cận bài toán có phương pháp, biết phân tách vấn đề phức tạp thành các phần nhỏ.',
          'Tư duy logic nhạy bén, phản xạ tốt trước các câu hỏi đào sâu hoặc đổi yêu cầu bất ngờ.',
        ],
        tip: 'Rèn luyện thêm kỹ năng thiết kế hệ thống chịu tải cao và tối ưu chi phí hạ tầng.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Đã đưa ra được hướng giải quyết nhưng chưa tính toán hết các trường hợp biên (edge cases).',
          'Giải pháp giải quyết được phần ngọn nhưng chưa đào sâu tìm nguyên nhân gốc rễ (root cause).',
        ],
        tip: 'Hãy áp dụng mô hình STAR hoặc phương pháp 5 Whys khi đối mặt với tình huống hóc búa.',
      };
    }
    return {
      details: [
        'Lúng túng khi tiếp nhận đề bài, chưa có quy trình phân tích và đặt câu hỏi làm rõ đề bài.',
        'Giải pháp đưa ra còn mơ hồ hoặc không khả thi trong môi trường sản xuất thực tế.',
      ],
      tip: 'Rèn luyện tư duy phản biện qua các bài toán System Design và tình huống xử lý sự cố thực tế.',
    };
  };

  const getCommunicationDetails = (score: number) => {
    if (score >= 75) {
      return {
        details: [
          'Trình bày mạch lạc, tự tin, phát âm rõ ràng và tốc độ nói phù hợp.',
          'Cấu trúc câu trả lời logic, tập trung vào trọng tâm câu hỏi trước khi mở rộng.',
        ],
        tip: 'Phát huy phong thái tự tin và duy trì ngôn ngữ cơ thể tích cực trong mọi vòng phỏng vấn.',
      };
    }
    if (score >= 50) {
      return {
        details: [
          'Diễn đạt đôi chỗ còn dài dòng, lan man hoặc dùng nhiều từ đệm (à, ừm).',
          'Chưa biết cách tóm lược ý chính khi trả lời các câu hỏi rộng.',
        ],
        tip: 'Áp dụng nguyên tắc "Kết luận trước - Diễn giải sau" để câu trả lời luôn sắc bén.',
      };
    }
    return {
      details: [
        'Câu trả lời thiếu cấu trúc rõ ràng, diễn đạt ấp úng hoặc trả lời lạc đề.',
        'Khả năng giải thích khái niệm phức tạp một cách đơn giản còn yếu.',
      ],
      tip: 'Luyện tập trả lời trước gương hoặc ghi âm lại giọng nói để tự điều chỉnh nhịp điệu và từ đệm.',
    };
  };

  const techScore = Math.round(report.technicalScore || 0);
  const probScore = Math.round(report.problemSolvingScore || 0);
  const commScore = Math.round(report.communicationScore || 0);

  const hasRealAnswers = Boolean(
    session?.questions?.some((q) => {
      const txt = q.answer?.transcriptText?.trim();
      return (
        txt &&
        txt.toLowerCase() !== 'chưa trả lời' &&
        txt.toLowerCase() !== 'chưa nhận được câu trả lời từ ứng viên.'
      );
    })
  );
  const isUnansweredSession = (report.overallScore ?? 0) <= 0 && !hasRealAnswers;

  const fallbackTech = isUnansweredSession
    ? {
      details: ['Chưa ghi nhận câu trả lời thực tế của ứng viên cho nhóm tiêu chí này.'],
      tip: 'Hoàn thành trả lời các câu hỏi chuyên môn trong buổi phỏng vấn tiếp theo để nhận đánh giá chi tiết.',
    }
    : getTechnicalDetails(techScore);

  const fallbackProb = isUnansweredSession
    ? {
      details: ['Chưa có dữ liệu xử lý tình huống thực tế từ ứng viên trong phiên phỏng vấn này.'],
      tip: 'Tham gia trả lời đầy đủ các câu hỏi tình huống để hệ thống phân tích tư duy giải quyết vấn đề.',
    }
    : getProblemSolvingDetails(probScore);

  const fallbackComm = isUnansweredSession
    ? {
      details: ['Chưa có nội dung phản hồi thực tế để đánh giá khả năng diễn đạt và lập luận.'],
      tip: 'Trình bày câu trả lời rõ ràng trong buổi phỏng vấn tiếp theo để nhận phản hồi về kỹ năng giao tiếp.',
    }
    : getCommunicationDetails(commScore);

  const techInfo = {
    details:
      report.technicalDetails && report.technicalDetails.length > 0
        ? report.technicalDetails.slice(0, 2)
        : fallbackTech.details.slice(0, 2),
    tip: report.technicalTip || fallbackTech.tip,
  };

  const probInfo = {
    details:
      report.problemSolvingDetails && report.problemSolvingDetails.length > 0
        ? report.problemSolvingDetails.slice(0, 2)
        : fallbackProb.details.slice(0, 2),
    tip: report.problemSolvingTip || fallbackProb.tip,
  };

  const commInfo = {
    details:
      report.communicationDetails && report.communicationDetails.length > 0
        ? report.communicationDetails.slice(0, 2)
        : fallbackComm.details.slice(0, 2),
    tip: report.communicationTip || fallbackComm.tip,
  };

  const normalizedPos = normalizeToPositionEnum(session?.position);
  const rawTopic = (session?.topic && !normalizeToPositionEnum(session.topic)) ? session.topic.trim() : '';
  const queryParams = new URLSearchParams();
  if (normalizedPos) {
    queryParams.set('position', normalizedPos);
  }
  if (rawTopic) {
    queryParams.set('topic', rawTopic);
  }
  const queryString = queryParams.toString();
  const flashcardUrl = queryString ? `/flashcards?${queryString}` : '/flashcards';
  const quizUrl = queryString ? `/quizzes?${queryString}` : '/quizzes';

  const pillars = [
    {
      title: 'Kiến thức chuyên môn',
      score: techScore,
      imageSrc: '/icons/interview/pillar_technical.png',
      info: techInfo,
      ctaLinks: [
        {
          url: flashcardUrl,
          text: `Bộ thẻ Flashcard`,
        },
        {
          url: quizUrl,
          text: `Bộ Quiz ôn luyện`,
        },
      ],
    },
    {
      title: 'Giải quyết vấn đề',
      score: probScore,
      imageSrc: '/icons/interview/pillar_problem_solving.png',
      info: probInfo,
    },
    {
      title: 'Giao tiếp & Lập luận',
      score: commScore,
      imageSrc: '/icons/interview/pillar_communication.png',
      info: commInfo,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#17243A] dark:text-white tracking-tight">
            Đánh Giá Chi Tiết
          </h2>
        </div>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {pillars.map((pillar, idx) => {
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

                {/* 3. NHẬN ĐỊNH Section */}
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

                  {/* SUBSECTION LABEL & LINKS: TÀI LIỆU LUYỆN TẬP */}
                  {pillar.ctaLinks && pillar.ctaLinks.length > 0 && (
                    <div className="pt-3.5 border-t border-[#D9E2EF] dark:border-slate-700/60 space-y-2.5">
                      <div className="text-[14px] sm:text-[15px] font-extrabold tracking-wide text-[#17243A] dark:text-slate-200 uppercase">
                        TÀI LIỆU LUYỆN TẬP
                      </div>
                      <div className="space-y-2">
                        {pillar.ctaLinks.map((cta, cIdx) => (
                          <Link
                            key={cIdx}
                            to={cta.url}
                            className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#D9E2EF] dark:border-slate-700 hover:border-[#2458D3] hover:shadow-xs transition-all group"
                          >
                            <span className="text-[15px] sm:text-[16px] font-bold text-[#2458D3] dark:text-blue-400 leading-[1.5] truncate">
                              {cta.text}
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#2458D3] dark:text-blue-400 group-hover:translate-x-1 transition-transform ml-2 shrink-0" />
                          </Link>
                        ))}
                      </div>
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
