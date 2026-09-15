import React from 'react';
import { Edit3, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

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
  suggestions = [],
  bulletPointRewrites = [],
  onOpenStudio,
}) => {
  if (!suggestions.length && !bulletPointRewrites.length) return null;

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Kế Hoạch Cải Thiện & Tối Ưu Hóa Nội Dung
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Các hành động cụ thể để tăng tỷ lệ qua vòng lọc ATS và nâng tầm hồ sơ
          </p>
        </div>

        {onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Sửa trong Live CV Studio</span>
          </button>
        )}
      </div>

      {/* 1. General Actionable Recommendations */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Hành động cải thiện trọng tâm
          </h3>
          <div className="space-y-2.5">
            {suggestions.map((item, index) => (
              <div
                key={index}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Google XYZ Formula Rewrites (Before vs After) */}
      {bulletPointRewrites.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  Tối ưu hóa câu mô tả theo công thức Google XYZ
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Nguyên tắc: <span className="font-semibold text-slate-700 dark:text-slate-300">"Accomplished [X], measured by [Y], by doing [Z]"</span> (Định lượng thành tựu kèm công nghệ cụ thể)
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {bulletPointRewrites.map((rewrite, index) => {
              const parsed = parseRewrite(rewrite);

              return (
                <div
                  key={index}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 space-y-3 transition hover:border-blue-300 dark:hover:border-blue-700"
                >
                  {/* Before Section */}
                  {parsed.beforeText && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Câu mô tả trong hồ sơ cần cải thiện:</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 italic pl-5 border-l-2 border-rose-300 dark:border-rose-800">
                        "{parsed.beforeText}"
                      </p>
                    </div>
                  )}

                  {/* After Section */}
                  {parsed.afterText ? (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Đề xuất viết lại theo chuẩn Google XYZ:</span>
                      </div>
                      <div className="pl-5 border-l-2 border-emerald-500">
                        <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200/50 dark:border-emerald-800/40 leading-relaxed">
                          "{parsed.afterText}"
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                      {parsed.raw}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
