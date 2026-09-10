import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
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
      dimensionName: 'Kiến thức Chuyên môn Kỹ thuật (Technical Core)',
      weightPct: 35,
      description: 'Đánh giá độ sâu hiểu biết về ngôn ngữ, framework, database và các nguyên lý kiến trúc nền tảng.',
      excellentCriteria: 'Hiểu rõ nguyên lý hoạt động nội tại (under-the-hood), memory model, concurrency issues, so sánh được trade-offs giữa các giải pháp.',
      goodCriteria: 'Nắm vững cú pháp, sử dụng thành thạo framework, trả lời đúng các câu hỏi lý thuyết cơ bản và áp dụng được vào thực tế.',
      poorCriteria: 'Học vẹt định nghĩa, không giải thích được lý do chọn giải pháp, lúng túng khi hỏi sâu vào cơ chế hoạt động.',
      followUpPrompts: [
        'Tại sao bạn lại chọn giải pháp X thay vì Y trong trường hợp tải cao?',
        'Dưới tầng hệ điều hành hoặc JVM, cơ chế này hoạt động như thế nào?',
        'Có nguy cơ memory leak hay race condition nào có thể xảy ra ở đoạn code trên không?',
      ],
    },
    {
      id: '2',
      dimensionName: 'Phương pháp STAR trong Phỏng vấn Tình huống (Behavioral STAR)',
      weightPct: 20,
      description: 'Đánh giá cấu trúc câu trả lời: Situation (Bối cảnh) -> Task (Nhiệm vụ) -> Action (Hành động cụ thể của bạn) -> Result (Kết quả đo lường được).',
      excellentCriteria: 'Nêu rõ bối cảnh thách thức, chỉ rõ vai trò cá nhân ("tôi làm" thay vì "chúng tôi làm"), đưa ra số liệu định lượng về kết quả (tăng 40% performance, giảm 50% bug).',
      goodCriteria: 'Có đầy đủ 4 bước STAR nhưng kết quả còn định tính, chưa có nhiều số liệu cụ thể.',
      poorCriteria: 'Kể chuyện lan man, không phân biệt được hành động của bản thân với cả team, không có bài học đúc kết.',
      followUpPrompts: [
        'Trong tình huống đó, cụ thể bạn là người trực tiếp làm phần việc nào?',
        'Có số liệu đo lường cụ thể nào cho thấy hiệu quả cải thiện sau khi bạn áp dụng giải pháp không?',
        'Nếu làm lại dự án đó từ đầu, bạn sẽ thay đổi quyết định kỹ thuật nào?',
      ],
    },
    {
      id: '3',
      dimensionName: 'Tư duy Giải quyết Vấn đề & Thiết kế Hệ thống (Problem Solving)',
      weightPct: 25,
      description: 'Khả năng phân rã bài toán lớn thành các phần nhỏ, tính toán tài nguyên (capacity estimation) và xử lý edge cases.',
      excellentCriteria: 'Đặt câu hỏi làm rõ yêu cầu (functional/non-functional) trước khi giải, nhận diện được bottleneck (single point of failure, read/write heavy), chủ động đề xuất cache/queue/sharding.',
      goodCriteria: 'Đưa ra được kiến trúc hoạt động cơ bản nhưng chưa tối ưu các kịch bản chịu tải lớn hoặc lỗi mạng.',
      poorCriteria: 'Vội vàng thiết kế khi chưa hiểu rõ đề bài, sử dụng công nghệ phức tạp không đúng mục đích.',
      followUpPrompts: [
        'Nếu lượng người dùng tăng gấp 100 lần trong 1 giờ, hệ thống của bạn sẽ sập ở node nào đầu tiên?',
        'Làm thế nào để đảm bảo tính nhất quán dữ liệu (data consistency) khi database phân tán bị đứt mạng giữa chừng?',
      ],
    },
    {
      id: '4',
      dimensionName: 'Kỹ năng Trình bày & Phản xạ Giao tiếp (Communication)',
      weightPct: 20,
      description: 'Cách diễn đạt ý tưởng kỹ thuật gãy gọn, bình tĩnh lắng nghe câu hỏi và hợp tác tích cực với người phỏng vấn.',
      excellentCriteria: 'Diễn giải cấu trúc rõ ràng, dùng thuật ngữ chuẩn xác, tự tin thừa nhận nếu chưa biết và suy luận logic hướng tìm hiểu.',
      goodCriteria: 'Giao tiếp dễ hiểu, có thái độ cầu thị, phản xạ nhanh.',
      poorCriteria: 'Ngắt lời, bảo thủ, dùng từ ngữ mập mờ hoặc né tránh câu hỏi.',
      followUpPrompts: [
        'Bạn có thể giải thích khái niệm này một cách đơn giản cho một bạn Intern mới vào dự án hiểu được không?',
      ],
    },
  ];

  return (
    <div className="space-y-4">
      {/* Overview Card */}
      <Card className="p-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Tiêu Chuẩn Đánh Giá Điểm AI (Scoring Rubrics & Prompt Probes)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hệ thống RAG tự động cung cấp các thang điểm và câu hỏi đào sâu này cho AI Interviewer dựa theo câu trả lời của ứng viên.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
            Tổng trọng số: 100%
          </span>
        </div>
      </Card>

      {/* Accordion Rubric Cards */}
      <div className="space-y-3">
        {rubrics.map((r) => {
          const isExpanded = expandedId === r.id;
          return (
            <Card
              key={r.id}
              className="p-4 bg-white border-slate-200 hover:border-blue-300 transition shadow-2xs space-y-3"
            >
              {/* Header */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : r.id)}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 font-bold text-xs">
                    {r.weightPct}%
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{r.dimensionName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-400">
                    {isExpanded ? 'Thu gọn' : 'Xem tiêu chuẩn'}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Expanded Rubric Details */}
              {isExpanded && (
                <div className="pt-3 border-t border-slate-100 space-y-3 text-xs animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {/* Excellent */}
                    <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                      <span className="font-bold text-emerald-800 flex items-center gap-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Xuất sắc (85 - 100 điểm)
                      </span>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">{r.excellentCriteria}</p>
                    </div>

                    {/* Good */}
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
                      <span className="font-bold text-blue-800 flex items-center gap-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Khá tốt (70 - 84 điểm)
                      </span>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">{r.goodCriteria}</p>
                    </div>

                    {/* Poor */}
                    <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200">
                      <span className="font-bold text-rose-800 flex items-center gap-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-rose-600" /> Chưa đạt (&lt; 60 điểm)
                      </span>
                      <p className="text-slate-700 leading-relaxed text-[11.5px]">{r.poorCriteria}</p>
                    </div>
                  </div>

                  {/* Follow-up Prompts for AI */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5 text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Câu hỏi đào sâu (Follow-up Probes) AI nạp từ RAG:
                    </span>
                    <ul className="space-y-1 pl-4 list-disc text-slate-600 text-[11.5px]">
                      {r.followUpPrompts.map((prompt, pIdx) => (
                        <li key={pIdx} className="leading-relaxed italic">"{prompt}"</li>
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
