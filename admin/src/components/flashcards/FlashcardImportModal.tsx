import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CopyX,
  Download,
  Upload,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import { downloadFlashcardsXlsx } from '@/utils/flashcardTemplateUtils';

// Mô tả một lỗi validation.
interface ImportError {
  row: number;       // Lỗi nằm ở dòng Excel nào
  column: string;    // Lỗi thuộc cột nào
  message: string;   // Nội dung lỗi
}

// Một dòng Excel hợp lệ sau khi parse.
interface ImportedRow {
  row: number;             // Số dòng trong Excel
  title: string;           // Tên bộ flashcard
  topic: string;           // Chủ đề
  targetPosition: string;  // Vị trí mục tiêu
  term: string;            // Thuật ngữ
  definition: string;      // Định nghĩa
}

// Dòng bị phát hiện trùng.
interface DuplicateRow {
  row: number;
  title: string;
  topic: string;
  targetPosition: string;
  term: string;
  definition: string;
  duplicateOfRow: number;// Cho biết dòng này trùng với dòng nào trước đó.
}

// Thống kê sau khi xử lý file.
export interface FlashcardImportSummary {
  totalRows: number;               // Tổng số dòng
  validRowsCount: number;          // Bao nhiêu dòng hợp lệ
  removedDuplicatesCount: number;  // Bao nhiêu dòng trùng bị bỏ
}
// Props mà component cha truyền vào modal.
interface FlashcardImportModalProps {
  isOpen: boolean;
  onClose: () => void;// Hàm đóng modal.

  // Hàm thực hiện import.
  // Component cha sẽ quyết định gửi file tới API nào.
  onImport: (
    file: File,
    summary?: FlashcardImportSummary
  ) => Promise<void>;

  // Tên bộ flashcard mục tiêu.
  // Hiện tại component này không sử dụng prop này.
  targetSetName?: string;
}

const HEADERS = ['Tên bộ flashcard', 'Chủ đề', 'Vị trí mục tiêu', 'Thuật ngữ', 'Định nghĩa'];

