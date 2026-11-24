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
} from 'lucide-react';
import * as XLSX from 'xlsx';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button';
import { AdminQuestionBankRequest } from '@/types';
import {
  CodeExampleItem,
  normalizeCodeLanguage,
  normalizeLineEndings,
  resolveDefaultCodeLanguage,
} from '@/utils/interleavedCodeUtils';
import { InterleavedCodeRenderer } from './InterleavedCodeRenderer';

export const EXCEL_TEMPLATE_HEADERS = [
  'position',
  'category',
  'level',
  'questionType',
  'module_hint',
  'content',
  'sampleAnswer',
  'expectedKeywords',
  'codeSnippet',
  'source',
] as const;

interface ParsedExcelQuestionRow {
  rowNumber: number;
  position: string;
  category: string;
  level: string;
  questionType: string;
  module_hint: string;
  content: string;
  sampleAnswer: string;
  expectedKeywords: string;
  codeExamplesJson: string;
  codeItems: CodeExampleItem[];
  source: string;
  isValid: boolean;
  isDuplicateInFile: boolean;
  errors: string[];
}

interface InterviewQuestionImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSubmitting: boolean;
  onConfirmImport: (
    questions: AdminQuestionBankRequest[],
    overwriteDuplicates: boolean
  ) => Promise<void>;
}

const VALID_POSITIONS = new Set([
  'BACKEND_DEVELOPER',
  'FRONTEND_DEVELOPER',
  'FULLSTACK_DEVELOPER',
  'MOBILE_DEVELOPER',
  'DEVOPS_ENGINEER',
  'AI_ENGINEER',
  'QA_AUTOMATION',
  'DATA_ENGINEER',
]);

const VALID_QUESTION_TYPES = new Set([
  'TECHNICAL',
  'CODING',
  'SITUATIONAL',
  'BEHAVIORAL',
  'WARM_UP',
]);

/**
 * Xử lý ký tự xuống dòng thực tế bị gõ trực tiếp bên trong chuỗi JSON trong ô Excel (Alt+Enter)
 * để JSON.parse không bị lỗi cú pháp, đồng thời bảo toàn tuyệt đối \n và \t trong code.
 */
function sanitizeExcelJsonString(raw: string): string {
  let inString = false;
  let escaped = false;
  let out = '';

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inString) {
      if (escaped) {
        out += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        out += ch;
        inString = false;
        continue;
      }
      if (ch === '\r') {
        continue;
      }
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      out += ch;
    } else {
      if (ch === '"') {
        inString = true;
      }
      out += ch;
    }
  }
  return out;
}

/**
 * Parse cột codeSnippet trong Excel:
 * - Rỗng -> []
 * - JSON mảng chuẩn [{"id":"code-1","language":"CSHARP","code":"..."}]
 * - JSON object đơn {"id":"code-1","language":"CSHARP","code":"..."}
 */
function parseExcelCodeSnippetCell(
  rawCell: string,
  fallbackLang: string
): { items: CodeExampleItem[]; json: string; error?: string } {
  const trimmed = rawCell.trim();
  if (!trimmed || trimmed === '[]') {
    return { items: [], json: '[]' };
  }

  const parseCandidate = (str: string) => {
    const parsed = JSON.parse(str);
    const rawList = Array.isArray(parsed) ? parsed : [parsed];
    const items: CodeExampleItem[] = [];

    rawList.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') {
        throw new Error(`Phần tử thứ ${idx + 1} trong codeSnippet không phải object hợp lệ.`);
      }
      const id =
        typeof entry.id === 'string' && entry.id.trim()
          ? entry.id.trim()
          : `code-${idx + 1}`;
      const language = normalizeCodeLanguage(
        entry.language || entry.lang || fallbackLang
      );
      const code = normalizeLineEndings(
        typeof entry.code === 'string' ? entry.code : ''
      );
      if (!code.trim()) {
        throw new Error(`Đoạn code '${id}' đang bị trống nội dung 'code'.`);
      }
      items.push({ id, language, code });
    });

    return {
      items,
      json: items.length > 0 ? JSON.stringify(items, null, 2) : '[]',
    };
  };

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      return parseCandidate(trimmed);
    } catch {
      try {
        return parseCandidate(sanitizeExcelJsonString(trimmed));
      } catch (err: any) {
        return {
          items: [],
          json: '[]',
          error: `JSON trong cột codeSnippet không hợp lệ (${err?.message || 'sai cú pháp JSON'}).`,
        };
      }
    }
  }

  // Fallback nếu người dùng dán thẳng code thuần vào ô codeSnippet
  const single: CodeExampleItem = {
    id: 'code-1',
    language: normalizeCodeLanguage(fallbackLang),
    code: normalizeLineEndings(trimmed),
  };
  return {
    items: [single],
    json: JSON.stringify([single], null, 2),
  };
}

