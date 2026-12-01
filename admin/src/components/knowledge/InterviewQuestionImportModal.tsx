import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  Code2,
  Loader2,
  Trash2,
  Copy,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button';
import {
  adminQuestionBankService,
  QuestionBankBatchImportResult,
  QuestionBankImportRowResult,
} from '@/services/adminQuestionBankService';
import { InterleavedCodeRenderer } from './InterleavedCodeRenderer';
import { formatTargetLevelLabel, formatDifficultyLabel } from './interviewQuestionFormOptions';
import {
  EXCEL_TEMPLATE_HEADERS,
  REQUIRED_VALUE_HEADERS,
  ParsedExcelQuestionRow,
  parseInterviewQuestionMatrix,
} from './interviewQuestionExcelImport';

export { EXCEL_TEMPLATE_HEADERS } from './interviewQuestionExcelImport';

interface InterviewQuestionImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Gọi sau khi import xong (để màn hình cha tải lại danh sách). */
  onImported?: (result: QuestionBankBatchImportResult) => void;
}

type ImportPhase = 'idle' | 'parsing' | 'validating' | 'preview' | 'importing' | 'done';
type FilterTab = 'ALL' | 'VALID' | 'DUPLICATE' | 'INVALID';

const getErrorMessage = (err: any, fallback: string) =>
  err?.message || err?.response?.data?.message || fallback;

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  VALID: { label: 'Hợp lệ', className: 'bg-[#E6F7EE] text-[#1A9354]' },
  IMPORTED: { label: 'Đã thêm', className: 'bg-[#E6F7EE] text-[#1A9354]' },
  UPDATED: { label: 'Đã ghi đè', className: 'bg-[#E8F2FC] text-[#0D477A]' },
  DUPLICATE_IN_DB: { label: 'Trùng CSDL', className: 'bg-[#FFF5D6] text-[#9A6B00]' },
  SKIPPED_DUPLICATE: { label: 'Bỏ qua (trùng)', className: 'bg-[#FFF5D6] text-[#9A6B00]' },
  INVALID: { label: 'Lỗi', className: 'bg-[#FEE2E2] text-[#DC4C4C]' },
};

