import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
  FileSpreadsheet,
  Code,
  ArrowRight,
  Info,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';

export interface ImportedCard {
  term: string;
  definition: string;
  isValid: boolean;
  error?: string;
}

interface FlashcardImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (cards: { term: string; definition: string }[]) => void;
  targetSetName?: string;
  minCardsRequired?: number;
}

export const FlashcardImportModal: React.FC<FlashcardImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  targetSetName,
  minCardsRequired = 0,
}) => {
  const [parsedCards, setParsedCards] = useState<ImportedCard[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'csv' | 'xlsx' | 'json' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Sample data for templates
  const sampleData = [
    {
      term: 'Dependency Injection',
      definition: 'Một design pattern trong đó các dependencies được inject từ bên ngoài vào object thay vì object tự khởi tạo chúng.',
    },
    {
      term: 'RESTful API',
      definition: 'Kiến trúc API tuân thủ các nguyên tắc REST: stateless, client-server, cacheable, uniform interface.',
    },
    {
      term: 'Index trong RDBMS',
      definition: 'Cấu trúc dữ liệu (thường là B-Tree) giúp tăng tốc độ tìm kiếm và truy vấn dữ liệu trong bảng.',
    },
    {
      term: 'Event Loop trong Node.js',
      definition: 'Cơ chế xử lý bất đồng bộ non-blocking I/O trong JavaScript bằng single-thread call stack và event queue.',
    },
    {
      term: 'ACID trong Database',
      definition: '4 thuộc tính đảm bảo giao dịch tin cậy: Atomicity (Nguyên tử), Consistency (Nhất quán), Isolation (Cô lập), Durability (Bền vững).',
    },
    {
      term: 'JWT (JSON Web Token)',
      definition: 'Chuẩn mở nhỏ gọn và độc lập dùng để truyền thông tin an toàn giữa các bên dưới dạng JSON object có chữ ký số.',
    },
  ];

  // ==========================================
  // TEMPLATE DOWNLOAD GENERATORS
  // ==========================================

  const downloadCsvTemplate = () => {
    // Include UTF-8 BOM (\uFEFF) so Excel opens Vietnamese characters correctly
    const headers = 'term,definition\n';
    const rows = sampleData
      .map(
        (item) =>
          `"${item.term.replace(/"/g, '""')}","${item.definition.replace(/"/g, '""')}"`
      )
      .join('\n');
    const csvContent = '\uFEFF' + headers + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'flashcards_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowTemplateMenu(false);
  };

  const downloadXlsxTemplate = () => {
    const worksheetData = [
      ['term', 'definition'],
      ...sampleData.map((d) => [d.term, d.definition]),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths
    worksheet['!cols'] = [{ wch: 25 }, { wch: 70 }];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');

    XLSX.writeFile(workbook, 'flashcards_template.xlsx');
    setShowTemplateMenu(false);
  };

  const downloadJsonTemplate = () => {
    const jsonContent = JSON.stringify(sampleData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'flashcards_template.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowTemplateMenu(false);
  };

  // ==========================================
  // FILE PARSING LOGIC
  // ==========================================

  const normalizeKey = (key: string): string => {
    const clean = key.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (['term', 'thuatngu', 'question', 'cauhoi', 'front', 'ten', 'tu'].includes(clean)) {
      return 'term';
    }
    if (['definition', 'dinhnghia', 'answer', 'cautraloi', 'back', 'giaithich', 'nghia'].includes(clean)) {
      return 'definition';
    }
    return key;
  };

  const parseRawCards = (rawItems: any[]): ImportedCard[] => {
    return rawItems.map((raw) => {
      let term = '';
      let definition = '';

      if (typeof raw === 'object' && raw !== null) {
        // Try normalized keys
        for (const [k, v] of Object.entries(raw)) {
          const norm = normalizeKey(k);
          if (norm === 'term' && !term) term = String(v ?? '').trim();
          if (norm === 'definition' && !definition) definition = String(v ?? '').trim();
        }

        // Fallback: take first 2 fields
        if (!term && !definition) {
          const values = Object.values(raw).map((v) => String(v ?? '').trim());
          if (values.length >= 2) {
            term = values[0];
            definition = values[1];
          }
        }
      }

      const isValid = Boolean(term && definition);
      let error: string | undefined;
      if (!term && !definition) error = 'Dòng trống dữ liệu';
      else if (!term) error = 'Thiếu thuật ngữ (term)';
      else if (!definition) error = 'Thiếu định nghĩa (definition)';

      return { term, definition, isValid, error };
    });
  };

  const parseCsvText = (text: string): ImportedCard[] => {
    // Simple CSV parser supporting quotes
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('File CSV cần tối thiểu 1 dòng tiêu đề và 1 dòng dữ liệu.');
    }

    // Split line respecting quotes
    const parseLine = (line: string): string[] => {
      const result: string[] = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === ',' && !inQuotes) {
          result.push(cur.trim());
          cur = '';
        } else {
          cur += char;
        }
      }
      result.push(cur.trim());
      return result;
    };

    const headers = parseLine(lines[0]);
    const rawList: Record<string, string>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = parseLine(lines[i]);
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] || '';
      });
      rawList.push(obj);
    }

    return parseRawCards(rawList);
  };

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setErrorMessage(null);
    setFileName(file.name);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase();

      if (extension === 'csv') {
        setFileType('csv');
        const text = await file.text();
        const parsed = parseCsvText(text);
        if (parsed.length === 0) throw new Error('Không tìm thấy thẻ flashcard nào trong file CSV.');
        setParsedCards(parsed);
      } else if (extension === 'xlsx' || extension === 'xls') {
        setFileType('xlsx');
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error('File Excel không có sheet nào.');
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        if (!json || json.length === 0) {
          throw new Error('Sheet Excel không có dữ liệu.');
        }
        const parsed = parseRawCards(json);
        setParsedCards(parsed);
      } else if (extension === 'json') {
        setFileType('json');
        const text = await file.text();
        const json = JSON.parse(text);
        const list = Array.isArray(json) ? json : (json.cards || json.items || []);
        if (!Array.isArray(list) || list.length === 0) {
          throw new Error('File JSON phải chứa mảng các thẻ: [{"term": "...", "definition": "..."}].');
        }
        const parsed = parseRawCards(list);
        setParsedCards(parsed);
      } else {
        throw new Error('Định dạng file không hỗ trợ. Vui lòng chọn .csv, .xlsx, .xls hoặc .json');
      }
    } catch (err: any) {
      console.error('Import error:', err);
      setErrorMessage(err.message || 'Lỗi khi đọc file. Vui lòng kiểm tra lại cấu trúc file.');
      setParsedCards([]);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const validCards = parsedCards.filter((c) => c.isValid);
  const invalidCards = parsedCards.filter((c) => !c.isValid);

  const handleConfirmImport = () => {
    if (validCards.length === 0) return;
    onImport(validCards.map((c) => ({ term: c.term, definition: c.definition })));
    onClose();
  };

  const resetUpload = () => {
    setParsedCards([]);
    setFileName(null);
    setFileType(null);
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Import Thẻ Flashcard
              </h2>
              <p className="text-xs text-slate-500">
                Hỗ trợ định dạng CSV, Excel (.xlsx, .xls) và JSON
                {targetSetName && (
                  <span className="ml-1 text-indigo-600 font-medium">
                    vào bộ "{targetSetName}"
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Template Download Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
            <div className="flex items-center gap-2.5">
              <Info className="h-5 w-5 text-indigo-600 shrink-0" />
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Chưa có file mẫu?</span>
                <p className="text-slate-500 mt-0.5">Tải file mẫu chuẩn với các cột: <code className="bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-indigo-700 font-mono text-[11px]">term</code> và <code className="bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-indigo-700 font-mono text-[11px]">definition</code>.</p>
              </div>
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowTemplateMenu(!showTemplateMenu)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs hover:bg-indigo-50 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Tải file mẫu template
              </button>

              {showTemplateMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-20">
                  <button
                    onClick={downloadXlsxTemplate}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    File Excel (.xlsx)
                  </button>
                  <button
                    onClick={downloadCsvTemplate}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition"
                  >
                    <FileText className="h-4 w-4 text-blue-600" />
                    File CSV (.csv)
                  </button>
                  <button
                    onClick={downloadJsonTemplate}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition"
                  >
                    <Code className="h-4 w-4 text-amber-600" />
                    File JSON (.json)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Upload Dropzone */}
          {parsedCards.length === 0 ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/20 cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv, .xlsx, .xls, .json"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-md text-indigo-600 mb-3">
                <Upload className="h-7 w-7" />
              </div>

              <p className="text-sm font-semibold text-slate-800">
                Kéo thả file vào đây hoặc <span className="text-indigo-600 underline">chọn từ máy tính</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Hỗ trợ định dạng .CSV, .XLSX, .XLS, .JSON (Tối đa 5MB)
              </p>

              {isProcessing && (
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                  Đang phân tích cấu trúc file...
                </div>
              )}
            </div>
          ) : (
            /* Parsed Preview Section */
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{fileName}</p>
                      {fileType && (
                        <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 uppercase">
                          {fileType}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Tìm thấy <span className="font-semibold text-emerald-600">{validCards.length} thẻ hợp lệ</span>
                      {invalidCards.length > 0 && (
                        <span className="text-amber-600 font-semibold ml-1">
                          ({invalidCards.length} lỗi bỏ qua)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  onClick={resetUpload}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Chọn file khác
                </button>
              </div>

              {minCardsRequired > 0 && validCards.length < minCardsRequired && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    Bộ thẻ yêu cầu tối thiểu <strong>{minCardsRequired} thẻ</strong>. File hiện có <strong>{validCards.length} thẻ hợp lệ</strong>.
                  </span>
                </div>
              )}

              {/* Table Preview */}
              <div className="max-h-[300px] overflow-y-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 text-slate-700 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="px-3 py-2.5 w-12 text-center">#</th>
                      <th className="px-3 py-2.5 w-44">Thuật ngữ (Term)</th>
                      <th className="px-3 py-2.5">Định nghĩa (Definition)</th>
                      <th className="px-3 py-2.5 w-24 text-center">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {parsedCards.map((card, idx) => (
                      <tr
                        key={idx}
                        className={card.isValid ? 'hover:bg-slate-50/80' : 'bg-rose-50/40 text-rose-800'}
                      >
                        <td className="px-3 py-2 text-center text-slate-400 font-mono">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2 font-bold text-slate-900">
                          {card.term ? <InlineCodeText text={card.term} /> : <span className="italic text-rose-500">(Thiếu)</span>}
                        </td>
                        <td className="px-3 py-2 text-slate-600 max-w-md truncate">
                          {card.definition ? <InlineCodeText text={card.definition} /> : <span className="italic text-rose-500">(Thiếu)</span>}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {card.isValid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              Hợp lệ
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700" title={card.error}>
                              Lỗi
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/50 px-6 py-4 rounded-b-2xl">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>

          <Button
            variant="primary"
            onClick={handleConfirmImport}
            disabled={validCards.length === 0}
            className="flex items-center gap-2"
          >
            <span>Nhập {validCards.length > 0 ? `${validCards.length} thẻ` : 'thẻ'}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
