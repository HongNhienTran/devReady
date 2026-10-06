import React from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface ResumeActionPlanProps {
  suggestions?: string[];
  bulletPointRewrites?: string[];
  onOpenStudio?: () => void;
}

interface ParsedRewrite {
  raw: string;
  beforeText: string | null;
  afterText: string | null;
}

export const ResumeActionPlan: React.FC<ResumeActionPlanProps> = ({
  bulletPointRewrites,
}) => {
  const safeRewrites = Array.isArray(bulletPointRewrites)
    ? bulletPointRewrites
    : typeof bulletPointRewrites === 'string'
      ? [bulletPointRewrites]
      : [];

  if (!safeRewrites.length) return null;

  // Phân tích câu viết lại thành Cặp (Before -> After) loại bỏ nhãn Chuẩn 1/Chuẩn 2
  const parseRewrite = (text: string): ParsedRewrite => {
    if (!text) return { raw: '', beforeText: null, afterText: null };

    // Loại bỏ tiền tố giả định dạng [Google XYZ Chuẩn 1 - ...] hoặc bullet •
    let clean = text.replace(/^•\s*/, '').replace(/\[Google XYZ Chuẩn \d+[^\]]*\]:\s*/i, '').trim();

    // 1. Mẫu: Before: "..." -> After (Google XYZ): "..."
    const pattern1 = /Before:\s*["'“](.*?)["'”]\s*(?:->|→)\s*After\s*(?:\(Google XYZ\))?:\s*["'“](.*?)["'”]?$/i;
    const match1 = clean.match(pattern1);
    if (match1) {
      return { raw: clean, beforeText: match1[1].trim(), afterText: match1[2].trim() };
    }

    // 2. Mẫu: Trước khi sửa: "..." -> Viết lại theo chuẩn Google XYZ: "..."
    const pattern2 = /Trước(?:\s*khi\s*sửa)?:\s*["'“](.*?)["'”]\s*(?:->|→)\s*(?:Viết lại|Sau)(?:[^\:]*):\s*["'“](.*?)["'”]?$/i;
    const match2 = clean.match(pattern2);
    if (match2) {
      return { raw: clean, beforeText: match2[1].trim(), afterText: match2[2].trim() };
    }

    // 3. Mẫu: Thay vì viết: '...' hãy viết: '...'
    const pattern3 = /Thay vì viết:\s*['"“](.*?)['"”],?\s*hãy viết:\s*['"“](.*?)['"”]?$/i;
    const match3 = clean.match(pattern3);
    if (match3) {
      return { raw: clean, beforeText: match3[1].trim(), afterText: match3[2].trim() };
    }

    // 4. Mẫu: Instead of: '...' write: '...'
    const pattern4 = /Instead of:\s*['"“](.*?)['"”],?\s*write:\s*['"“](.*?)['"”]?$/i;
    const match4 = clean.match(pattern4);
    if (match4) {
      return { raw: clean, beforeText: match4[1].trim(), afterText: match4[2].trim() };
    }

    return { raw: clean, beforeText: null, afterText: null };
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Bạn có thể tối ưu hóa mô tả theo công thức Google XYZ
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Nguyên tắc: <span className="font-semibold text-slate-800 dark:text-slate-200">"Accomplished [X], measured by [Y], by doing [Z]"</span> (Định lượng thành tựu kèm công nghệ cụ thể)
        </p>
      </div>

      <div className="space-y-4">
        {safeRewrites.map((rewrite, index) => {
          const parsed = parseRewrite(rewrite);

          return (
            <div
              key={index}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-4 transition hover:border-blue-300 dark:hover:border-blue-700"
            >
              {/* Before Section */}
              {parsed.beforeText && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-400">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Câu mô tả trong hồ sơ cần cải thiện:</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border-l-4 border-rose-400">
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 italic leading-relaxed">
                      "{parsed.beforeText}"
                    </p>
                  </div>
                </div>
              )}

              {/* After Section */}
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