function normalizeHeaderKey(rawHeader: unknown): string {
  return String(rawHeader ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
}

export const InterviewQuestionImportModal: React.FC<InterviewQuestionImportModalProps> = ({
  isOpen,
  onClose,
  isSubmitting,
  onConfirmImport,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedExcelQuestionRow[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [overwriteDuplicates, setOverwriteDuplicates] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<'ALL' | 'VALID' | 'INVALID'>('ALL');
  const [previewRowNumber, setPreviewRowNumber] = useState<number | null>(null);

  const validRows = useMemo(() => rows.filter((r) => r.isValid), [rows]);
  const invalidRows = useMemo(() => rows.filter((r) => !r.isValid), [rows]);

  const displayedRows = useMemo(() => {
    if (activeFilterTab === 'VALID') return validRows;
    if (activeFilterTab === 'INVALID') return invalidRows;
    return rows;
  }, [rows, validRows, invalidRows, activeFilterTab]);

  const resetModalState = useCallback(() => {
    setFileName(null);
    setRows([]);
    setFileError(null);
    setPreviewRowNumber(null);
    setActiveFilterTab('ALL');
    setOverwriteDuplicates(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  // Tự động xóa sạch file cũ mỗi khi đóng modal (kể cả khi đóng sau khi import thành công)
  useEffect(() => {
    if (!isOpen) {
      resetModalState();
    }
  }, [isOpen, resetModalState]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isSubmitting) return;
    resetModalState();
    onClose();
  };

  /**
   * Tải xuống file Excel mẫu (.xlsx) với đúng 10 cột chuẩn và 2 dòng mẫu C#
   */
  const handleDownloadSampleExcel = () => {
    const sampleRows = [
      [...EXCEL_TEMPLATE_HEADERS],
      [
        'BACKEND_DEVELOPER',
        'C#',
        'INTERN',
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
        'INTERN',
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
      { wch: 12 }, // level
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

  const parseWorkbookMatrix = (matrix: unknown[][]) => {
    if (!matrix || matrix.length < 2) {
      setFileError('File Excel trống hoặc chưa có dòng dữ liệu câu hỏi nào.');
      setRows([]);
      return;
    }

    const headerRow = matrix[0] || [];
    const headerIndexMap: Record<string, number> = {};
    headerRow.forEach((cell, idx) => {
      const normalized = normalizeHeaderKey(cell);
      if (normalized && headerIndexMap[normalized] === undefined) {
        headerIndexMap[normalized] = idx;
      }
    });

    const getColIndex = (...aliases: string[]): number => {
      for (const alias of aliases) {
        const key = normalizeHeaderKey(alias);
        if (headerIndexMap[key] !== undefined) {
          return headerIndexMap[key];
        }
      }
      return -1;
    };

    const colPosition = getColIndex('position', 'targetPositions', 'target_positions');
    const colCategory = getColIndex('category');
    const colLevel = getColIndex('level', 'targetLevel', 'target_level');
    const colQuestionType = getColIndex('questionType', 'question_type', 'type');
    const colModuleHint = getColIndex('module_hint', 'moduleHint', 'module');
    const colContent = getColIndex('content', 'question');
    const colSampleAnswer = getColIndex('sampleAnswer', 'sample_answer', 'answerDetail');
    const colExpectedKeywords = getColIndex('expectedKeywords', 'expected_keywords', 'tags');
    const colCodeSnippet = getColIndex('codeSnippet', 'code_snippet', 'codeExamples');
    const colSource = getColIndex('source', 'references');

    const missingHeaders: string[] = [];
    if (colPosition < 0) missingHeaders.push('position');
    if (colCategory < 0) missingHeaders.push('category');
    if (colLevel < 0) missingHeaders.push('level');
    if (colQuestionType < 0) missingHeaders.push('questionType');
    if (colContent < 0) missingHeaders.push('content');

    if (missingHeaders.length > 0) {
      setFileError(
        `Thiếu cột bắt buộc trên dòng tiêu đề (dòng 1): ${missingHeaders.join(', ')}. Vui lòng kiểm tra tên cột hoặc tải file Excel mẫu.`
      );
      setRows([]);
      return;
    }

    const getCell = (row: unknown[], colIdx: number): string => {
      if (colIdx < 0 || colIdx >= row.length) return '';
      const val = row[colIdx];
      return val === null || val === undefined ? '' : String(val);
    };

    const parsedList: ParsedExcelQuestionRow[] = [];
    const seenQuestions = new Map<string, number>();

    matrix.slice(1).forEach((rawRow, idx) => {
      const excelRowNumber = idx + 2;
      if (!rawRow || rawRow.every((c) => c === null || c === undefined || String(c).trim() === '')) {
        return;
      }

      const rowErrors: string[] = [];

      // 1. position
      const rawPosition = getCell(rawRow, colPosition).trim();
      const posList = rawPosition
        .split(',')
        .map((p) => p.trim().toUpperCase())
        .filter(Boolean);

      if (posList.length === 0) {
        rowErrors.push('Thiếu position (VD: BACKEND_DEVELOPER).');
      } else {
        const invalidPos = posList.filter((p) => !VALID_POSITIONS.has(p));
        if (invalidPos.length > 0) {
          rowErrors.push(`Giá trị position không hợp lệ: ${invalidPos.join(', ')}.`);
        }
      }
      const normalizedPosition = posList.join(',');

      // 2. category
      const category = getCell(rawRow, colCategory).trim();
      if (!category) {
        rowErrors.push('Thiếu category (VD: C#, Java Core, JavaScript).');
      }

      // 3. level (chấp nhận INTERN / FRESHER / JUNIOR, hỗ trợ chuẩn hóa CƠ BẢN / TRUNG BÌNH / NÂNG CAO)
      const rawLevel = getCell(rawRow, colLevel).trim().toUpperCase();
      let normalizedLevel = '';
      if (rawLevel === 'INTERN' || rawLevel === 'CƠ BẢN' || rawLevel === 'CO BAN') {
        normalizedLevel = 'INTERN';
      } else if (
        rawLevel === 'FRESHER' ||
        rawLevel === 'TRUNG BÌNH' ||
        rawLevel === 'TRUNG BINH'
      ) {
        normalizedLevel = 'FRESHER';
      } else if (
        rawLevel === 'JUNIOR' ||
        rawLevel === 'NÂNG CAO' ||
        rawLevel === 'NANG CAO'
      ) {
        normalizedLevel = 'JUNIOR';
      } else if (!rawLevel) {
        rowErrors.push('Thiếu level (chỉ nhận INTERN, FRESHER hoặc JUNIOR).');
      } else {
        rowErrors.push(`Level '${rawLevel}' không hợp lệ (chỉ nhận INTERN, FRESHER hoặc JUNIOR).`);
      }

      // 4. questionType
      const rawType = getCell(rawRow, colQuestionType).trim().toUpperCase();
      const normalizedType = rawType || 'TECHNICAL';
      if (!VALID_QUESTION_TYPES.has(normalizedType)) {
        rowErrors.push(
          `questionType '${rawType}' không hợp lệ (nhận TECHNICAL, CODING, SITUATIONAL, BEHAVIORAL, WARM_UP).`
        );
      }

      // 5. module_hint
      const moduleHint = getCell(rawRow, colModuleHint).trim();

      // 6. content & sampleAnswer
      const content = normalizeLineEndings(getCell(rawRow, colContent)).trim();
      if (!content) {
        rowErrors.push('Thiếu nội dung câu hỏi (content).');
      }

      let sampleAnswer = normalizeLineEndings(getCell(rawRow, colSampleAnswer)).trim();
      const expectedKeywords = getCell(rawRow, colExpectedKeywords).trim();
      const source = getCell(rawRow, colSource).trim();

      // 7. codeSnippet & kiểm tra chéo marker {{code:code-id}}
      const fallbackLang = resolveDefaultCodeLanguage('', category);
      const rawCodeCell = getCell(rawRow, colCodeSnippet);
      const parsedCode = parseExcelCodeSnippetCell(rawCodeCell, fallbackLang);

      if (parsedCode.error) {
        rowErrors.push(parsedCode.error);
      }

      // Nếu có đoạn code đơn thuần mà chưa đặt marker {{code:...}} trong content/sampleAnswer, tự gắn vào cuối sampleAnswer
      if (
        parsedCode.items.length > 0 &&
        !/\{\{code:[a-zA-Z0-9_-]+\}\}/.test(content) &&
        !/\{\{code:[a-zA-Z0-9_-]+\}\}/.test(sampleAnswer)
      ) {
        const autoMarkers = parsedCode.items.map((item) => `{{code:${item.id}}}`).join('\n\n');
        sampleAnswer = sampleAnswer ? `${sampleAnswer}\n\n${autoMarkers}` : autoMarkers;
      }

      // Kiểm tra mọi marker {{code:...}} xuất hiện trong content và sampleAnswer đều tồn tại trong codeSnippet
      const validIds = new Set(parsedCode.items.map((i) => i.id));
      const allMarkers = [
        ...Array.from(content.matchAll(/\{\{code:([a-zA-Z0-9_-]+)\}\}/g)),
        ...Array.from(sampleAnswer.matchAll(/\{\{code:([a-zA-Z0-9_-]+)\}\}/g)),
      ].map((m) => m[1]);

      const missingIds = Array.from(new Set(allMarkers.filter((id) => !validIds.has(id))));
      if (missingIds.length > 0) {
        rowErrors.push(
          `Marker ${missingIds.map((id) => `{{code:${id}}}`).join(', ')} xuất hiện trong văn bản nhưng chưa khai báo trong cột codeSnippet.`
        );
      }

      // 8. Kiểm tra trùng lặp nội dung câu hỏi ngay trong cùng file Excel
      let isDuplicateInFile = false;
      if (content) {
        const dedupKey = content.toLowerCase();
        const firstSeenRow = seenQuestions.get(dedupKey);
        if (firstSeenRow !== undefined) {
          isDuplicateInFile = true;
          rowErrors.push(`Trùng nội dung câu hỏi với dòng ${firstSeenRow} trong cùng file.`);
        } else {
          seenQuestions.set(dedupKey, excelRowNumber);
        }
      }

      parsedList.push({
        rowNumber: excelRowNumber,
        position: normalizedPosition,
        category,
        level: normalizedLevel || rawLevel,
        questionType: normalizedType,
        module_hint: moduleHint,
        content,
        sampleAnswer,
        expectedKeywords,
        codeExamplesJson: parsedCode.json,
        codeItems: parsedCode.items,
        source,
        isValid: rowErrors.length === 0,
        isDuplicateInFile,
        errors: rowErrors,
      });
    });

    if (parsedList.length === 0) {
      setFileError('Không tìm thấy dòng dữ liệu nào bên dưới dòng tiêu đề.');
      setRows([]);
      return;
    }

    setFileError(null);
    setRows(parsedList);
  };

  const handleFileSelected = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      setFileError('Vui lòng chọn file định dạng .xlsx, .xls hoặc .csv.');
      return;
    }

    setIsParsing(true);
    setFileName(file.name);
    setFileError(null);
    setPreviewRowNumber(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setFileError('File Excel không có sheet dữ liệu nào.');
        setRows([]);
        return;
      }
      const sheet = workbook.Sheets[firstSheetName];
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: '',
        raw: false,
      });
      parseWorkbookMatrix(matrix);
    } catch (err: any) {
      setFileError(err?.message || 'Không thể đọc file Excel. Vui lòng kiểm tra lại định dạng file.');
      setRows([]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirm = async () => {
    if (validRows.length === 0 || isSubmitting) return;

    const payloads: AdminQuestionBankRequest[] = validRows.map((row) => ({
      question: row.content,
      answerDetail: row.sampleAnswer || undefined,
      codeExamples: row.codeExamplesJson,
      category: row.category,
      tags: row.expectedKeywords || undefined,
      targetPositions: row.position,
      targetLevel: row.level,
      questionType: row.questionType,
      source: row.source || undefined,
    }));

    await onConfirmImport(payloads, overwriteDuplicates);
    resetModalState();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F33]/55 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#FFFFFF] rounded-[20px] border-[1.5px] border-[#84AED1] shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#EAF3FB] border-b-[1.5px] border-[#96BADA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#1769AA] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-[18px] font-bold text-[#152B43]">
                Import Hàng Loạt Câu Hỏi Phỏng Vấn (Excel)
              </h3>
            </div>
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
              disabled={isSubmitting}
              aria-label="Đóng"
              className="p-2 rounded-lg text-[#40566D] hover:text-[#152B43] hover:bg-[#D8E8F8] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 bg-[#F5F9FD]">
          {/* Upload Dropzone */}
          {rows.length === 0 ? (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) handleFileSelected(dropped);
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
                  {isParsing ? (
                    <Loader2 className="w-7 h-7 animate-spin" />
                  ) : (
                    <Upload className="w-7 h-7" strokeWidth={2} />
                  )}
                </div>

                <div>
                  <p className="text-[15px] font-bold text-[#152B43]">
                    {isParsing
                      ? 'Đang phân tích dữ liệu file Excel...'
                      : 'Kéo thả file Excel vào đây hoặc bấm để chọn file'}
                  </p>
                  <p className="text-xs text-[#55697E] mt-1">
                    Chấp nhận file <strong>.xlsx</strong>, <strong>.xls</strong>, <strong>.csv</strong>
                  </p>
                </div>
              </div>

              {/* Schema Guide Box */}
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#D8E5F1] p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#152B43]">
                  Cấu trúc 10 cột dòng tiêu đề (Row 1) trong file Excel:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EXCEL_TEMPLATE_HEADERS.map((col) => {
                    const isReq = ['position', 'category', 'level', 'questionType', 'content'].includes(col);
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
                  • <strong>level</strong>: <code className="font-mono">INTERN</code>, <code className="font-mono">FRESHER</code> hoặc <code className="font-mono">JUNIOR</code> •{' '}
                  <strong>codeSnippet</strong>: để trống nếu không có code, hoặc chuỗi JSON mảng{' '}
                  <code className="font-mono text-[#1769AA]">{`[{"id":"code-1","language":"CSHARP","code":"..."}]`}</code> khớp với vị trí{' '}
                  <code className="font-mono text-[#1769AA]">{`{{code:code-1}}`}</code> trong <code className="font-mono">sampleAnswer</code> / <code className="font-mono">content</code>.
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
                      Tổng cộng <strong>{rows.length}</strong> dòng •{' '}
                      <strong className="text-[#1A9354]">{validRows.length} hợp lệ</strong> •{' '}
                      <strong className="text-[#DC4C4C]">{invalidRows.length} lỗi</strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Filter Tabs */}
                  <div className="inline-flex rounded-lg border border-[#CBD8E6] bg-[#F5F9FD] p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setActiveFilterTab('ALL')}
                      className={clsx(
                        'px-3 py-1 rounded-md transition cursor-pointer',
                        activeFilterTab === 'ALL'
                          ? 'bg-[#1769AA] text-[#FFFFFF]'
                          : 'text-[#40566D] hover:text-[#152B43]'
                      )}
                    >
                      Tất cả ({rows.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFilterTab('VALID')}
                      className={clsx(
                        'px-3 py-1 rounded-md transition cursor-pointer',
                        activeFilterTab === 'VALID'
                          ? 'bg-[#1A9354] text-[#FFFFFF]'
                          : 'text-[#40566D] hover:text-[#152B43]'
                      )}
                    >
                      Hợp lệ ({validRows.length})
                    </button>
                    {invalidRows.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveFilterTab('INVALID')}
                        className={clsx(
                          'px-3 py-1 rounded-md transition cursor-pointer',
                          activeFilterTab === 'INVALID'
                            ? 'bg-[#DC4C4C] text-[#FFFFFF]'
                            : 'text-[#DC4C4C] hover:bg-[#FEF2F2]'
                        )}
                      >
                        Lỗi ({invalidRows.length})
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={resetModalState}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8E5F1] bg-[#FFFFFF] hover:bg-[#FEF2F2] text-xs font-semibold text-[#DC4C4C] transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Chọn file khác</span>
                  </button>
                </div>
              </div>

              {/* Preview Table */}
              <div className="rounded-[14px] bg-[#FFFFFF] border border-[#CBD8E6] overflow-hidden">
                <div className="overflow-x-auto max-h-[46vh]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 z-10 bg-[#152B43] text-[#FFFFFF]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold w-14">Dòng</th>
                        <th className="py-2.5 px-3 font-semibold w-28">Trạng thái</th>
                        <th className="py-2.5 px-3 font-semibold w-36">Vị trí / Level</th>
                        <th className="py-2.5 px-3 font-semibold w-28">Danh mục</th>
                        <th className="py-2.5 px-3 font-semibold min-w-[260px]">Nội dung câu hỏi</th>
                        <th className="py-2.5 px-3 font-semibold w-24 text-center">Code</th>
                        <th className="py-2.5 px-3 font-semibold w-24 text-center">Xem thử</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBF1F7]">
                      {displayedRows.map((row) => {
                        const isPreviewing = previewRowNumber === row.rowNumber;
                        return (
                          <React.Fragment key={row.rowNumber}>
                            <tr
                              className={clsx(
                                'hover:bg-[#F5F9FD] transition',
                                !row.isValid && 'bg-[#FEF2F2]/60'
                              )}
                            >
                              <td className="py-2.5 px-3 font-mono font-semibold text-[#40566D]">
                                #{row.rowNumber}
                              </td>
                              <td className="py-2.5 px-3">
                                {row.isValid ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F7EE] text-[#1A9354] font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Hợp lệ</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC4C4C] font-semibold">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>Lỗi</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-[#152B43]">
                                <div className="font-semibold truncate max-w-[140px]">
                                  {row.position || '—'}
                                </div>
                                <div className="text-[11px] text-[#55697E]">
                                  {row.level || '—'} • {row.questionType}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-[#1769AA]">
                                <div>{row.category || '—'}</div>
                                {row.module_hint && (
                                  <div className="text-[10.5px] font-normal text-[#6E859C]">
                                    {row.module_hint}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-[#152B43]">
                                <div className="line-clamp-2 font-medium leading-snug">
                                  {row.content || <span className="italic text-[#DC4C4C]">Trống</span>}
                                </div>
                                {row.errors.length > 0 && (
                                  <ul className="mt-1 space-y-0.5 text-[11px] text-[#DC4C4C] font-medium">
                                    {row.errors.map((err, eIdx) => (
                                      <li key={eIdx}>• {err}</li>
                                    ))}
                                  </ul>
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
                                  onClick={() =>
                                    setPreviewRowNumber(isPreviewing ? null : row.rowNumber)
                                  }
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

                            {/* Expanded Live Render Preview */}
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
                                          Đáp án mẫu & Khung Code hiển thị:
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

          {fileError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-[12px] bg-[#FFF5D6] border border-[#DC4C4C]/40 text-xs font-medium text-[#DC4C4C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{fileError}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#FFFFFF] border-t border-[#D8E5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#40566D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={overwriteDuplicates}
              onChange={(e) => setOverwriteDuplicates(e.target.checked)}
              disabled={isSubmitting}
              className="w-4 h-4 rounded border-[#84AED1] text-[#1769AA] focus:ring-[#1769AA]"
            />
            <span>Ghi đè cập nhật nếu nội dung câu hỏi đã tồn tại trong CSDL (mặc định: bỏ qua câu trùng)</span>
          </label>

          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="ocean-outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-[10px]"
            >
              Hủy
            </Button>

            <Button
              type="button"
              variant="ocean-primary"
              isLoading={isSubmitting}
              disabled={isSubmitting || validRows.length === 0}
              onClick={handleConfirm}
              leftIcon={<Upload className="w-4 h-4" strokeWidth={2} />}
              className="h-10 px-5 text-xs sm:text-sm font-semibold rounded-[10px]"
            >
              {isSubmitting
                ? 'Đang import vào CSDL...'
                : `Import ${validRows.length} câu hỏi hợp lệ`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
