import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Info, Loader2, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import { adminLearningService } from '@/services/adminLearningService';
import { QUIZ_IMPORT_HEADERS, downloadQuizImportTemplate } from '@/utils/quizTemplateUtils';
import { formatPositionToVietnamese } from '@/utils/positionUtils';
import { formatLevelToVietnamese } from '@/utils/levelUtils';

interface ImportError {
  row: number;
  column: string;
  message: string;
}

interface QuizPreview {
  title: string;
  topic: string;
  level: string;
  position: string;
  firstRow: number;
  questionCount: number;
  optionCount: number;
}

export interface QuizImportResult {
  quizzesCreated: number;
  questionsCreated: number;
  optionsCreated: number;
}

interface QuizBulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported: (result: QuizImportResult) => void | Promise<void>;
}

const cell = (row: unknown[], idx: number) => (idx < 0 ? '' : String(row[idx] ?? '').trim());

/**
 * Đọc file ở client chỉ để xem trước số bộ, số câu và số đáp án.
 * Toàn bộ validation nghiệp vụ nằm ở backend, chạy khi bấm Nhập.
 */
const buildPreview = (matrix: unknown[][]): { quizzes: QuizPreview[]; errors: ImportError[] } => {
  const header = (matrix[0] ?? []).map((h) => String(h ?? '').trim());
  const missing = QUIZ_IMPORT_HEADERS.filter((h) => !header.includes(h));
  if (missing.length > 0) {
    return {
      quizzes: [],
      errors: missing.map((h) => ({ row: 1, column: h, message: `Thiếu cột '${h}'. Hãy dùng file mẫu.` })),
    };
  }

  const col = (name: string) => header.indexOf(name);
  const iTitle = col('Tên bộ câu hỏi');
  const iTopic = col('Chủ đề');
  const iLevel = col('Cấp độ');
  const iPos = col('Vị trí mục tiêu');
  const iQContent = col('Nội dung câu hỏi');
  const iQOrder = col('Thứ tự câu hỏi');
  const iOContent = col('Nội dung đáp án');

  const groups = new Map<string, QuizPreview & { questionKeys: Set<string> }>();
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r] ?? [];
    if (row.every((v) => String(v ?? '').trim() === '')) continue;
    const title = cell(row, iTitle);
    if (!title) continue;
    const key = title.toLowerCase();
    let group = groups.get(key);
    if (!group) {
      group = {
        title,
        topic: cell(row, iTopic),
        level: cell(row, iLevel),
        position: cell(row, iPos),
        firstRow: r + 1,
        questionCount: 0,
        optionCount: 0,
        questionKeys: new Set(),
      };
      groups.set(key, group);
    }
    const qContent = cell(row, iQContent);
    if (qContent) group.questionKeys.add(`${cell(row, iQOrder)}\u0000${qContent}`);
    if (cell(row, iOContent)) group.optionCount += 1;
    group.questionCount = group.questionKeys.size;
  }

  const quizzes = [...groups.values()].map(({ questionKeys: _ignored, ...rest }) => rest);
  return {
    quizzes,
    errors: quizzes.length === 0 ? [{ row: 0, column: 'File', message: 'File không có dòng dữ liệu nào' }] : [],
  };
};

