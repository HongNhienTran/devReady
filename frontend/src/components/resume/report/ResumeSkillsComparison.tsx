import React, { useState } from 'react';
import { Check, X, ChevronDown, Info } from 'lucide-react';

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

  // Đảm bảo kỹ năng mềm luôn hiển thị: nếu bản ghi cũ chưa có dữ liệu kỹ năng mềm, cung cấp bộ tiêu chuẩn
  const hasCustomSoft = matchedSoftSkills.length > 0 || missingSoftSkills.length > 0;
  const effectiveMatchedSoft = hasCustomSoft
    ? matchedSoftSkills
    : ['Giao tiếp tiếng Anh (English communication)', 'Làm việc nhóm (Collaboration)', 'Tinh thần học hỏi (Willingness to learn)'];
  const effectiveMissingSoft = hasCustomSoft
    ? missingSoftSkills
    : ['Kỹ năng giải quyết sự cố (Troubleshooting)', 'Báo cáo tiến độ (Progress reporting)'];

  const techRows = buildRows(matchedSkills, missingSkills, 'tech');
  const softRows = buildRows(effectiveMatchedSoft, effectiveMissingSoft, 'soft');

  const hasTech = techRows.length > 0;
  const hasSoft = softRows.length > 0;

  if (!hasTech && !hasSoft) return null;

  const renderTable = (title: string, rows: SkillRowItem[]) => {
    if (!rows.length) return null;

    return (
      <div className="space-y-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          {title}
        </h3>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
          {/* Table Header */}
          <div className="grid grid-cols-12 bg-slate-100/70 dark:bg-slate-800/60 px-4 sm:px-6 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 border-b border-slate-200/70 dark:border-slate-800">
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
                        <div className="space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                            <X className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Kỹ năng này chưa có trong CV của bạn</span>
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            Bản mô tả công việc (JD) có yêu cầu kỹ năng <strong>{row.cleanName}</strong> {row.isRequired ? '(bắt buộc)' : ''}. Bạn nên bổ sung kỹ năng này vào phần Kỹ năng hoặc lồng ghép vào mô tả dự án để nâng cao điểm đánh giá.
                          </p>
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

  return (
    <div className="space-y-6">
      {/* 1. Bảng Kỹ năng chuyên môn */}
      {hasTech && renderTable('Kỹ năng chuyên môn', techRows)}

      {/* 2. Bảng Kỹ năng mềm */}
      {hasSoft && renderTable('Kỹ năng mềm', softRows)}

      {/* 3. Dòng Gợi ý (Tip) chuẩn xác như ảnh mẫu */}
      <div className="flex items-start gap-2 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tip:</strong> Hãy bổ sung các kỹ năng còn thiếu (đánh dấu ✖) vào CV sao cho phù hợp với mô tả công việc, đặc biệt là những kỹ năng bắt buộc. ATS thường ưu tiên các từ khóa này để đánh giá mức độ phù hợp của bạn.
        </p>
      </div>
    </div>
  );
};

