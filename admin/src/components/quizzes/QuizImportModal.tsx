import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  X,
  FileSpreadsheet,
  Code,
  Info,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import { QuizOptionItem, QuizQuestionDetailItem } from '@/types';

export interface ImportedQuizQuestion {
  questionText: string;
  codeSnippet?: string;
  explanation?: string;
  options: QuizOptionItem[];
  technology?: string;
  level?: string;
  isValid: boolean;
  error?: string;
}

interface QuizImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (questions: QuizQuestionDetailItem[]) => void;
  targetSetName?: string;
}

export const QuizImportModal: React.FC<QuizImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  targetSetName,
}) => {
  const [parsedQuestions, setParsedQuestions] = useState<ImportedQuizQuestion[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const sampleQuestions = [
    {
      questionText: 'Trong JavaScript, kiểu dữ liệu của `typeof null` trả về là gì?',
      optionA: "'object'",
      optionB: "'null'",
      optionC: "'undefined'",
      optionD: "'boolean'",
      correctOption: 'A',
      explanation: 'Đây là một bug lịch sử trong JavaScript từ phiên bản đầu tiên, typeof null trả về object.',
      technology: 'JavaScript',
      level: 'INTERN',
    },
    {
      questionText: 'Interface nào trong Java Collections đảm bảo các phần tử được sắp xếp theo thứ tự tự nhiên?',
      optionA: 'SortedSet',
      optionB: 'HashSet',
      optionC: 'ArrayList',
      optionD: 'Vector',
      correctOption: 'A',
      explanation: 'SortedSet (được triển khai bởi TreeSet) đảm bảo các phần tử duy nhất và có thứ tự sắp xếp.',
      technology: 'Java',
      level: 'JUNIOR',
    },
    {
      questionText: 'Hook nào trong React dùng để lưu trữ giá trị có thể thay đổi mà không gây re-render component?',
      optionA: 'useRef',
      optionB: 'useState',
      optionC: 'useMemo',
      optionD: 'useCallback',
      correctOption: 'A',
      explanation: 'useRef trả về một object ref với thuộc tính .current có thể thay đổi giá trị mà không kích hoạt re-render.',
      technology: 'React',
      level: 'FRESHER',
    },
  ];

  // ==========================================
  // TEMPLATES DOWNLOAD GENERATORS
  // ==========================================
  const downloadCsvTemplate = () => {
    const headers =
      'questionText,optionA,optionB,optionC,optionD,correctOption,explanation,technology,level\n';
    const rows = sampleQuestions
      .map(
        (q) =>
          `"${q.questionText.replace(/"/g, '""')}","${q.optionA}","${q.optionB}","${q.optionC}","${q.optionD}","${q.correctOption}","${q.explanation.replace(/"/g, '""')}","${q.technology}","${q.level}"`
      )
      .join('\n');
    const csvContent = '\uFEFF' + headers + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'quiz_questions_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadXlsxTemplate = () => {
    const wsData = [
      [
        'questionText',
        'optionA',
        'optionB',
        'optionC',
        'optionD',
        'correctOption',
        'explanation',
        'technology',
        'level',
      ],
      ...sampleQuestions.map((q) => [
        q.questionText,
        q.optionA,
        q.optionB,
        q.optionC,
        q.optionD,
        q.correctOption,
        q.explanation,
        q.technology,
        q.level,
      ]),
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Questions');
    XLSX.writeFile(wb, 'quiz_questions_template.xlsx');
  };

  const downloadJsonTemplate = () => {
    const jsonData = [
      {
        questionText: 'Trong JavaScript, kiểu dữ liệu của `typeof null` trả về là gì?',
        options: [
          { content: "'object'", isCorrect: true },
          { content: "'null'", isCorrect: false },
          { content: "'undefined'", isCorrect: false },
          { content: "'boolean'", isCorrect: false },
        ],
        explanation: 'Đây là một bug lịch sử trong JS từ phiên bản đầu tiên.',
        technology: 'JavaScript',
        level: 'INTERN',
      },
      {
        questionText: 'Interface nào trong Java Collections đảm bảo các phần tử được sắp xếp?',
        options: [
          { content: 'SortedSet', isCorrect: true },
          { content: 'HashSet', isCorrect: false },
          { content: 'ArrayList', isCorrect: false },
          { content: 'Vector', isCorrect: false },
        ],
        explanation: 'SortedSet (như TreeSet) duy trì thứ tự sắp xếp.',
        technology: 'Java',
        level: 'JUNIOR',
      },
    ];

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'quiz_questions_template.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ==========================================
  // FILE PARSING LOGIC
  // ==========================================
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMessage(null);
    setIsProcessing(true);

    const ext = file.name.split('.').pop()?.toLowerCase();

    if (ext === 'json') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const json = JSON.parse(content);
          parseJsonData(json);
        } catch (err: any) {
          setErrorMessage('File JSON không hợp lệ: ' + err.message);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsText(file);
    } else if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          parseCsvData(content);
        } catch (err: any) {
          setErrorMessage('Lỗi khi đọc file CSV: ' + err.message);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsText(file);
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
          parseSheetData(json);
        } catch (err: any) {
          setErrorMessage('Lỗi khi đọc file Excel: ' + err.message);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setErrorMessage('Định dạng file không được hỗ trợ. Vui lòng chọn .xlsx, .csv hoặc .json');
      setIsProcessing(false);
    }
  };

  const parseJsonData = (json: any) => {
    const items = Array.isArray(json) ? json : [json];
    const parsed: ImportedQuizQuestion[] = items.map((item) => {
      const qText = item.questionText || item.question || item.content || '';
      const opts = item.options || [];
      const exp = item.explanation || item.answerDetail || item.answerSummary || '';
      const tech = item.technology || item.topic || 'General';
      const lvl = item.level || 'INTERN';

      let optionsList: QuizOptionItem[] = [];
      if (Array.isArray(opts)) {
        optionsList = opts.map((opt: any, i: number) => {
          if (typeof opt === 'string') {
            return {
              content: opt,
              isCorrect: (item.correctOptionIndex === i || item.correctOption === ['A','B','C','D'][i]),
              orderIndex: i + 1,
            };
          }
          return {
            content: opt.content || '',
            isCorrect: !!opt.isCorrect,
            orderIndex: i + 1,
          };
        });
      }

      const isValid = !!qText.trim() && optionsList.length >= 2 && optionsList.some((o) => o.isCorrect);
      return {
        questionText: qText,
        options: optionsList,
        explanation: exp,
        technology: tech,
        level: lvl,
        isValid,
        error: !isValid ? 'Thiếu nội dung câu hỏi hoặc thiếu đáp án đúng' : undefined,
      };
    });

    setParsedQuestions(parsed);
  };

  const parseSheetData = (rows: any[][]) => {
    if (rows.length < 2) {
      setErrorMessage('File Excel không chứa dữ liệu câu hỏi.');
      return;
    }

    const headers = rows[0].map((h: any) => String(h || '').toLowerCase().trim());
    const qTextIdx = headers.findIndex((h) => h.includes('question') || h.includes('cauhoi') || h.includes('content'));
    const optAIdx = headers.findIndex((h) => h.includes('optiona') || h.includes('a'));
    const optBIdx = headers.findIndex((h) => h.includes('optionb') || h.includes('b'));
    const optCIdx = headers.findIndex((h) => h.includes('optionc') || h.includes('c'));
    const optDIdx = headers.findIndex((h) => h.includes('optiond') || h.includes('d'));
    const correctIdx = headers.findIndex((h) => h.includes('correct') || h.includes('dapan'));
    const expIdx = headers.findIndex((h) => h.includes('explanation') || h.includes('giaithich'));
    const techIdx = headers.findIndex((h) => h.includes('tech') || h.includes('topic'));
    const lvlIdx = headers.findIndex((h) => h.includes('level') || h.includes('capbac'));

    const parsed: ImportedQuizQuestion[] = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const qText = String(row[qTextIdx >= 0 ? qTextIdx : 0] || '').trim();
      if (!qText) continue;

      const optA = String(row[optAIdx >= 0 ? optAIdx : 1] || '').trim();
      const optB = String(row[optBIdx >= 0 ? optBIdx : 2] || '').trim();
      const optC = String(row[optCIdx >= 0 ? optCIdx : 3] || '').trim();
      const optD = String(row[optDIdx >= 0 ? optDIdx : 4] || '').trim();
      const correctVal = String(row[correctIdx >= 0 ? correctIdx : 5] || 'A').toUpperCase().trim();
      const exp = String(row[expIdx >= 0 ? expIdx : 6] || '').trim();
      const tech = String(row[techIdx >= 0 ? techIdx : 7] || 'JavaScript').trim();
      const lvl = String(row[lvlIdx >= 0 ? lvlIdx : 8] || 'INTERN').trim();

      const options: QuizOptionItem[] = [
        { content: optA, isCorrect: correctVal === 'A' || correctVal === '1', orderIndex: 1 },
        { content: optB, isCorrect: correctVal === 'B' || correctVal === '2', orderIndex: 2 },
        { content: optC, isCorrect: correctVal === 'C' || correctVal === '3', orderIndex: 3 },
        { content: optD, isCorrect: correctVal === 'D' || correctVal === '4', orderIndex: 4 },
      ].filter((o) => o.content.length > 0);

      const isValid = options.length >= 2 && options.some((o) => o.isCorrect);

      parsed.push({
        questionText: qText,
        options,
        explanation: exp,
        technology: tech,
        level: lvl,
        isValid,
        error: !isValid ? 'Cần ít nhất 2 phương án và chọn đúng đáp án' : undefined,
      });
    }

    setParsedQuestions(parsed);
  };

  const parseCsvData = (csvText: string) => {
    const workbook = XLSX.read(csvText, { type: 'string' });
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 }) as any[][];
    parseSheetData(rows);
  };

  const handleConfirmImport = () => {
    const valid = parsedQuestions.filter((q) => q.isValid);
    if (valid.length === 0) {
      setErrorMessage('Không có câu hỏi hợp lệ nào để nhập.');
      return;
    }

    const payload: QuizQuestionDetailItem[] = valid.map((q, idx) => ({
      questionText: q.questionText,
      options: q.options,
      explanation: q.explanation,
      technology: q.technology,
      level: q.level,
      orderIndex: idx + 1,
      questionType: 'SINGLE_CHOICE',
    }));

    onImport(payload);
    onClose();
  };

  const validCount = parsedQuestions.filter((q) => q.isValid).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 shadow-2xs">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Nhập Ngân Hàng Câu Hỏi Trắc Nghiệm Từ File
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {targetSetName
                  ? `Đang nhập câu hỏi vào bộ đề: "${targetSetName}"`
                  : 'Nhập câu hỏi hàng loạt từ Excel (.xlsx), CSV hoặc JSON'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 1. Template Download Section */}
          <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-purple-600 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Tải file mẫu chuẩn</h4>
                <p className="text-[11px] text-slate-500">
                  Sử dụng mẫu chuẩn có sẵn 4 phương án A-D để nhập liệu chính xác nhất
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadXlsxTemplate}
                className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={downloadCsvTemplate}
                className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> CSV
              </button>
              <button
                type="button"
                onClick={downloadJsonTemplate}
                className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <Code className="w-3.5 h-3.5" /> JSON
              </button>
            </div>
          </div>

          {/* 2. Drag & Drop Upload Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="p-8 border-2 border-dashed border-slate-300 hover:border-purple-500 rounded-3xl bg-slate-50/60 hover:bg-purple-50/30 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all text-center group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xlsx,.xls,.csv,.json"
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-white text-purple-600 border border-slate-200 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                {fileName ? fileName : 'Kéo thả file vào đây hoặc bấm để chọn'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Hỗ trợ định dạng Excel (.xlsx, .xls), CSV UTF-8 hoặc JSON
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 3. Preview Parsed Questions */}
          {parsedQuestions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Xem trước dữ liệu ({validCount}/{parsedQuestions.length} câu hợp lệ)
                </h4>
              </div>

              <div className="max-h-64 overflow-y-auto rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {parsedQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 text-xs flex items-start justify-between gap-3 ${
                      q.isValid ? 'bg-white' : 'bg-rose-50/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          #{idx + 1}. {q.questionText}
                        </span>
                        {q.technology && (
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-bold">
                            {q.technology}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                        {q.options.map((opt, oIdx) => (
                          <span
                            key={oIdx}
                            className={`px-2 py-0.5 rounded-md ${
                              opt.isCorrect
                                ? 'bg-emerald-100 text-emerald-800 font-bold'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {['A', 'B', 'C', 'D'][oIdx]}. {opt.content}
                          </span>
                        ))}
                      </div>
                    </div>

                    {!q.isValid && (
                      <span className="px-2 py-1 rounded-lg bg-rose-100 text-rose-700 text-[10px] font-bold shrink-0">
                        {q.error || 'Lỗi'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            {parsedQuestions.length > 0 && (
              <>
                Sẵn sàng nhập: <strong>{validCount}</strong> câu hỏi
              </>
            )}
          </span>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold"
            >
              Hủy bỏ
            </Button>

            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmImport}
              disabled={validCount === 0 || isProcessing}
              className="bg-purple-600 hover:bg-purple-700 text-xs font-bold shadow-md shadow-purple-500/20"
            >
              Nhập {validCount > 0 ? `(${validCount}) Câu Hỏi` : ''}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