export const QuizBulkImportModal: React.FC<QuizBulkImportModalProps> = ({ isOpen, onClose, onImported }) => {
  const [file, setFile] = useState<File | null>(null);
  const [quizzes, setQuizzes] = useState<QuizPreview[]>([]);
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<QuizImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const reset = () => {
    setFile(null);
    setQuizzes([]);
    setErrors([]);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (isSubmitting) return;
    reset();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    reset();
    setFile(selected);

    const ext = selected.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'xls') {
      setErrors([{ row: 0, column: 'File', message: 'Chỉ hỗ trợ file Excel .xlsx hoặc .xls' }]);
      return;
    }
    try {
      const workbook = XLSX.read(await selected.arrayBuffer(), { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
      const preview = buildPreview(matrix);
      setQuizzes(preview.quizzes);
      setErrors(preview.errors);
    } catch (err) {
      setErrors([{ row: 0, column: 'File', message: `Không đọc được file Excel: ${(err as Error).message}` }]);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsSubmitting(true);
    setErrors([]);
    try {
      const response = await adminLearningService.importQuizzes(file);
      const data = response.data ?? { quizzesCreated: 0, questionsCreated: 0, optionsCreated: 0 };
      setResult(data);
      await onImported(data);
    } catch (error: any) {
      const backendErrors: ImportError[] = Array.isArray(error?.data) ? error.data : [];
      setErrors(
        backendErrors.length > 0
          ? backendErrors
          : [{ row: 0, column: 'File', message: error?.message || 'Import thất bại, chưa có dữ liệu nào được tạo' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalQuestions = quizzes.reduce((sum, q) => sum + q.questionCount, 0);
  const totalOptions = quizzes.reduce((sum, q) => sum + q.optionCount, 0);
  const canSubmit = Boolean(file) && quizzes.length > 0 && errors.length === 0 && !isSubmitting && !result;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <FileSpreadsheet className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Nhập bộ quiz từ Excel</h2>
              <p className="text-xs text-slate-500">
                Mỗi dòng là một đáp án. Hệ thống tự gom thành bộ quiz, câu hỏi và tự đếm tổng số câu.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {result ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="w-5 h-5" /> Nhập dữ liệu thành công
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                {[
                  ['Bộ quiz', result.quizzesCreated],
                  ['Câu hỏi', result.questionsCreated],
                  ['Đáp án', result.optionsCreated],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white border border-emerald-100 p-3">
                    <div className="text-slate-500">{label}</div>
                    <div className="text-lg font-bold text-slate-900 tabular-nums">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-600">
                    Tải file mẫu, điền theo sheet <strong>Quiz</strong> rồi tải lên. Sheet{' '}
                    <strong>Hướng dẫn</strong> giải thích từng cột. Không cần nhập tổng số câu hỏi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadQuizImportTemplate()}
                  className="h-9 px-3.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-semibold text-blue-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Tải file mẫu (.xlsx)
                </button>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-7 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl bg-slate-50/60 hover:bg-blue-50/30 flex flex-col items-center justify-center gap-2 cursor-pointer transition text-center"
              >
                <Upload className="w-6 h-6 text-blue-600" />
                <span className="text-sm font-semibold text-slate-800">
                  {file ? file.name : 'Bấm để chọn file Excel'}
                </span>
                <span className="text-xs text-slate-400">Hỗ trợ .xlsx và .xls, chỉ đọc sheet đầu tiên</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx,.xls"
                className="hidden"
              />
            </>
          )}

          {errors.length > 0 && (
            <div className="rounded-xl border border-rose-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-rose-50 text-xs font-bold text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {errors.length} lỗi, chưa có dữ liệu nào được tạo. Sửa file rồi chọn lại.
              </div>
              <div className="max-h-60 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-white sticky top-0 text-slate-500">
                    <tr className="border-b border-rose-100">
                      <th className="text-left font-semibold px-4 py-2 w-16">Dòng</th>
                      <th className="text-left font-semibold px-4 py-2 w-44">Cột</th>
                      <th className="text-left font-semibold px-4 py-2">Lỗi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-50">
                    {errors.map((e, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 tabular-nums text-slate-700">{e.row > 0 ? e.row : '-'}</td>
                        <td className="px-4 py-2 text-slate-700">{e.column}</td>
                        <td className="px-4 py-2 text-rose-700">{e.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!result && quizzes.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">
                Xem trước: {quizzes.length} bộ, {totalQuestions} câu hỏi, {totalOptions} đáp án
              </h4>
              <div className="rounded-xl border border-slate-200 overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 sticky top-0 text-slate-500">
                    <tr>
                      <th className="text-left font-semibold px-4 py-2">Tên bộ câu hỏi</th>
                      <th className="text-left font-semibold px-4 py-2">Chủ đề</th>
                      <th className="text-left font-semibold px-4 py-2">Cấp độ</th>
                      <th className="text-left font-semibold px-4 py-2">Vị trí</th>
                      <th className="text-right font-semibold px-4 py-2">Tổng số câu</th>
                      <th className="text-right font-semibold px-4 py-2">Đáp án</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quizzes.map((q) => (
                      <tr key={q.title.toLowerCase()}>
                        <td className="px-4 py-2 font-semibold text-slate-900">{q.title}</td>
                        <td className="px-4 py-2 text-slate-600">{q.topic || '-'}</td>
                        <td className="px-4 py-2 text-slate-600">{q.level ? formatLevelToVietnamese(q.level) : '-'}</td>
                        <td className="px-4 py-2 text-slate-600">
                          {q.position ? formatPositionToVietnamese(q.position) : '-'}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums font-semibold text-slate-900">
                          {q.questionCount}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums text-slate-600">{q.optionCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-end gap-3">
          {result ? (
            <>
              <Button type="button" variant="secondary" onClick={reset} className="text-xs font-semibold">
                Nhập file khác
              </Button>
              <Button type="button" variant="primary" onClick={handleClose} className="text-xs font-semibold">
                Hoàn tất
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                disabled={isSubmitting}
                className="text-xs font-semibold"
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isSubmitting ? 'Đang nhập...' : `Nhập ${quizzes.length || ''} bộ quiz`}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
