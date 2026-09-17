import React, { useRef, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Download, Info, Upload, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import { downloadFlashcardsXlsx } from '@/utils/flashcardTemplateUtils';

interface ImportError {
  row: number;
  column: string;
  message: string;
}

interface ImportedRow {
  row: number;
  title: string;
  topic: string;
  targetPosition: string;
  term: string;
  definition: string;
}

interface FlashcardImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (file: File) => Promise<void>;
  targetSetName?: string;
}

const HEADERS = ['Tên bộ flashcard', 'Chủ đề', 'Vị trí mục tiêu', 'Thuật ngữ', 'Định nghĩa'];

export const FlashcardImportModal: React.FC<FlashcardImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ImportedRow[]>([]);
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const reset = () => {
    setFile(null);
    setRows([]);
    setErrors([]);
    setIsSubmitting(false);
  };

  const readFile = async (selectedFile: File) => {
    setIsProcessing(true);
    setFile(selectedFile);
    setRows([]);
    setErrors([]);
    try {
      const extension = selectedFile.name.split('.').pop()?.toLowerCase();
      if (extension !== 'xlsx' && extension !== 'xls') {
        setErrors([{ row: 0, column: 'File', message: 'Chỉ hỗ trợ file Excel .xlsx hoặc .xls' }]);
        return;
      }
      const workbook = XLSX.read(await selectedFile.arrayBuffer(), { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
      const validationErrors: ImportError[] = [];
      const actualHeaders = (matrix[0] || []).slice(0, HEADERS.length).map((value) => String(value).trim());
      HEADERS.forEach((header, index) => {
        if (actualHeaders[index] !== header) validationErrors.push({ row: 1, column: header, message: `Header phải đúng là '${header}'` });
      });
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }
      const parsed: ImportedRow[] = [];
      const termsBySet = new Map<string, Set<string>>();
      matrix.slice(1).forEach((values, index) => {
        const cells = HEADERS.map((_, cellIndex) => String(values[cellIndex] ?? '').trim());
        if (cells.every((value) => !value)) return;
        const [title, topic, targetPosition, term, definition] = cells;
        const rowNumber = index + 2;
        const addError = (column: string, message: string) => validationErrors.push({ row: rowNumber, column, message });
        if (!title) addError(HEADERS[0], 'Tên bộ flashcard không được để trống');
        if (title.length > 255) addError(HEADERS[0], 'Không được vượt quá 255 ký tự');
        if (topic.length > 255) addError(HEADERS[1], 'Không được vượt quá 255 ký tự');
        if (targetPosition.length > 255) addError(HEADERS[2], 'Không được vượt quá 255 ký tự');
        if (!term) addError(HEADERS[3], 'Thuật ngữ không được để trống');
        if (!definition) addError(HEADERS[4], 'Định nghĩa không được để trống');
        const setKey = `${title}\u0000${topic}\u0000${targetPosition}`;
        const terms = termsBySet.get(setKey) || new Set<string>();
        if (term && terms.has(term.toLowerCase())) addError(HEADERS[3], 'Thuật ngữ bị trùng trong cùng một bộ flashcard');
        terms.add(term.toLowerCase());
        termsBySet.set(setKey, terms);
        parsed.push({ row: rowNumber, title, topic, targetPosition, term, definition });
      });
      if (parsed.length === 0) validationErrors.push({ row: 0, column: 'File', message: 'Không tìm thấy dòng dữ liệu' });
      setRows(parsed);
      setErrors(validationErrors);
    } catch (error: any) {
      setErrors([{ row: 0, column: 'File', message: error?.message || 'Không thể đọc file Excel' }]);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const groupedCount = new Set(rows.map((row) => `${row.title}\u0000${row.topic}\u0000${row.targetPosition}`)).size;
  const canSubmit = Boolean(file && rows.length > 0 && errors.length === 0);

  const confirmImport = async () => {
    if (!file || !canSubmit) return;
    setIsSubmitting(true);
    try {
      await onImport(file);
      onClose();
      reset();
    } catch (error: any) {
      const backendErrors = Array.isArray(error?.data) ? error.data : [];
      setErrors(backendErrors.length > 0 ? backendErrors : [{ row: 0, column: 'File', message: error?.message || 'Import thất bại' }]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Upload className="h-5 w-5" />
                </div>
            <div>
                <h2 className="text-lg font-bold text-slate-900">Import Flashcard từ Excel</h2>
                <p className="text-xs text-slate-500">Tạo một hoặc nhiều bộ flashcard từ file .xlsx hoặc .xls</p>
            </div>
        </div>
        <button onClick={() => { reset(); onClose(); }} 
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
        </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="flex flex-col gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
                <Info className="h-5 w-5 shrink-0 text-indigo-600" />
                <div className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Dùng đúng file mẫu</span>
                    <p className="mt-0.5 text-slate-500">
                        Gồm các cột: Tên bộ flashcard, Chủ đề, Vị trí mục tiêu, Thuật ngữ, Định nghĩa.</p>
                </div>
            </div>

            <Button 
                variant="outline" 
                onClick={() => downloadFlashcardsXlsx()} 
                className="flex items-center gap-2 px-4"
                >
                    <span className='flex flex-row gap-2'>Mẫu <Download className="h-4 w-4 shrink-0" /></span>
                
                </Button>
            </div>
          {!file ? <div onClick={() => inputRef.current?.click()} 
                        onDragOver={(event) => event.preventDefault()} 
                        onDrop={(event) => { event.preventDefault(); 
                        const dropped = event.dataTransfer.files[0]; 
                        if (dropped) void readFile(dropped); }} 
                        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-10 text-center hover:border-indigo-400">
                            <input ref={inputRef} 
                                    type="file" 
                                    accept=".xlsx,.xls" 
                                    className="hidden" 
                                    onChange={(event) => { 
                                        const selected = event.target.files?.[0]; 
                                        if (selected) void readFile(selected); }} />
                                        <Upload className="mb-3 h-10 w-10 text-indigo-600" />
                                        <p className="text-sm font-semibold text-slate-800">
                                            Kéo thả file vào đây hoặc <span className="text-indigo-600 underline">chọn từ máy tính</span>
                                        </p>
                                        {isProcessing && <p className="mt-2 text-xs text-indigo-600">
                                            Đang phân tích file...</p>}
                                        </div> : <div className="space-y-4">
                                            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{file.name}</p>
                                                        <p className="text-xs text-slate-500">
                                                            {groupedCount} bộ, {rows.length} flashcard
                                                         </p>
                                                    </div>
                                                </div>
                                                <button onClick={reset} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                                                    Chọn file khác
                                                </button>
                                            </div>
                                            <div className="max-h-[300px] overflow-auto rounded-xl border border-slate-200">
                                                <table className="w-full text-left text-xs">
                                                    <thead className="sticky top-0 bg-slate-100 font-semibold text-slate-700">
                                                        <tr>
                                                            <th className="px-3 py-2">Dòng</th>
                                                            <th className="px-3 py-2">Bộ flashcard</th>
                                                            <th className="px-3 py-2">Thuật ngữ</th>
                                                            <th className="px-3 py-2">Định nghĩa</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">{rows.map((row) => 
                                                        <tr key={row.row}>
                                                            <td className="px-3 py-2 text-slate-400">{row.row}</td>
                                                            <td className="px-3 py-2 font-semibold text-slate-900">{row.title}</td>
                                                            <td className="px-3 py-2">{row.term}</td>
                                                            <td className="max-w-md truncate px-3 py-2 text-slate-600">{row.definition}</td>
                                                            </tr>)}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>}
          {errors.length > 0 && 
          <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4 text-rose-600" />File có {errors.length} lỗi, không thể xác nhận import
            </div>
            {errors.map(
                (error, index) => <div key={`${error.row}-${error.column}-${index}`}>Dòng {error.row || '-'} | {error.column}: {error.message}</div>)}</div>}
        </div>
        <div className="flex items-center justify-between rounded-b-2xl border-t border-slate-200 bg-slate-50/50 px-6 py-4"><Button variant="outline" onClick={() => { reset(); onClose(); }}>Hủy</Button><Button variant="primary" onClick={() => void confirmImport()} disabled={!canSubmit || isSubmitting} className="flex items-center gap-2"><span className='flex flex-row'>{isSubmitting ? 'Đang import...' : 'Xác nhận'}<ArrowRight className="h-4 w-4" /></span></Button></div>
      </div>
    </div>
  );
};