export const InterviewQuestionImportModal: React.FC<InterviewQuestionImportModalProps> = ({
  isOpen,
  onClose,
  onImported,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<ImportPhase>('idle');
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedExcelQuestionRow[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [validation, setValidation] = useState<QuestionBankBatchImportResult | null>(null);
  const [importResult, setImportResult] = useState<QuestionBankBatchImportResult | null>(null);
  const [overwriteDuplicates, setOverwriteDuplicates] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>('ALL');
  const [previewRowNumber, setPreviewRowNumber] = useState<number | null>(null);

  const isBusy = phase === 'parsing' || phase === 'validating' || phase === 'importing';

  const resetModalState = useCallback(() => {
    setPhase('idle');
    setFileName(null);
    setHeaders([]);
    setRows([]);
    setFileErrors([]);
    setValidation(null);
    setImportResult(null);
    setOverwriteDuplicates(false);
    setIsConfirming(false);
    setPreviewRowNumber(null);
    setActiveFilterTab('ALL');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetModalState();
    }
  }, [isOpen, resetModalState]);

  /** Kết quả theo dòng: sau khi import thì ưu tiên kết quả import, trước đó là kết quả kiểm tra */
  const rowResultByNumber = useMemo(() => {
    const source = importResult ?? validation;
    const map = new Map<number, QuestionBankImportRowResult>();
    source?.rows?.forEach((r) => map.set(r.rowNumber, r));
    return map;
  }, [validation, importResult]);

  const statusOf = useCallback(
    (rowNumber: number) => rowResultByNumber.get(rowNumber)?.status,
    [rowResultByNumber]
  );

  const displayedRows = useMemo(() => {
    return rows.filter((row) => {
      const status = statusOf(row.rowNumber);
      if (activeFilterTab === 'VALID') return status === 'VALID' || status === 'IMPORTED' || status === 'UPDATED';
      if (activeFilterTab === 'DUPLICATE') return status === 'DUPLICATE_IN_DB' || status === 'SKIPPED_DUPLICATE';
      if (activeFilterTab === 'INVALID') return status === 'INVALID';
      return true;
    });
  }, [rows, activeFilterTab, statusOf]);

  const importableCount = validation
    ? validation.validCount + (overwriteDuplicates ? validation.duplicateInDbCount : 0)
    : 0;

  const runServerValidation = useCallback(
    async (parsedHeaders: string[], parsedRows: ParsedExcelQuestionRow[], overwrite: boolean) => {
      setPhase('validating');
      setIsConfirming(false);
      try {
        const res = await adminQuestionBankService.validateBatch({
          headers: parsedHeaders,
          questions: parsedRows.map((r) => r.payload),
          overwriteDuplicates: overwrite,
        });
        const result = res.data;
        if (!result) {
          throw new Error('Máy chủ không trả về kết quả kiểm tra.');
        }
        setValidation(result);
        setFileErrors(result.headerErrors || []);
        setPhase('preview');
      } catch (err: any) {
        setValidation(null);
        setFileErrors([getErrorMessage(err, 'Không thể kiểm tra dữ liệu trên máy chủ. Vui lòng thử lại.')]);
        setPhase('preview');
      }
    },
    []
  );

  if (!isOpen) return null;

  const handleClose = () => {
    if (isBusy) return;
    resetModalState();
    onClose();
  };

  /** Tải xuống file Excel mẫu (.xlsx) đúng 11 cột chuẩn */
  const handleDownloadSampleExcel = () => {
    const sampleRows = [
      [...EXCEL_TEMPLATE_HEADERS],
      [
        'BACKEND_DEVELOPER',
        'C#',
        'INTERN',
        'BASIC',
        'TECHNICAL',
        'FUNDAMENTALS',
        'Value type và reference type khác nhau như thế nào trong C#? Hãy nêu rõ cách lưu trữ trên bộ nhớ và hành vi khi gán biến.',
        'Value type và reference type khác nhau ở cách biến nắm giữ dữ liệu: biến value type chứa giá trị, biến reference type chứa reference trỏ tới object trên heap.',
        'value type, reference type, stack, heap, struct, class',
        '',
        'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/value-types',
      ],
      [
        'BACKEND_DEVELOPER',
        'C#',
        'FRESHER',
        'INTERMEDIATE',
        'TECHNICAL',
        'FUNDAMENTALS',
        'Nullable type trong C# là gì, hoạt động như thế nào và khi nào nên sử dụng?',
        'Nullable type là kiểu dữ liệu cho phép value type nhận thêm giá trị null, ví dụ int? age = null;. Bên dưới nó là struct Nullable<T> bọc value type lại, nên int? thực chất là Nullable<int>.\n\n{{code:code-1}}',
        'Nullable, int?, Nullable<T>, HasValue, Value, ??',
        '[{"id":"code-1","language":"CSHARP","code":"int? age = null;\\n\\nif (age.HasValue)\\n{\\n    Console.WriteLine($\\"Age: {age.Value}\\");\\n}\\nelse\\n{\\n    Console.WriteLine(\\"Age not provided\\");\\n}\\n\\nint displayAge = age ?? 0; // 0 khi null"}]',
        'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/nullable-value-types',
      ],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sampleRows);
    ws['!cols'] = [
      { wch: 22 }, // position
      { wch: 15 }, // category
      { wch: 14 }, // targetLevel
      { wch: 16 }, // difficultyLevel
      { wch: 15 }, // questionType
      { wch: 18 }, // module_hint
      { wch: 46 }, // content
      { wch: 52 }, // sampleAnswer
      { wch: 36 }, // expectedKeywords
      { wch: 54 }, // codeSnippet
      { wch: 44 }, // source
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'InterviewQuestions');
    XLSX.writeFile(wb, 'interview_questions_template.xlsx');
  };

  const handleFileSelected = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      setFileErrors(['Vui lòng chọn file định dạng .xlsx, .xls hoặc .csv.']);
      return;
    }

    resetModalState();
    setPhase('parsing');
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = firstSheetName ? workbook.Sheets[firstSheetName] : undefined;
      if (!sheet || !sheet['!ref']) {
        setFileErrors(['File Excel không có sheet dữ liệu nào.']);
        setPhase('idle');
        return;
      }
      const firstRowNumber = XLSX.utils.decode_range(sheet['!ref']).s.r + 1;
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: '',
        raw: false,
        blankrows: true,
      });

      const parsed = parseInterviewQuestionMatrix(matrix, firstRowNumber);
      if (parsed.headerErrors.length > 0) {
        setFileErrors(parsed.headerErrors);
        setPhase('idle');
        return;
      }
      if (parsed.rows.length === 0) {
        setFileErrors(['Không tìm thấy dòng dữ liệu nào bên dưới dòng tiêu đề.']);
        setPhase('idle');
        return;
      }

      setHeaders(parsed.headers);
      setRows(parsed.rows);
      await runServerValidation(parsed.headers, parsed.rows, false);
    } catch (err: any) {
      setFileErrors([getErrorMessage(err, 'Không thể đọc file Excel. Vui lòng kiểm tra lại định dạng file.')]);
      setRows([]);
      setPhase('idle');
    }
  };

  const handleToggleOverwrite = async (checked: boolean) => {
    setOverwriteDuplicates(checked);
    if (rows.length > 0 && phase === 'preview') {
      await runServerValidation(headers, rows, checked);
    }
  };

  const handleConfirmImport = async () => {
    if (importableCount === 0 || isBusy) return;
    setPhase('importing');
    try {
      const res = await adminQuestionBankService.importBatch({
        headers,
        questions: rows.map((r) => r.payload),
        overwriteDuplicates,
      });
      const result = res.data;
      if (!result) {
        throw new Error('Máy chủ không trả về kết quả import.');
      }
      setImportResult(result);
      setFileErrors(result.headerErrors || []);
      setActiveFilterTab(result.failedCount > 0 ? 'INVALID' : 'ALL');
      setPhase('done');
      onImported?.(result);
    } catch (err: any) {
      setFileErrors([getErrorMessage(err, 'Import thất bại, chưa có câu hỏi nào được lưu. Vui lòng thử lại.')]);
      setPhase('preview');
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCopyErrors = () => {
    const source = importResult ?? validation;
    if (!source) return;
    const lines = source.rows
      .filter((r) => r.errors.length > 0)
      .flatMap((r) => r.errors.map((e) => `Dòng ${r.rowNumber}\t${e.column ?? '(cả dòng)'}\t${e.message}`));
    void navigator.clipboard?.writeText(lines.join('\n'));
  };

  const counts = validation
    ? {
        total: validation.totalReceived,
        valid: validation.validCount,
        duplicate: validation.duplicateInDbCount,
        invalid: validation.invalidCount,
      }
    : null;

  const renderSummary = () => {
    if (phase === 'done' && importResult) {
      return (
        <div className="rounded-[14px] bg-[#FFFFFF] border-[1.5px] border-[#1A9354]/50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#152B43]">
            <CheckCircle2 className="w-5 h-5 text-[#1A9354]" />
            <span>Import hoàn tất — {fileName}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <SummaryTile label="Thêm mới thành công" value={importResult.importedCount} tone="green" />
            <SummaryTile label="Ghi đè" value={importResult.updatedCount} tone="blue" />
            <SummaryTile label="Bỏ qua (trùng CSDL)" value={importResult.skippedCount} tone="amber" />
            <SummaryTile label="Thất bại (dòng lỗi)" value={importResult.failedCount} tone="red" />
          </div>
        </div>
      );
    }

    if (!counts) return null;
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <SummaryTile label="Tổng số dòng" value={counts.total} tone="slate" />
        <SummaryTile label="Hợp lệ (sẽ thêm mới)" value={counts.valid} tone="green" />
        <SummaryTile
          label={overwriteDuplicates ? 'Trùng CSDL (sẽ ghi đè)' : 'Trùng CSDL (sẽ bỏ qua)'}
          value={counts.duplicate}
          tone="amber"
        />
        <SummaryTile label="Không hợp lệ" value={counts.invalid} tone="red" />
      </div>
    );
  };

  const hasRows = rows.length > 0;
  const tabCount = (tab: FilterTab) =>
    rows.filter((r) => {
      const s = statusOf(r.rowNumber);
      if (tab === 'VALID') return s === 'VALID' || s === 'IMPORTED' || s === 'UPDATED';
      if (tab === 'DUPLICATE') return s === 'DUPLICATE_IN_DB' || s === 'SKIPPED_DUPLICATE';
      if (tab === 'INVALID') return s === 'INVALID';
      return true;
    }).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F33]/55 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#FFFFFF] rounded-[20px] border-[1.5px] border-[#84AED1] shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#EAF3FB] border-b-[1.5px] border-[#96BADA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#1769AA] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" strokeWidth={2} />
            </div>
            <h3 className="text-[18px] font-bold text-[#152B43]">
              Import Hàng Loạt Câu Hỏi Phỏng Vấn (Excel)
            </h3>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSampleExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#FFFFFF] border-[1.5px] border-[#1769AA] text-[#1769AA] hover:bg-[#E8F2FC] text-xs font-semibold transition cursor-pointer"
            >
              <Download className="w-4 h-4" strokeWidth={2} />
              <span>Tải file Excel mẫu (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={handleClose}
              disabled={isBusy}
              aria-label="Đóng"
              className="p-2 rounded-lg text-[#40566D] hover:text-[#152B43] hover:bg-[#D8E8F8] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 bg-[#F5F9FD]">
          {!hasRows ? (
            <div className="space-y-4">
              <div
                onClick={() => !isBusy && fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped && !isBusy) handleFileSelected(dropped);
                }}
                className="rounded-[16px] border-2 border-dashed border-[#7AA6CC] hover:border-[#1769AA] bg-[#FFFFFF] hover:bg-[#FBFDFF] p-10 text-center cursor-pointer transition space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) handleFileSelected(selected);
                  }}
                />

                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E8F2FC] text-[#1769AA] flex items-center justify-center">
                  {isBusy ? (
                    <Loader2 className="w-7 h-7 animate-spin" />
                  ) : (
                    <Upload className="w-7 h-7" strokeWidth={2} />
                  )}
                </div>

                <div>
                  <p className="text-[15px] font-bold text-[#152B43]">
                    {phase === 'parsing'
                      ? 'Đang đọc file Excel...'
                      : 'Kéo thả file Excel vào đây hoặc bấm để chọn file'}
                  </p>
                  <p className="text-xs text-[#55697E] mt-1">
                    Chấp nhận file <strong>.xlsx</strong>, <strong>.xls</strong>, <strong>.csv</strong>
                    {fileName && phase === 'idle' && (
                      <>
                        {' '}• File vừa chọn: <strong>{fileName}</strong>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Schema Guide Box */}
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#D8E5F1] p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#152B43]">
                  Dòng tiêu đề (dòng 1) phải có đúng 11 cột sau (thứ tự tùy ý, không chấp nhận tên cột khác):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EXCEL_TEMPLATE_HEADERS.map((col) => {
                    const isReq = REQUIRED_VALUE_HEADERS.includes(col);
                    return (
                      <span
                        key={col}
                        className={clsx(
                          'px-2.5 py-1 rounded-md font-mono text-xs font-semibold border',
                          isReq
                            ? 'bg-[#E8F2FC] border-[#84AED1] text-[#0D477A]'
                            : 'bg-[#F5F9FD] border-[#D8E5F1] text-[#40566D]'
                        )}
                      >
                        {col}
                        {isReq && <span className="text-[#DC4C4C] ml-0.5">*</span>}
                      </span>
                    );
                  })}
                </div>
                <p className="text-xs text-[#55697E] leading-relaxed">
                  <span className="text-[#DC4C4C]">*</span> bắt buộc nhập giá trị; các cột còn lại bắt buộc
                  có tiêu đề nhưng có thể để trống. • <strong>position</strong>: một hoặc nhiều giá trị, cách nhau
                  bởi dấu phẩy (VD: <code className="font-mono">BACKEND_DEVELOPER</code>) •{' '}
                  <strong>targetLevel</strong>: <code className="font-mono">INTERN</code> |{' '}
                  <code className="font-mono">FRESHER</code> • <strong>difficultyLevel</strong>:{' '}
                  <code className="font-mono">BASIC</code> | <code className="font-mono">INTERMEDIATE</code> |{' '}
                  <code className="font-mono">ADVANCED</code> • <strong>questionType</strong>:{' '}
                  <code className="font-mono">TECHNICAL</code> | <code className="font-mono">CODING</code> |{' '}
                  <code className="font-mono">SITUATIONAL</code> | <code className="font-mono">BEHAVIORAL</code> |{' '}
                  <code className="font-mono">WARM_UP</code> • <strong>module_hint</strong>:{' '}
                  <code className="font-mono">FUNDAMENTALS</code>, <code className="font-mono">PROBLEM_SOLVING</code>,{' '}
                  <code className="font-mono">CODE_READING</code>, <code className="font-mono">DEBUGGING</code>,{' '}
                  <code className="font-mono">CODING</code>, <code className="font-mono">TESTING</code>,{' '}
                  <code className="font-mono">PROJECT_EXPERIENCE</code>,{' '}
                  <code className="font-mono">LEARNING_OWNERSHIP</code> • <strong>codeSnippet</strong>: để trống
                  hoặc mảng JSON{' '}
                  <code className="font-mono text-[#1769AA]">{`[{"id":"code-1","language":"CSHARP","code":"..."}]`}</code>{' '}
                  khớp marker <code className="font-mono text-[#1769AA]">{`{{code:code-1}}`}</code> trong{' '}
                  <code className="font-mono">content</code> / <code className="font-mono">sampleAnswer</code>.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* File Summary Bar */}
              <div className="rounded-[14px] bg-[#FFFFFF] border-[1.5px] border-[#84AED1] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileSpreadsheet className="w-5 h-5 text-[#1769AA] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#152B43] truncate">{fileName}</p>
                    <p className="text-xs text-[#55697E]">
                      {phase === 'validating'
                        ? 'Máy chủ đang kiểm tra cấu trúc & dữ liệu từng dòng...'
                        : phase === 'importing'
                          ? 'Đang import vào CSDL...'
                          : `${rows.length} dòng dữ liệu`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex rounded-lg border border-[#CBD8E6] bg-[#F5F9FD] p-0.5 text-xs font-semibold">
                    {(
                      [
                        ['ALL', 'Tất cả', 'bg-[#1769AA]'],
                        ['VALID', 'Hợp lệ', 'bg-[#1A9354]'],
                        ['DUPLICATE', 'Trùng CSDL', 'bg-[#B7851A]'],
                        ['INVALID', 'Lỗi', 'bg-[#DC4C4C]'],
                      ] as [FilterTab, string, string][]
                    ).map(([tab, label, activeBg]) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveFilterTab(tab)}
                        className={clsx(
                          'px-3 py-1 rounded-md transition cursor-pointer',
                          activeFilterTab === tab
                            ? `${activeBg} text-[#FFFFFF]`
                            : 'text-[#40566D] hover:text-[#152B43]'
                        )}
                      >
                        {label} ({tabCount(tab)})
                      </button>
                    ))}
                  </div>

                  {(validation?.invalidCount || importResult?.failedCount) ? (
                    <button
                      type="button"
                      onClick={handleCopyErrors}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8E5F1] bg-[#FFFFFF] hover:bg-[#F5F9FD] text-xs font-semibold text-[#40566D] transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Sao chép danh sách lỗi</span>
                    </button>
                  ) : null}

                  {phase !== 'done' && (
                    <button
                      type="button"
                      onClick={resetModalState}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8E5F1] bg-[#FFFFFF] hover:bg-[#FEF2F2] text-xs font-semibold text-[#DC4C4C] transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Chọn file khác</span>
                    </button>
                  )}
                </div>
              </div>

              {renderSummary()}

              {/* Preview Table */}
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#CBD8E6] overflow-hidden">
                <div className="overflow-x-auto max-h-[46vh]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 z-10 bg-[#152B43] text-[#FFFFFF]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold w-14">Dòng</th>
                        <th className="py-2.5 px-3 font-semibold w-28">Trạng thái</th>
                        <th className="py-2.5 px-3 font-semibold w-44">Vị trí / Cấp bậc & Độ khó</th>
                        <th className="py-2.5 px-3 font-semibold w-28">Danh mục / Loại</th>
                        <th className="py-2.5 px-3 font-semibold min-w-[260px]">Nội dung câu hỏi & lỗi</th>
                        <th className="py-2.5 px-3 font-semibold w-20 text-center">Code</th>
                        <th className="py-2.5 px-3 font-semibold w-24 text-center">Xem thử</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBF1F7]">
                      {displayedRows.map((row) => {
                        const result = rowResultByNumber.get(row.rowNumber);
                        const status = result?.status;
                        const badge = status ? STATUS_BADGE[status] : undefined;
                        const isPreviewing = previewRowNumber === row.rowNumber;
                        return (
                          <React.Fragment key={row.rowNumber}>
                            <tr
                              className={clsx(
                                'hover:bg-[#F5F9FD] transition align-top',
                                status === 'INVALID' && 'bg-[#FEF2F2]/60'
                              )}
                            >
                              <td className="py-2.5 px-3 font-mono font-semibold text-[#40566D]">
                                #{row.rowNumber}
                              </td>
                              <td className="py-2.5 px-3">
                                {badge ? (
                                  <span
                                    className={clsx(
                                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap',
                                      badge.className
                                    )}
                                  >
                                    {status === 'INVALID' ? (
                                      <AlertCircle className="w-3.5 h-3.5" />
                                    ) : (
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    )}
                                    <span>{badge.label}</span>
                                  </span>
                                ) : (
                                  <span className="text-[#91A2B4]">
                                    {phase === 'validating' ? 'Đang kiểm tra…' : '—'}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-[#152B43]">
                                <div className="font-semibold truncate max-w-[160px]">
                                  {row.position || '—'}
                                </div>
                                <div className="text-[11px] text-[#55697E]">
                                  {row.targetLevel ? formatTargetLevelLabel(row.targetLevel) : '—'} •{' '}
                                  {row.difficultyLevel ? formatDifficultyLabel(row.difficultyLevel) : '—'}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-[#1769AA]">
                                <div>{row.category || '—'}</div>
                                <div className="text-[10.5px] font-normal text-[#6E859C]">
                                  {[row.questionType, row.moduleHint].filter(Boolean).join(' • ')}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-[#152B43]">
                                <div className="line-clamp-2 font-medium leading-snug">
                                  {row.content || <span className="italic text-[#DC4C4C]">Trống</span>}
                                </div>
                                {result && result.errors.length > 0 && (
                                  <ul
                                    className={clsx(
                                      'mt-1 space-y-0.5 text-[11px] font-medium',
                                      status === 'INVALID' ? 'text-[#DC4C4C]' : 'text-[#9A6B00]'
                                    )}
                                  >
                                    {result.errors.map((err, eIdx) => (
                                      <li key={eIdx}>
                                        • {err.column && <code className="font-mono font-bold">{err.column}</code>}
                                        {err.column ? ': ' : ''}
                                        {err.message}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {(status === 'DUPLICATE_IN_DB' || status === 'SKIPPED_DUPLICATE') && (
                                  <div className="mt-1 text-[11px] font-medium text-[#9A6B00]">
                                    • Nội dung câu hỏi đã tồn tại trong CSDL
                                    {status === 'DUPLICATE_IN_DB' &&
                                      (overwriteDuplicates ? ' — sẽ ghi đè.' : ' — sẽ bỏ qua.')}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {row.codeItems.length > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8F2FC] text-[#0D477A] font-mono font-semibold">
                                    <Code2 className="w-3 h-3" />
                                    <span>{row.codeItems.length}</span>
                                  </span>
                                ) : (
                                  <span className="text-[#91A2B4]">—</span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => setPreviewRowNumber(isPreviewing ? null : row.rowNumber)}
                                  className={clsx(
                                    'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition cursor-pointer',
                                    isPreviewing
                                      ? 'bg-[#1769AA] text-[#FFFFFF]'
                                      : 'bg-[#F1F5FB] text-[#1769AA] hover:bg-[#E8F2FC]'
                                  )}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{isPreviewing ? 'Đóng' : 'Xem'}</span>
                                </button>
                              </td>
                            </tr>

                            {isPreviewing && (
                              <tr className="bg-[#F8FAFD]">
                                <td colSpan={7} className="p-4 border-t border-[#E2ECF6]">
                                  <div className="space-y-3 max-w-4xl">
                                    <div>
                                      <div className="text-[11px] font-bold uppercase text-[#55697E] mb-1">
                                        Câu hỏi:
                                      </div>
                                      <InterleavedCodeRenderer
                                        text={row.content}
                                        codeExamples={row.codeItems}
                                        textClassName="text-sm font-bold text-[#152B43]"
                                      />
                                    </div>

                                    {row.sampleAnswer && (
                                      <div>
                                        <div className="text-[11px] font-bold uppercase text-[#55697E] mb-1">
                                          Đáp án mẫu & code:
                                        </div>
                                        <InterleavedCodeRenderer
                                          text={row.sampleAnswer}
                                          codeExamples={row.codeItems}
                                          textClassName="text-[13.5px] text-[#1E334B] leading-relaxed"
                                        />
                                      </div>
                                    )}

                                    {row.expectedKeywords && (
                                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                        <span className="text-[11px] font-bold text-[#55697E] mr-1">
                                          Từ khóa:
                                        </span>
                                        {row.expectedKeywords
                                          .split(',')
                                          .map((kw) => kw.trim())
                                          .filter(Boolean)
                                          .map((kw, kIdx) => (
                                            <span
                                              key={kIdx}
                                              className="px-2.5 py-0.5 rounded-full bg-[#E8F2FC] text-[#0D477A] text-[11.5px] font-medium"
                                            >
                                              {kw}
                                            </span>
                                          ))}
                                      </div>
                                    )}

                                    {row.source && (
                                      <div className="text-[11.5px] text-[#55697E] break-all">
                                        <span className="font-bold">Nguồn:</span> {row.source}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {fileErrors.length > 0 && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-[12px] bg-[#FFF5D6] border border-[#DC4C4C]/40 text-xs font-medium text-[#DC4C4C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <ul className="space-y-1">
                {fileErrors.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#FFFFFF] border-t border-[#D8E5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {phase === 'done' ? (
            <>
              <span className="text-xs text-[#55697E]">
                Đã lưu vào CSDL. Danh sách câu hỏi đã được tải lại.
              </span>
              <div className="flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="ocean-outline"
                  onClick={resetModalState}
                  className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  Import file khác
                </Button>
                <Button
                  type="button"
                  variant="ocean-primary"
                  onClick={handleClose}
                  className="h-10 px-5 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  Đóng
                </Button>
              </div>
            </>
          ) : isConfirming ? (
            <>
              <span className="text-xs sm:text-sm font-semibold text-[#152B43]">
                Xác nhận import <strong>{importableCount}</strong> câu hỏi vào CSDL
                {overwriteDuplicates && validation?.duplicateInDbCount
                  ? ` (gồm ${validation.duplicateInDbCount} câu ghi đè)`
                  : ''}
                {validation?.invalidCount ? `; ${validation.invalidCount} dòng lỗi sẽ không được import` : ''}?
              </span>
              <div className="flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="ocean-outline"
                  onClick={() => setIsConfirming(false)}
                  disabled={isBusy}
                  className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  Quay lại
                </Button>
                <Button
                  type="button"
                  variant="ocean-primary"
                  isLoading={phase === 'importing'}
                  disabled={isBusy}
                  onClick={handleConfirmImport}
                  leftIcon={<Upload className="w-4 h-4" strokeWidth={2} />}
                  className="h-10 px-5 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  {phase === 'importing' ? 'Đang import vào CSDL...' : 'Xác nhận import'}
                </Button>
              </div>
            </>
          ) : (
            <>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#40566D] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={overwriteDuplicates}
                  onChange={(e) => handleToggleOverwrite(e.target.checked)}
                  disabled={isBusy}
                  className="w-4 h-4 rounded border-[#84AED1] text-[#1769AA] focus:ring-[#1769AA]"
                />
                <span>Ghi đè câu hỏi đã tồn tại trong CSDL (mặc định: bỏ qua câu trùng)</span>
              </label>

              <div className="flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="ocean-outline"
                  onClick={handleClose}
                  disabled={isBusy}
                  className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="ocean-primary"
                  disabled={isBusy || !validation || importableCount === 0}
                  isLoading={phase === 'validating'}
                  onClick={() => setIsConfirming(true)}
                  leftIcon={<Upload className="w-4 h-4" strokeWidth={2} />}
                  className="h-10 px-5 text-xs sm:text-sm font-semibold rounded-[10px]"
                >
                  {phase === 'validating' ? 'Đang kiểm tra...' : `Import ${importableCount} câu hỏi`}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const TILE_TONES: Record<string, string> = {
  slate: 'bg-[#F5F9FD] border-[#D8E5F1] text-[#152B43]',
  green: 'bg-[#E6F7EE] border-[#1A9354]/30 text-[#1A9354]',
  blue: 'bg-[#E8F2FC] border-[#84AED1] text-[#0D477A]',
  amber: 'bg-[#FFF5D6] border-[#E2B64B]/50 text-[#9A6B00]',
  red: 'bg-[#FEF2F2] border-[#DC4C4C]/30 text-[#DC4C4C]',
};

const SummaryTile: React.FC<{ label: string; value: number; tone: keyof typeof TILE_TONES }> = ({
  label,
  value,
  tone,
}) => (
  <div className={clsx('rounded-[12px] border px-3 py-2.5', TILE_TONES[tone])}>
    <div className="text-[20px] font-bold leading-none">{value}</div>
    <div className="mt-1 text-[11px] font-semibold opacity-90">{label}</div>
  </div>
);
