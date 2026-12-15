import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, ChevronDown, Info, BookOpen, HelpCircle } from 'lucide-react';

interface ResumeSkillsComparisonProps {
  hasJd?: boolean;
  matchedSkills?: string[];
  missingSkills?: string[];
  matchedSoftSkills?: string[];
  missingSoftSkills?: string[];
  jobDescription?: string;
}

interface SkillRowItem {
  id: string;
  cleanName: string;
  isRequired: boolean;
  isMatched: boolean;
}

export const ResumeSkillsComparison: React.FC<ResumeSkillsComparisonProps> = ({
  hasJd = true,
  matchedSkills = [],
  missingSkills = [],
  matchedSoftSkills = [],
  missingSoftSkills = [],
}) => {
  const navigate = useNavigate();
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Nếu không có đánh giá điểm kỹ năng (không có JD), không hiển thị
  if (!hasJd) return null;

  const toggleRow = (id: string) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  // Hàm chuyển đổi danh sách kỹ năng thành dạng bảng so khớp
  const buildRows = (
    matched: string[],
    missing: string[],
    category: 'tech' | 'soft'
  ): SkillRowItem[] => {
    const missingRows: SkillRowItem[] = missing.map((raw, idx) => {
      const rawTrimmed = raw.trim();
      const hasExplicitReq = /\((bắt buộc|bat buoc|required)\)/i.test(rawTrimmed);
      const clean = rawTrimmed.replace(/\((bắt buộc|bat buoc|required)\)/gi, '').trim();
      const isRequired = hasExplicitReq || (category === 'tech' ? idx < Math.ceil(missing.length * 0.6) : idx < 1);

      return {
        id: `${category}-missing-${idx}-${clean}`,
        cleanName: clean,
        isRequired,
        isMatched: false,
      };
    });

    const matchedRows: SkillRowItem[] = matched.map((raw, idx) => {
      const rawTrimmed = raw.trim();
      const hasExplicitReq = /\((bắt buộc|bat buoc|required)\)/i.test(rawTrimmed);
      const clean = rawTrimmed.replace(/\((bắt buộc|bat buoc|required)\)/gi, '').trim();
      const isRequired = hasExplicitReq || (category === 'tech' ? idx < Math.ceil(matched.length * 0.7) : idx === 0);

      return {
        id: `${category}-matched-${idx}-${clean}`,
        cleanName: clean,
        isRequired,
        isMatched: true,
      };
    });

    // Sắp xếp: Kỹ năng còn thiếu bắt buộc -> Kỹ năng đạt bắt buộc -> Kỹ năng còn thiếu -> Kỹ năng đạt
    return [
      ...missingRows.filter((r) => r.isRequired),
      ...matchedRows.filter((r) => r.isRequired),
      ...missingRows.filter((r) => !r.isRequired),
      ...matchedRows.filter((r) => !r.isRequired),
    ];
  };

  const hasCustomSoft = matchedSoftSkills.length > 0 || missingSoftSkills.length > 0;
  const effectiveMatchedSoft = hasCustomSoft ? matchedSoftSkills : [];
  const effectiveMissingSoft = hasCustomSoft ? missingSoftSkills : [];

  const techRows = buildRows(matchedSkills, missingSkills, 'tech');
  const softRows = buildRows(effectiveMatchedSoft, effectiveMissingSoft, 'soft');

  const hasTech = techRows.length > 0;
  const hasSoft = softRows.length > 0;

  if (!hasTech && !hasSoft) return null;

  const renderTable = (title: string, rows: SkillRowItem[]) => {
    if (!rows.length) return null;

    const matchedCount = rows.filter((r) => r.isMatched).length;
    const missingCount = rows.length - matchedCount;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            {title}
          </h3>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              {matchedCount} đã có
            </span>
            {missingCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5">
                <X className="w-3.5 h-3.5 stroke-[2.5]" />
                {missingCount} cần bổ sung
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
          {/* Table Header */}
          <div className="grid grid-cols-12 items-center bg-slate-100 dark:bg-slate-800/90 px-4 sm:px-6 py-3.5 text-sm sm:text-base font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100 border-b-2 border-slate-200 dark:border-slate-700">
            <div className="col-span-8 sm:col-span-9">Kỹ năng</div>
            <div className="col-span-3 sm:col-span-2 text-center">CV của bạn</div>
            <div className="col-span-1 text-right"></div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.map((row) => {
              const isExpanded = expandedRowId === row.id;

              return (
                <div key={row.id}>
                  {/* Row Summary */}
                  <div
                    onClick={() => toggleRow(row.id)}
                    className={`grid grid-cols-12 items-center px-4 sm:px-6 py-3.5 transition-colors cursor-pointer select-none ${
                      row.isMatched
                        ? 'bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                        : 'bg-[#FFF9E6] dark:bg-amber-950/25 hover:bg-[#FFF4D4] dark:hover:bg-amber-950/35'
                    }`}
                  >
                    {/* Column 1: Kỹ năng */}
                    <div className="col-span-8 sm:col-span-9 flex items-center gap-2.5 pr-2">
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {row.cleanName}
                        </span>
                        {row.isRequired && (
                          <span className="text-xs text-slate-400 dark:text-slate-400 font-normal ml-1.5">
                            (bắt buộc)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Column 2: CV của bạn (Đánh dấu tích hoặc x) */}
                    <div className="col-span-3 sm:col-span-2 flex items-center justify-center">
                      {row.isMatched ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-rose-500 font-semibold text-sm">
                          <X className="w-5 h-5 stroke-[2.5]" />
                        </div>
                      )}
                    </div>

                    {/* Column 3: Chevron Toggle */}
                    <div className="col-span-1 flex justify-end">
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-slate-700 dark:text-slate-200' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expanded Accordion Detail */}
                  {isExpanded && (
                    <div
                      className={`px-5 sm:px-6 py-3.5 border-t text-xs sm:text-sm animate-fadeIn ${
                        row.isMatched
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200'
                          : 'bg-[#FFF5D9] dark:bg-amber-950/30 border-amber-200/60 dark:border-amber-900/40 text-amber-950 dark:text-amber-200'
                      }`}
                    >
                      {row.isMatched ? (
                        <div className="space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Kỹ năng này có xuất hiện trong CV của bạn</span>
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            Kỹ năng <strong>{row.cleanName}</strong> đã được hệ thống trích xuất từ CV của bạn và khớp với tiêu chí tuyển dụng.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="font-bold flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                            <X className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Kỹ năng này chưa có trong CV của bạn</span>
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            Bản mô tả công việc (JD) có yêu cầu kỹ năng <strong>{row.cleanName}</strong> {row.isRequired ? '(bắt buộc)' : ''}. Bạn nên bổ sung kỹ năng này vào phần Kỹ năng hoặc lồng ghép vào mô tả dự án để nâng cao điểm đánh giá.
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => navigate(`/flashcards?search=${encodeURIComponent(row.cleanName)}`)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              Ôn ngay Flashcard
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate(`/quizzes?search=${encodeURIComponent(row.cleanName)}`)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                              Làm Quiz kiểm tra
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const totalSkills = techRows.length + softRows.length;
  const totalMatched =
    techRows.filter((r) => r.isMatched).length +
    softRows.filter((r) => r.isMatched).length;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 p-5 sm:p-6 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Đối chiếu kỹ năng
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            So sánh từ khóa kỹ năng trong CV của bạn với yêu cầu từ vị trí ứng tuyển.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
          <span>Khớp yêu cầu:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-black tabular-nums">
            {totalMatched}/{totalSkills}
          </span>
        </div>
      </div>

      {/* 1. Bảng Kỹ năng chuyên môn */}
      {hasTech && renderTable('Kỹ năng chuyên môn', techRows)}

      {/* 2. Bảng Kỹ năng mềm */}
      {hasSoft && renderTable('Kỹ năng mềm', softRows)}

      {/* 3. Dòng Gợi ý (Tip) */}
      <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tip:</strong> Hãy bổ sung các kỹ năng còn thiếu (đánh dấu ✖) vào CV sao cho phù hợp với mô tả công việc, đặc biệt là những kỹ năng bắt buộc. ATS thường ưu tiên các từ khóa này để đánh giá mức độ phù hợp của bạn.
        </p>
      </div>
    </section>
  );
};

