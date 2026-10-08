import React, { useState } from 'react';
import { CheckCircle2, XCircle, Sparkles, MapPin, Lightbulb, Copy, Check } from 'lucide-react';

interface ResumeActionPlanProps {
  suggestions?: string[];
  bulletPointRewrites?: string[];
  onOpenStudio?: () => void;
}

interface ParsedRewrite {
  raw: string;
  location: string | null;
  beforeText: string | null;
  feedback: string | null;
  afterText: string | null;
}

export const ResumeActionPlan: React.FC<ResumeActionPlanProps> = ({
  bulletPointRewrites,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const safeRewrites = Array.isArray(bulletPointRewrites)
    ? bulletPointRewrites
    : typeof bulletPointRewrites === 'string'
      ? [bulletPointRewrites]
      : [];

  if (!safeRewrites.length) return null;

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  // Chuẩn hóa và bản địa hóa nhận xét/ghi chú sang tiếng Việt nếu AI trả về tiếng Anh
  const normalizeFeedbackToVietnamese = (fb: string | null): string | null => {
    if (!fb) return null;
    const trimmed = fb.trim();
    const lower = trimmed.toLowerCase();

    if (lower.includes('good metric') && (lower.includes('not specify') || lower.includes('process') || lower.includes('tool'))) {
      return 'Số liệu đo lường tốt nhưng chưa nêu rõ quy trình hoặc công cụ/công nghệ đã sử dụng.';
    }
    if (lower.includes('passive') && (lower.includes('phrasing') || lower.includes('responsible') || lower.includes('word') || lower.includes('verb'))) {
      return 'Cách dùng từ còn thụ động, cần dùng động từ hành động mạnh và bổ sung số liệu đo lường định lượng.';
    }
    if (lower.includes('lack') && lower.includes('metric')) {
      return 'Thiếu số liệu định lượng đo lường kết quả (Y) và chưa làm rõ công nghệ áp dụng (Z).';
    }
    if (lower.includes('lack') && (lower.includes('tool') || lower.includes('technolog'))) {
      return 'Chưa nêu rõ công cụ hoặc công nghệ cụ thể được áp dụng để đạt kết quả.';
    }
    if (lower.startsWith('good metric') || lower === 'good metric but does not specify the process or tools used.' || lower === 'good metric but does not specify the process or tools used') {
      return 'Số liệu đo lường tốt nhưng chưa nêu rõ quy trình hoặc công cụ/công nghệ đã sử dụng.';
    }

    return trimmed;
  };

  // Phân tích câu viết lại: Vị trí (Location), Câu cũ (Before), Nhận xét/Ghi chú ngắn (Feedback), Đề xuất (After)
  const parseRewrite = (text: string): ParsedRewrite => {
    if (!text) {
      return { raw: '', location: null, beforeText: null, feedback: null, afterText: null };
    }

    let clean = text.replace(/^•\s*/, '').replace(/\[Google XYZ Chuẩn \d+[^\]]*\]:\s*/i, '').trim();

    // 0. Hỗ trợ trường hợp nếu dữ liệu là chuỗi JSON
    try {
      if (clean.startsWith('{') && clean.endsWith('}')) {
        const obj = JSON.parse(clean);
        return {
          raw: clean,
          location: obj.location || obj.section || 'Mục Dự án / Kinh nghiệm trong CV',
          beforeText: obj.before || obj.beforeText || null,
          feedback: normalizeFeedbackToVietnamese(obj.feedback || obj.critique || 'Cần bổ sung số liệu đo lường định lượng và làm rõ công nghệ áp dụng.'),
          afterText: obj.after || obj.afterText || null,
        };
      }
    } catch {
      // Tiếp tục phân tích dạng văn bản
    }

    let location: string | null = null;
    let beforeText: string | null = null;
    let feedback: string | null = null;
    let afterText: string | null = null;

    // 1. Trích xuất Location / Vị trí
    const locMatch = clean.match(/(?:Location|Vị trí|Mục|Section):\s*([^|\n]+?)(?=\s*(?:\||\n|->|Before:|Trước:|$))/i);
    if (locMatch) {
      location = locMatch[1].trim();
      clean = clean.replace(locMatch[0], '').replace(/^\s*[|•\->]\s*/, '').trim();
    }

    // 2. Trích xuất Feedback / Nhận xét
    const fbMatch = clean.match(/(?:Feedback|Nhận xét|Ghi chú|Lý do|Điểm yếu|Critique):\s*['"“]?(.*?)['"”]?\s*(?=\s*(?:\||\n|->|After|Sau:|XYZ:|Detail:|$))/i);
    if (fbMatch) {
      feedback = normalizeFeedbackToVietnamese(fbMatch[1].trim());
    }

    // 3. Trích xuất Before
    const beforeMatch = clean.match(/(?:Before|Trước(?:\s*khi\s*sửa)?|Thay vì viết|Instead of):\s*['"“]?(.*?)['"”]?\s*(?=\s*(?:\||\n|->|→|Feedback:|Nhận xét:|After|Sau:|hãy viết|write:|$))/i);
    if (beforeMatch) {
      beforeText = beforeMatch[1].trim();
    }

    // 4. Trích xuất After
    const afterMatch = clean.match(/(?:After(?:\s*\(Google XYZ\))?|Sau(?:\s*khi\s*sửa)?|Viết lại|hãy viết|write):\s*['"“]?(.*?)['"”]?\s*(?=\s*(?:\||\n|->|→|XYZ:|Detail:|Breakdown:|$))/i);
    if (afterMatch) {
      afterText = afterMatch[1].trim();
    }

    // 5. Fallback cho các mẫu cũ dạng Before: "..." -> After (Google XYZ): "..."
    if (!beforeText || !afterText) {
      const pattern1 = /Before:\s*["'“](.*?)["'”]\s*(?:->|→)\s*After\s*(?:\(Google XYZ\))?:\s*["'“](.*?)["'”]?$/i;
      const m1 = clean.match(pattern1);
      if (m1) {
        beforeText = m1[1].trim();
        afterText = m1[2].trim();
      }
    }
    if (!beforeText || !afterText) {
      const pattern2 = /Trước(?:\s*khi\s*sửa)?:\s*["'“](.*?)["'”]\s*(?:->|→)\s*(?:Viết lại|Sau)(?:[^\:]*):\s*["'“](.*?)["'”]?$/i;
      const m2 = clean.match(pattern2);
      if (m2) {
        beforeText = m2[1].trim();
        afterText = m2[2].trim();
      }
    }
    if (!beforeText || !afterText) {
      const pattern3 = /Thay vì viết:\s*['"“](.*?)['"”],?\s*hãy viết:\s*['"“](.*?)['"”]?$/i;
      const m3 = clean.match(pattern3);
      if (m3) {
        beforeText = m3[1].trim();
        afterText = m3[2].trim();
      }
    }
    if (!beforeText || !afterText) {
      const pattern4 = /Instead of:\s*['"“](.*?)['"”],?\s*write:\s*['"“](.*?)['"”]?$/i;
      const m4 = clean.match(pattern4);
      if (m4) {
        beforeText = m4[1].trim();
        afterText = m4[2].trim();
      }
    }

    // 6. Fallback cuối cùng nếu có dấu -> hoặc →
    if (!beforeText && !afterText && (clean.includes('->') || clean.includes('→'))) {
      const parts = clean.split(/->|→/);
      if (parts.length >= 2) {
        beforeText = parts[0].replace(/^Before:\s*/i, '').replace(/^['"“]+|['"”]+$/g, '').trim();
        afterText = parts[1].replace(/^After(?:\s*\(Google XYZ\))?:\s*/i, '').replace(/^['"“]+|['"”]+$/g, '').trim();
      }
    }

    // Ghi chú ngắn gọn mặc định nếu chưa có
    if (beforeText && !feedback) {
      feedback = "Thiếu chỉ số đo lường hiệu quả định lượng (Y) và chưa làm rõ công nghệ áp dụng (Z).";
    } else if (feedback) {
      feedback = normalizeFeedbackToVietnamese(feedback);
    }

    // Vị trí mặc định nếu chưa có
    if (!location) {
      location = "Mục Dự án / Kinh nghiệm thực tế trong CV";
    }

    return {
      raw: clean,
      location,
      beforeText,
      feedback,
      afterText,
    };
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Tối Ưu Hóa Mô Tả Theo Công Thức Google XYZ
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Nguyên tắc: <span className="font-semibold text-slate-800 dark:text-slate-200">"Accomplished [X], measured by [Y], by doing [Z]"</span> (Định lượng thành tựu kèm công nghệ cụ thể)
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {safeRewrites.map((rewrite, index) => {
          const parsed = parseRewrite(rewrite);

          return (
            <div
              key={index}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3.5 transition hover:border-blue-300 dark:hover:border-blue-700"
            >
              {/* Header: Vị trí trong CV + Nút Copy */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>Vị trí trong CV: {parsed.location}</span>
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    #{index + 1}
                  </span>
                </div>

                {parsed.afterText && (
                  <button
                    onClick={() => handleCopy(parsed.afterText!, index)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 shadow-2xs transition-colors cursor-pointer"
                    title="Sao chép câu viết lại"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép gợi ý</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* 1. Câu mô tả gốc trong hồ sơ (kèm dòng note nhận xét ngắn gọn) */}
              {parsed.beforeText && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-400">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Câu mô tả gốc trong hồ sơ cần cải thiện:</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border-l-4 border-rose-400 space-y-2">
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 italic leading-relaxed">
                      "{parsed.beforeText}"
                    </p>
                    {parsed.feedback && (
                      <div className="pt-2 border-t border-rose-200/60 dark:border-rose-900/40 flex items-start gap-1.5 text-xs text-rose-700 dark:text-rose-300">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span><strong className="font-semibold text-rose-800 dark:text-rose-200">Ghi chú:</strong> {parsed.feedback}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. Đề xuất viết lại theo chuẩn Google XYZ */}
              {parsed.afterText ? (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Đề xuất viết lại theo chuẩn Google XYZ:</span>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border-l-4 border-emerald-500 shadow-2xs">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-emerald-100 leading-relaxed">
                      "{parsed.afterText}"
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                  {parsed.raw}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
