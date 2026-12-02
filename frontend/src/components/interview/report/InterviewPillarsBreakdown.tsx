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
    if (score >= 70) return 'bg-[#2563EB]';
    return 'bg-[#6488C4]';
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
  const rawTopic =
    session?.topic && !normalizeToPositionEnum(session.topic) ? session.topic.trim() : '';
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
      indexLabel: '01',
      title: 'Kiến thức chuyên môn',
      score: techScore,
      info: techInfo,
      ctaLinks: [
        { url: flashcardUrl, text: 'Bộ thẻ Flashcard' },
        { url: quizUrl, text: 'Bộ Quiz ôn luyện' },
      ],
    },
    {
      indexLabel: '02',
      title: 'Giải quyết vấn đề',
      score: probScore,
      info: probInfo,
    },
    {
      indexLabel: '03',
      title: 'Giao tiếp & Lập luận',
      score: commScore,
      info: commInfo,
    },
  ];

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#10233F] dark:text-slate-100 tracking-tight">
          Đánh giá chi tiết năng lực
        </h2>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 ">
        {pillars.map((pillar) => (
          <div
            key={pillar.indexLabel}
            className="p-5 rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border-2 border-[#ADCCF0] dark:border-slate-800 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              {/* 1. Competency Index & Title */}
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-[#E7F0FC] dark:bg-blue-950/60 text-[#1E4FAD] dark:text-blue-300 text-xs font-bold tabular-nums shrink-0">
                  {pillar.indexLabel}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#10233F] dark:text-white leading-snug truncate">
                  {pillar.title}
                </h3>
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

                <div className="w-full h-2 bg-[#C6DAF0] dark:bg-slate-800 rounded-full overflow-hidden">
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
            <div className="p-4 rounded-xl bg-[#B6D3F7] dark:bg-slate-800/50 border border-[#DAE6F6] dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E293B] dark:text-blue-300">
                Gợi ý cải thiện
              </div>
              <p className="text-[15px] leading-7 text-[#1E293B] dark:text-slate-200 font-normal">
                {pillar.info.tip}
              </p>

              {pillar.ctaLinks && pillar.ctaLinks.length > 0 && (
                <div className="pt-3 border-t border-[#D6E4F5] dark:border-slate-700/70 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#556D8C] dark:text-slate-400">
                    Tài liệu luyện tập
                  </div>
                  <div className="space-y-1.5">
                    {pillar.ctaLinks.map((cta, cIdx) => (
                      <Link
                        key={cIdx}
                        to={cta.url}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#3774BE] hover:bg-[#1F5698] dark:bg-slate-900 border border-[#CFDDF2] dark:border-slate-700 hover:border-[#2563EB] transition-colors group"
                      >
                        <span className="text-sm font-semibold text-white dark:text-blue-400 truncate">
                          {cta.text}
                        </span>
                        <ArrowRight className="w-4 h-4 text-white dark:text-blue-400 group-hover:translate-x-0.5 transition-transform ml-2 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