export const FlashcardImportModal: React.FC<FlashcardImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [file, setFile] = useState<File | null>(null);// File Excel mà user đã chọn.
  const [rawMatrix, setRawMatrix] = useState<unknown[][] | null>(null);
  const [rows, setRows] = useState<ImportedRow[]>([]);// Các dòng hợp lệ.
  const [duplicates, setDuplicates] = useState<DuplicateRow[]>([]);// Các dòng bị trùng.
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [autoDeduplicate, setAutoDeduplicate] = useState(true);
  const [activePreviewTab, setActivePreviewTab] = useState<'VALID' | 'DUPLICATES'>('VALID');
  const [expandedGroupKeys, setExpandedGroupKeys] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);// Đang đọc/phân tích Excel.
  const [isSubmitting, setIsSubmitting] = useState(false);// Đang gửi dữ liệu import.
  const inputRef = useRef<HTMLInputElement>(null); // Tham chiếu tới <input type="file">

  const toggleGroup = (key: string) => {
    setExpandedGroupKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const reset = () => {
    setFile(null);// Xóa file đang chọn.
    setRawMatrix(null);// Xóa dữ liệu Excel đã đọc.
    setRows([]); // Xóa các dòng hợp lệ.
    setDuplicates([]); // Xóa các dòng trùng.
    setErrors([]); // Xóa lỗi.
    setActivePreviewTab('VALID'); // Chuyển về tab hợp lệ.
    setExpandedGroupKeys(new Set());
    setIsSubmitting(false);// Không còn trạng thái đang submit.
  };

  const processMatrix = (matrix: unknown[][], shouldDedup: boolean) => {
    const validationErrors: ImportError[] = [];// Tạo mảng chứa tất cả lỗi tìm được.
    const actualHeaders = (matrix[0] || []). // lấy dòng đầu tiên
      slice(0, HEADERS.length)// lấy 5 ô đầu
      .map((value) =>
        String(value).trim()// chuyển thành string + bỏ khoảng trắng
      );
    // So sánh từng header thực tế với header mong muốn.
    HEADERS.forEach((header, index) => {
      // Nếu khác thì thêm lỗi.
      if (actualHeaders[index] !== header) {
        validationErrors.push({ row: 1, column: header, message: `Header phải đúng là '${header}'` });
      }
    });
    // Nếu có lỗi header
    if (validationErrors.length > 0) {
      setRows([]); // Không có dữ liệu hợp lệ.
      setDuplicates([]); // Không có dữ liệu trùng.
      setErrors(validationErrors); // Set lỗi.
      return; // Trả về.
    }

    const parsed: ImportedRow[] = [];// Chứa các dòng hợp lệ.
    const dupList: DuplicateRow[] = [];// Chứa các dòng trùng.
    // Dùng để ghi nhớ các thuật ngữ đã xuất hiện
    // trong từng bộ flashcard.
    const termsBySet = new Map<string, { term: string; row: number }[]>();
    // matrix.slice(1) bỏ dòng header.
    // Sau đó duyệt từng dòng dữ liệu.
    matrix.slice(1).forEach((values, index) => {
      // Với mỗi dòng, lấy đúng 5 cột tương ứng HEADERS.
      const cells = HEADERS.map((_, cellIndex) => String(values[cellIndex] ?? '').trim());
      // Nếu tất cả ô đều rỗng thì bỏ qua dòng này.
      if (cells.every((value) => !value)) return;

      const [title, topic, targetPosition, term, definition] = cells;
      const rowNumber = index + 2;
      const addError = (column: string, message: string) => validationErrors.push({ row: rowNumber, column, message });

      // Validate dữ liệu
      if (!title) addError(HEADERS[0], 'Tên bộ flashcard không được để trống');
      if (title.length > 255) addError(HEADERS[0], 'Không được vượt quá 255 ký tự');
      if (topic.length > 255) addError(HEADERS[1], 'Không được vượt quá 255 ký tự');
      if (targetPosition.length > 255) addError(HEADERS[2], 'Không được vượt quá 255 ký tự');
      if (!term) addError(HEADERS[3], 'Thuật ngữ không được để trống');
      if (!definition) addError(HEADERS[4], 'Định nghĩa không được để trống');

      // tạo ID tạm đại diện cho một bộ flashcard dựa vào tên bộ + chủ đề + vị trí mục tiêu.
      const setKey = `${title}\u0000${topic}\u0000${targetPosition}`;
      // Lấy danh sách thuật ngữ đã xuất hiện trong bộ flashcard này.
      const existingList = termsBySet.get(setKey) || [];
      // Tìm thuật ngữ trùng
      const match = term ? existingList.find((item) => item.term.toLowerCase() === term.toLowerCase()) : null;

      if (match) {
        // Nếu user bật tự động lọc trùng.
        if (shouldDedup) {
          // Đưa dòng này vào danh sách duplicate.
          dupList.push({
            row: rowNumber,
            title,
            topic,
            targetPosition,
            term,
            definition,
            duplicateOfRow: match.row,// Ghi lại nó trùng với dòng nào.
          });
          return; // Dừng xử lý dòng này, không đưa vào parsed.
        } else {
          addError(HEADERS[3], `Thuật ngữ bị trùng với dòng ${match.row} trong cùng một bộ flashcard`);
        }
      }//Nếu không trùng
      else if (term) {
        // Ghi nhận thuật ngữ này đã xuất hiện.
        existingList.push({ term, row: rowNumber });
        // Cập nhật lại Map.
        termsBySet.set(setKey, existingList);
      }

      parsed.push({ row: rowNumber, title, topic, targetPosition, term, definition });
    });
    // Nếu Excel không có dữ liệu
    if (parsed.length === 0 && dupList.length === 0) {
      validationErrors.push({ row: 0, column: 'File', message: 'Không tìm thấy dòng dữ liệu' });
    }
    // Sau đó lưu toàn bộ kết quả vào state
    setRows(parsed);
    setDuplicates(dupList);
    setErrors(validationErrors);

    // Tự động mở các bộ có dòng lỗi để người dùng nhìn thấy ngay
    const errorRowSet = new Set(validationErrors.filter((e) => e.row >= 2).map((e) => e.row));
    if (errorRowSet.size > 0) {
      const keysWithErrors = new Set<string>();
      parsed.forEach((row) => {
        if (errorRowSet.has(row.row)) {
          keysWithErrors.add(`${row.title}\u0000${row.targetPosition}\u0000${row.topic}`);
        }
      });
      if (keysWithErrors.size > 0) {
        setExpandedGroupKeys(keysWithErrors);
      }
    }
  };

  // đọc Excel
  const readFile = async (selectedFile: File) => {
    setIsProcessing(true);// Bắt đầu trạng thái loading.
    setFile(selectedFile);// Lưu file user chọn.
    // Xóa kết quả của file trước.
    setRows([]);
    setDuplicates([]);
    setErrors([]);
    try {
      // Kiểm tra loại file
      const extension = selectedFile.name.split('.').pop()?.toLowerCase();
      if (extension !== 'xlsx' && extension !== 'xls') {
        setErrors([{ row: 0, column: 'File', message: 'Chỉ hỗ trợ file Excel .xlsx hoặc .xls' }]);
        return;
      }
      // Đọc file thành ArrayBuffer rồi parse bằng XLSX.
      const workbook = XLSX.read(await selectedFile.arrayBuffer(), { type: 'array' });
      // Lấy sheet đầu tiên
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      // Chuyển đổi toàn bộ sheet thành mảng 2 chiều (matrix)
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
      // Lưu dữ liệu Excel gốc để xử lý lại nếu user bật/tắt lọc trùng
      setRawMatrix(matrix);
      // Xử lý matrix
      processMatrix(matrix, autoDeduplicate);
    } catch (error: any) {
      setErrors([{ row: 0, column: 'File', message: error?.message || 'Không thể đọc file Excel' }]);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };
  // Bật/tắt tự động loại duplicate
  const handleToggleAutoDeduplicate = (checked: boolean) => {
    // Cập nhật checkbox.
    setAutoDeduplicate(checked);
    // Nếu vừa tắt lọc trùng nhưng đang đứng
    // ở tab DUPLICATES thì chuyển về VALID.
    if (!checked && activePreviewTab === 'DUPLICATES') {
      setActivePreviewTab('VALID');
    }
    // Nếu đã có Excel trong bộ nhớ,
    // xử lý lại toàn bộ dữ liệu.
    if (rawMatrix) {
      processMatrix(rawMatrix, checked);
    }
  };

  const downloadCleanedXlsx = () => {
    if (rows.length === 0) return;
    const worksheetData = [
      HEADERS,
      ...rows.map((d) => [d.title, d.topic, d.targetPosition, d.term, d.definition]),
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = [{ wch: 24 }, { wch: 18 }, { wch: 24 }, { wch: 25 }, { wch: 70 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');
    const cleanFileName = file?.name
      ? file.name.replace(/\.(xlsx|xls)$/i, '_loc_trung.xlsx')
      : 'flashcards_da_loc_trung.xlsx';
    XLSX.writeFile(workbook, cleanFileName);
  };

  const groupedSets = useMemo(() => {
    const groups: {
      key: string;
      title: string;
      targetPosition: string;
      topic: string;
      items: ImportedRow[];
    }[] = [];
    const map = new Map<string, (typeof groups)[0]>();

    rows.forEach((row) => {
      const key = `${row.title}\u0000${row.targetPosition}\u0000${row.topic}`;
      let group = map.get(key);
      if (!group) {
        group = {
          key,
          title: row.title || 'Chưa đặt tên bộ',
          targetPosition: row.targetPosition || 'ALL',
          topic: row.topic || 'Chung',
          items: [],
        };
        map.set(key, group);
        groups.push(group);
      }
      group.items.push(row);
    });

    return groups;
  }, [rows]);

  const groupedDuplicates = useMemo(() => {
    const groups: {
      key: string;
      title: string;
      targetPosition: string;
      topic: string;
      items: DuplicateRow[];
    }[] = [];
    const map = new Map<string, (typeof groups)[0]>();

    duplicates.forEach((dup) => {
      const key = `${dup.title}\u0000${dup.targetPosition}\u0000${dup.topic}`;
      let group = map.get(key);
      if (!group) {
        group = {
          key,
          title: dup.title || 'Chưa đặt tên bộ',
          targetPosition: dup.targetPosition || 'ALL',
          topic: dup.topic || 'Chung',
          items: [],
        };
        map.set(key, group);
        groups.push(group);
      }
      group.items.push(dup);
    });

    return groups;
  }, [duplicates]);

  const errorMap = useMemo(() => {
    const map = new Map<number, ImportError[]>();
    errors.forEach((err) => {
      if (err.row >= 2) {
        const list = map.get(err.row) || [];
        list.push(err);
        map.set(err.row, list);
      }
    });
    return map;
  }, [errors]);

  const fileLevelErrors = useMemo(() => {
    return errors.filter((e) => e.row === 0 || e.row === 1 || e.column === 'File');
  }, [errors]);

  const groupedCount = new Set(rows.map((row) => `${row.title}\u0000${row.topic}\u0000${row.targetPosition}`)).size;
  const canSubmit = Boolean(file && rows.length > 0 && errors.length === 0);

  const confirmImport = async () => {
    if (!file || !canSubmit) return;
    setIsSubmitting(true);
    try {
      let fileToSubmit = file;
      if (autoDeduplicate && duplicates.length > 0) {
        const worksheetData = [
          HEADERS,
          ...rows.map((d) => [d.title, d.topic, d.targetPosition, d.term, d.definition]),
        ];
        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');
        const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        fileToSubmit = new File([blob], file.name, {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
      }

      await onImport(fileToSubmit, {
        totalRows: rows.length + duplicates.length,
        validRowsCount: rows.length,
        removedDuplicatesCount: duplicates.length,
      });
      onClose();
      reset();
    } catch (error: any) {
      const backendErrors = Array.isArray(error?.data) ? error.data : [];
      setErrors(backendErrors.length > 0 ? backendErrors : [{ row: 0, column: 'File', message: error?.message || 'Import thất bại' }]);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Upload className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Tạo bộ Flashcard mới từ Excel</h2>
          </div>
          <button
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-2 overflow-y-auto p-2">

          {!file ? (
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const dropped = event.dataTransfer.files[0];
                if (dropped) void readFile(dropped);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-10 text-center hover:border-indigo-400 transition-colors"
            >
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  if (selected) void readFile(selected);
                }}
              />
              <Upload className="mb-3 h-10 w-10 text-indigo-600" />
              <p className="text-sm font-semibold text-slate-800">
                Kéo thả file vào đây hoặc <span className="text-indigo-600 underline">chọn từ máy tính</span>
              </p>
              {isProcessing && (
                <p className="mt-2 text-xs text-indigo-600 font-medium">Đang phân tích dữ liệu...</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* File Info Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{file.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                      <span>{groupedCount} bộ</span>
                      <span>•</span>
                      <span>{rows.length} flashcard hợp lệ</span>

                    </div>
                  </div>
                </div>
                <button
                  onClick={reset}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Chọn file khác
                </button>
              </div>

              {/* Deduplication Option & Clean Download */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoDeduplicate}
                    onChange={(e) => handleToggleAutoDeduplicate(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">Tự động loại bỏ các dòng trùng lặp</span>
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        Khuyên dùng
                      </span>
                    </div>
                  </div>
                </label>

                {autoDeduplicate && duplicates.length > 0 && (
                  <div className='flex flex-row items-center justify-center gap-2'>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={downloadCleanedXlsx}
                      className="flex items-center gap-1.5 text-xs bg-white shrink-0 cursor-pointer border-slate-200 hover:bg-slate-100"
                      title="Tải file Excel đã lọc trùng"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-600" />
                    </Button>
                    <span className='text-xs text-slate-500'>Tải file đã lọc</span>
                  </div>

                )}
              </div>


              {/* Table Preview Tabs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePreviewTab('VALID')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${activePreviewTab === 'VALID'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                      Dữ liệu hợp lệ ({rows.length})
                    </button>
                    {autoDeduplicate && duplicates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActivePreviewTab('DUPLICATES')}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${activePreviewTab === 'DUPLICATES'
                          ? 'bg-amber-600 text-white'
                          : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                          }`}
                      >
                        <CopyX className="h-3.5 w-3.5" />
                        <span>Dòng trùng đã bỏ qua ({duplicates.length})</span>
                      </button>
                    )}
                  </div>

                </div>

                {/* Table Data: Mỗi bộ là một bảng riêng có thể sổ xuống */}
                <div className="max-h-[350px] overflow-y-auto space-y-3 pr-1">
                  {activePreviewTab === 'VALID' ? (
                    groupedSets.map((group) => {
                      const isExpanded = expandedGroupKeys.has(group.key);
                      const groupErrors = group.items.flatMap((r) => errorMap.get(r.row) || []);
                      const hasGroupError = groupErrors.length > 0;

                      return (
                        <div
                          key={group.key}
                          className={`rounded-2xl border overflow-hidden bg-white shadow-2xs transition-all ${hasGroupError ? 'border-rose-300 ring-1 ring-rose-200' : 'border-slate-200'
                            }`}
                        >
                          {/* Header dạng nút bấm sổ xuống: Icon chevron, Tên, Badge số thẻ, Target Position, Topic */}
                          <div
                            onClick={() => toggleGroup(group.key)}
                            className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs cursor-pointer select-none transition-colors ${hasGroupError
                                ? 'bg-rose-50/90 hover:bg-rose-100/90 border-b border-rose-200'
                                : 'bg-slate-50/80 hover:bg-slate-100/80'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${hasGroupError ? 'text-rose-600' : 'text-slate-600'
                                  } ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                              />
                              <span
                                className={`font-bold text-sm truncate ${hasGroupError ? 'text-rose-950 font-extrabold' : 'text-slate-900'
                                  }`}
                                title={group.title}
                              >
                                {group.title}
                              </span>

                              {hasGroupError ? (
                                <span className="rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700 shrink-0 border border-rose-200 flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3 text-rose-600 shrink-0" />
                                  Trùng {groupErrors.length} dòng
                                </span>
                              ) : null}

                              <span className="rounded-md bg-blue-100/80 px-2 py-0.5 text-xs font-semibold text-blue-700 shrink-0">
                                {group.items.length} thẻ
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200/60">
                                {group.targetPosition}
                              </span>
                              <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/60">
                                {group.topic}
                              </span>
                            </div>
                          </div>

                          {/* Bảng của bộ này khi được sổ xuống */}
                          {isExpanded && (
                            <div className={`border-t ${hasGroupError ? 'border-rose-200' : 'border-slate-200'}`}>
                              <table className="w-full text-left text-xs">
                                <thead className={`font-semibold border-b ${hasGroupError
                                    ? 'bg-rose-50/70 text-rose-900 border-rose-200'
                                    : 'bg-slate-50/90 text-slate-700 border-slate-200'
                                  }`}>
                                  <tr>
                                    <th className="px-4 py-2.5 w-14 text-center">STT</th>
                                    <th className="px-4 py-2.5 w-1/3">Thuật ngữ</th>
                                    <th className="px-4 py-2.5">Định nghĩa</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {group.items.map((row, itemIdx) => {
                                    const rowErrors = errorMap.get(row.row) || [];
                                    const isRowError = rowErrors.length > 0;
                                    return (
                                      <tr
                                        key={`${row.row}-${itemIdx}`}
                                        className={`transition-colors ${isRowError
                                            ? 'bg-rose-50/90 hover:bg-rose-100/90 border-l-4 border-l-rose-500'
                                            : 'hover:bg-slate-50/60'
                                          }`}
                                      >
                                        <td
                                          className={`px-4 py-2.5 font-mono text-[11px] text-center ${isRowError ? 'text-rose-700 font-bold' : 'text-slate-400'
                                            }`}
                                        >
                                          {itemIdx + 1}
                                        </td>
                                        <td className="px-4 py-2.5">
                                          <div className={`font-bold ${isRowError ? 'text-rose-700 font-extrabold' : 'text-slate-900'}`}>
                                            {row.term}
                                          </div>
                                          {isRowError && (
                                            <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                              <span>{rowErrors.map((e) => e.message).join(' • ')}</span>
                                            </div>
                                          )}
                                        </td>
                                        <td
                                          className={`px-4 py-2.5 leading-relaxed ${isRowError ? 'text-rose-800' : 'text-slate-600'
                                            }`}
                                          title={row.definition}
                                        >
                                          {row.definition}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    groupedDuplicates.map((group) => {
                      const isExpanded = expandedGroupKeys.has(group.key);
                      return (
                        <div
                          key={group.key}
                          className="rounded-2xl border border-amber-200 overflow-hidden bg-white shadow-2xs transition-all"
                        >
                          {/* Header dạng nút bấm sổ xuống cho dòng trùng */}
                          <div
                            onClick={() => toggleGroup(group.key)}
                            className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 hover:bg-amber-100/60 px-4 py-3 text-xs cursor-pointer select-none transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ChevronDown
                                className={`h-4 w-4 text-amber-700 shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'
                                  }`}
                              />
                              <span className="font-bold text-slate-900 text-sm truncate" title={group.title}>
                                {group.title}
                              </span>
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 shrink-0">
                                {group.items.length} dòng trùng
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                                {group.targetPosition}
                              </span>
                              <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                {group.topic}
                              </span>
                            </div>
                          </div>

                          {/* Bảng dòng trùng khi sổ xuống */}
                          {isExpanded && (
                            <div className="border-t border-amber-200">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-amber-50 font-semibold text-amber-900 border-b border-amber-100">
                                  <tr>
                                    <th className="px-4 py-2.5 w-14 text-center">STT</th>
                                    <th className="px-4 py-2.5 w-1/3">Thuật ngữ trùng</th>
                                    <th className="px-4 py-2.5 w-36">Trạng thái</th>
                                    <th className="px-4 py-2.5">Định nghĩa</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                  {group.items.map((dup, itemIdx) => (
                                    <tr key={`${dup.row}-${itemIdx}`} className="hover:bg-amber-50/30">
                                      <td className="px-4 py-2.5 text-slate-400 font-mono text-[11px] text-center">
                                        {itemIdx + 1}
                                      </td>
                                      <td className="px-4 py-2.5 font-bold text-amber-900">
                                        {dup.term}
                                      </td>
                                      <td className="px-4 py-2.5">
                                        <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 whitespace-nowrap">
                                          Trùng dòng #{dup.duplicateOfRow}
                                        </span>
                                      </td>
                                      <td className="px-4 py-2.5 text-slate-500 leading-relaxed" title={dup.definition}>
                                        {dup.definition}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Validation Errors: chỉ hiển thị lỗi file/header nếu có, lỗi từng dòng đã được bôi đỏ trực tiếp ở bảng */}
          {fileLevelErrors.length > 0 && (
            <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <div className="flex items-center gap-2 font-bold text-rose-700">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                Lỗi đọc file:
              </div>
              <div className="space-y-1">
                {fileLevelErrors.map((error, index) => (
                  <div key={`${error.row}-${error.column}-${index}`}>
                    {error.message}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between rounded-b-2xl border-t border-slate-200 bg-slate-50/50 px-6 py-4">
          <div className="flex flex-col gap-2 p-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadFlashcardsXlsx()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
            </Button>
            <span className="font-medium text-slate-600 text-sm">
              Tải file mẫu để tạo bộ mới
            </span>
          </div>
          <Button
            variant="primary"
            onClick={() => void confirmImport()}
            disabled={!canSubmit || isSubmitting}
            className="flex items-center gap-2 cursor-pointer text-sm"
          >
            <span className="flex flex-row items-center gap-1.5">
              {isSubmitting ? 'Đang tạo bộ thẻ...' : `Xác nhận tạo bộ thẻ (${rows.length} thẻ)`}
              <ArrowRight className="h-4 w-4" />
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
};
