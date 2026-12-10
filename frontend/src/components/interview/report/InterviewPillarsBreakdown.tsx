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
      color: '#2563EB',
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
      color: '#F97316',
      info: probInfo,
    },
    {
      indexLabel: '03',
      title: 'Giao tiếp & Lập luận',
      score: commScore,
      color: '#6366F1',
      info: commInfo,
    },
  ];

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 border-b-[3px] border-b-slate-400/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-5">
      {/* Section Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Chi tiết các tiêu chí đánh giá
        </h2>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {pillars.map((pillar) => (
          <div
            key={pillar.indexLabel}
            className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300/90 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 transition-all duration-200 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              {/* 1. Competency Color Dot & Title */}
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: pillar.color }}
                  />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug truncate">
                    {pillar.title}
                  </h3>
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
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border-2 border-slate-300/80 dark:border-slate-700/80 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Gợi ý cải thiện
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                {pillar.info.tip}
              </p>

              {pillar.ctaLinks && pillar.ctaLinks.length > 0 && (
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/70 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Tài liệu luyện tập
                  </div>
                  <div className="space-y-1.5">
                    {pillar.ctaLinks.map((cta, cIdx) => (
                      <Link
                        key={cIdx}
                        to={cta.url}
                        className={
                          cIdx === 0
                            ? 'flex items-center justify-between px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors group shadow-2xs'
                            : 'flex items-center justify-between px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300/90 dark:border-slate-700 transition-colors group shadow-2xs'
                        }
                      >
                        <span className="text-xs sm:text-sm font-bold truncate">
                          {cta.text}
                        </span>
                        <ArrowRight
                          className={`w-4 h-4 group-hover:translate-x-0.5 transition-transform ml-2 shrink-0 ${cIdx === 0 ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                            }`}
                        />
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
