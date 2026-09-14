import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle, HelpCircle, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export interface EvaluationRubric {
  id: string;
  dimensionName: string;
  weightPct: number;
  description: string;
  excellentCriteria: string;
  goodCriteria: string;
  poorCriteria: string;
  followUpPrompts: string[];
}

export const InterviewRubricsTab: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>('1');

  const rubrics: EvaluationRubric[] = [
    {
      id: '1',
      dimensionName: 'Năng Lực Kỹ Thuật Cốt Lõi (Technical Core)',
      weightPct: 35,
      description: 'Đánh giá độ sâu hiểu biết về ngôn ngữ lập trình, kiến trúc hệ thống, cơ sở dữ liệu và tư duy tối ưu hiệu năng.',
      excellentCriteria: 'Hiểu rõ nguyên lý hoạt động nội tại (under-the-hood), memory model, xử lý bất đồng bộ/concurrency, phân tích thấu đáo trade-offs giữa các giải pháp.',
      goodCriteria: 'Nắm vững cú pháp, sử dụng thành thạo framework, trả lời chính xác các câu hỏi lý thuyết và có khả năng giải quyết các bài toán thực tế.',
      poorCriteria: 'Học vẹt định nghĩa, không giải thích được lý do lựa chọn công nghệ, lúng túng khi được hỏi sâu vào bản chất kỹ thuật.',
      followUpPrompts: [
        'Tại sao bạn lại chọn giải pháp kiến trúc này thay vì phương án thay thế trong trường hợp tải cao?',
        'Dưới tầng hệ điều hành hoặc máy ảo JVM, cơ chế này vận hành ra sao?',
        'Có nguy cơ rò rỉ bộ nhớ (memory leak) hoặc nghẽn cổ chai (bottleneck) nào có thể phát sinh không?',
      ],
    },
    {
      id: '2',
      dimensionName: 'Phản Xạ Xử Lý Tình Huống (Mô hình STAR)',
      weightPct: 20,
      description: 'Đánh giá cấu trúc câu trả lời theo chuẩn Situation (Bối cảnh) -> Task (Nhiệm vụ) -> Action (Hành động trực tiếp) -> Result (Kết quả đo lường được).',
      excellentCriteria: 'Mô tả bối cảnh thử thách ngắn gọn, nêu bật vai trò cá nhân ("tôi phụ trách", "tôi triển khai"), minh chứng kết quả bằng số liệu định lượng (cải thiện 40% performance, giảm 50% lỗi).',
      goodCriteria: 'Trình bày đủ các bước STAR nhưng kết quả còn mang tính định tính, số liệu đo lường chưa thực sự chi tiết.',
      poorCriteria: 'Diễn giải lan man, không phân biệt rõ trách nhiệm cá nhân với nhóm, thiếu bài học kinh nghiệm rút ra.',
      followUpPrompts: [
        'Trong tình huống đó, cụ thể bạn là người trực tiếp đảm nhiệm khâu nào?',
        'Có số liệu đo lường cụ thể nào phản ánh hiệu quả cải thiện sau khi áp dụng giải pháp của bạn?',
        'Nếu có cơ hội làm lại dự án đó, bạn sẽ thay đổi quyết định kỹ thuật nào?',
      ],
    },
    {
      id: '3',
      dimensionName: 'Tư Duy Thiết Kế & Giải Quyết Vấn Đề (Problem Solving)',
      weightPct: 25,
      description: 'Khả năng phân rã bài toán phức tạp, ước lượng tài nguyên hệ thống (capacity planning) và bao quát các trường hợp biên (edge cases).',
      excellentCriteria: 'Chủ động đặt câu hỏi làm rõ yêu cầu chức năng và phi chức năng, nhận diện điểm nghẽn (single point of failure), chủ động đề xuất giải pháp caching/message queue/sharding.',
      goodCriteria: 'Đưa ra được luồng xử lý và kiến trúc cơ bản nhưng chưa tối ưu cho các kịch bản chịu tải đột biến hoặc lỗi kết nối mạng.',
      poorCriteria: 'Vội vàng đi vào chi tiết khi chưa nắm rõ đầu bài, lựa chọn công nghệ phức tạp không phù hợp với quy mô bài toán.',
      followUpPrompts: [
        'Nếu lưu lượng truy cập tăng gấp 50 lần trong thời gian ngắn, thành phần nào trong hệ thống sẽ gặp nguy cơ đầu tiên?',
        'Làm thế nào để đảm bảo tính nhất quán dữ liệu (data consistency) khi một dịch vụ phụ trợ gặp sự cố mạng?',
      ],
    },
    {
      id: '4',
      dimensionName: 'Kỹ Năng Giao Tiếp & Thái Độ Chuyên Nghiệp',
      weightPct: 20,
      description: 'Khả năng trình bày ý tưởng kỹ thuật mạch lạc, lắng nghe phản hồi và thể hiện tinh thần hợp tác tích cực.',
      excellentCriteria: 'Diễn đạt gãy gọn, thuật ngữ chuẩn xác, tự tin thừa nhận giới hạn nếu chưa rõ và thể hiện tư duy logic định hướng học hỏi.',
      goodCriteria: 'Giao tiếp rõ ràng, thái độ cầu thị, phản xạ câu hỏi tốt.',
      poorCriteria: 'Ngắt lời người hỏi, bảo thủ với quan điểm cá nhân, dùng từ ngữ mơ hồ hoặc né tránh câu hỏi trọng tâm.',
      followUpPrompts: [
        'Bạn có thể giải thích lại giải pháp kỹ thuật này theo cách đơn giản nhất cho người không chuyên hiểu được không?',
      ],
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Khung Năng Lực & Thang Điểm Đánh Giá Phỏng Vấn
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bộ tiêu chí tiêu chuẩn hóa được sử dụng để chấm điểm, nhận xét và đề xuất câu hỏi đào sâu trong các phiên phỏng vấn.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 self-start sm:self-auto">
            <Award className="w-3.5 h-3.5 text-purple-600" />
            Tổng trọng số: 100%
          </span>
        </div>
      </Card>

      {/* Accordion Rubrics */}
      <div className="space-y-3">
        {rubrics.map((r) => {
          const isExpanded = expandedId === r.id;
          return (
            <Card
              key={r.id}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition shadow-2xs"
            >
              {/* Header Toggle */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : r.id)}
                className="flex items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-100">
                    #{r.id}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{r.dimensionName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700">
                    Trọng số: {r.weightPct}%
                  </span>
                  <div className="p-1 rounded-md text-slate-400 hover:text-slate-600">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-fadeIn">
                  {/* Criteria 3-columns */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Excellent */}
                    <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs">
                      <div className="flex items-center gap-1.5 mb-2 font-bold text-emerald-800">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Xuất Sắc (9.0 - 10.0)
                      </div>
                      <p className="text-slate-700 leading-relaxed">{r.excellentCriteria}</p>
                    </div>

                    {/* Good */}
                    <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200 text-xs">
                      <div className="flex items-center gap-1.5 mb-2 font-bold text-blue-800">
                        <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                        Đạt Chuẩn (7.0 - 8.9)
                      </div>
                      <p className="text-slate-700 leading-relaxed">{r.goodCriteria}</p>
                    </div>

                    {/* Poor */}
                    <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200 text-xs">
                      <div className="flex items-center gap-1.5 mb-2 font-bold text-amber-800">
                        <CheckCircle className="w-3.5 h-3.5 text-amber-600" />
                        Cần Cải Thiện (&lt; 7.0)
                      </div>
                      <p className="text-slate-700 leading-relaxed">{r.poorCriteria}</p>
                    </div>
                  </div>

                  {/* Follow-up Prompts */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="block font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                      Câu hỏi phỏng vấn đào sâu đề xuất:
                    </span>
                    <ul className="space-y-1.5 list-disc list-inside text-slate-600">
                      {r.followUpPrompts.map((prompt, idx) => (
                        <li key={idx} className="leading-relaxed">
                          "{prompt}"
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
