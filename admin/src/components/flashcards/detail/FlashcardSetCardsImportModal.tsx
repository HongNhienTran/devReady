import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Info,
  Layers,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/Button';
import {
  downloadSetCardsTemplateXlsx,
  downloadSetCardsTemplateCsv,
} from '@/utils/flashcardTemplateUtils';

interface TableCardItem {
  id: string;
  rowNumber: number;
  term: string;
  definition: string;
  displayTerm: string;
  displayDefinition: string;
  isValid: boolean;
  statusText: string;
  errorType?: 'DUPLICATE' | 'MISSING_TERM' | 'MISSING_DEF' | 'GENERAL';
}

export interface FlashcardSetCardsImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetSetName?: string;
  onAddCards: (cards: { term: string; definition: string }[]) => void;
}

export const FlashcardSetCardsImportModal: React.FC<FlashcardSetCardsImportModalProps> = ({
  isOpen,
  onClose,
  targetSetName,
  onAddCards,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<TableCardItem[]>([]);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const reset = () => {
    setFile(null);
    setItems([]);
    setSelectedRowIds(new Set());
    setGeneralError(null);
  };

  const processMatrix = (matrix: unknown[][]) => {
    if (!matrix || matrix.length < 2) {
      setItems([]);
      setSelectedRowIds(new Set());
      setGeneralError('File không có dữ liệu hoặc chỉ có dòng tiêu đề.');
      return;
    }

    const rawHeaders = (matrix[0] || []).map((v) => String(v ?? '').trim().toLowerCase());

    // Xác định cột Thuật ngữ & Định nghĩa
    let termColIdx = -1;
    let defColIdx = -1;

    // 1. Nhận diện theo tên cột
    rawHeaders.forEach((header, idx) => {
      if (['thuật ngữ', 'thuat ngu', 'term', 'câu hỏi', 'cau hoi', 'front'].includes(header)) {
        termColIdx = idx;
      }
      if (['định nghĩa', 'dinh nghia', 'definition', 'câu trả lời', 'cau tra loi', 'back'].includes(header)) {
        defColIdx = idx;
      }
    });

    // 2. Nếu file 5 cột chuẩn ('Tên bộ flashcard', 'Chủ đề', 'Vị trí mục tiêu', 'Thuật ngữ', 'Định nghĩa')
    if (termColIdx === -1 && defColIdx === -1 && rawHeaders.length >= 5) {
      termColIdx = 3;
      defColIdx = 4;
    }

    // 3. Nếu là file 2 cột cơ bản
    if (termColIdx === -1 && defColIdx === -1 && rawHeaders.length === 2) {
      termColIdx = 0;
      defColIdx = 1;
    }

    if (termColIdx === -1 || defColIdx === -1) {
      setItems([]);
      setSelectedRowIds(new Set());
      setGeneralError('Không tìm thấy cột "Thuật ngữ" và "Định nghĩa" trong file.');
      return;
    }

    const parsedItems: TableCardItem[] = [];
    const seenTerms = new Map<string, { row: number; term: string }>();

    matrix.slice(1).forEach((values, index) => {
      const rowNumber = index + 1;
      const termVal = String(values[termColIdx] ?? '').trim();
      const defVal = String(values[defColIdx] ?? '').trim();

      // Bỏ qua dòng trống hoàn toàn
      if (!termVal && !defVal) return;

      const id = `row-${rowNumber}`;

      // Trường hợp 1: Thiếu cả thuật ngữ lẫn định nghĩa
      if (!termVal && !defVal) {
        return;
      }

      // Trường hợp 2: Thiếu thuật ngữ
      if (!termVal) {
        parsedItems.push({
          id,
          rowNumber,
          term: '',
          definition: defVal,
          displayTerm: 'Thuật ngữ thiếu',
          displayDefinition: 'Thuật ngữ để trống.',
          isValid: false,
          statusText: 'Thiếu thông tin',
          errorType: 'MISSING_TERM',
        });
        return;
      }

      // Trường hợp 3: Thiếu định nghĩa
      if (!defVal) {
        parsedItems.push({
          id,
          rowNumber,
          term: termVal,
          definition: '',
          displayTerm: termVal,
          displayDefinition: 'Định nghĩa để trống.',
          isValid: false,
          statusText: 'Thiếu thông tin',
          errorType: 'MISSING_DEF',
        });
        return;
      }

      // Trường hợp 4: Thuật ngữ trùng lặp
      const lower = termVal.toLowerCase();
      if (seenTerms.has(lower)) {
        const original = seenTerms.get(lower)!;
        parsedItems.push({
          id,
          rowNumber,
          term: termVal,
          definition: defVal,
          displayTerm: termVal,
          displayDefinition: `Trùng với dòng #${original.row} (${original.term}).`,
          isValid: false,
          statusText: 'Trùng lặp',
          errorType: 'DUPLICATE',
        });
        return;
      }

      // Trường hợp 5: Hợp lệ
      seenTerms.set(lower, { row: rowNumber, term: termVal });
      parsedItems.push({
        id,
        rowNumber,
        term: termVal,
        definition: defVal,
        displayTerm: termVal,
        displayDefinition: defVal,
        isValid: true,
        statusText: 'Hợp lệ',
      });
    });

    if (parsedItems.length === 0) {
      setItems([]);
      setSelectedRowIds(new Set());
      setGeneralError('Không tìm thấy dòng thẻ nào trong file.');
      return;
    }

    setItems(parsedItems);
    setGeneralError(null);

    // Mặc định chọn tất cả các thẻ hợp lệ
    const validIds = parsedItems.filter((i) => i.isValid).map((i) => i.id);
    setSelectedRowIds(new Set(validIds));
  };

  const readFile = async (selectedFile: File) => {
    setIsProcessing(true);
    setFile(selectedFile);
    setItems([]);
    setSelectedRowIds(new Set());
    setGeneralError(null);

    try {
      const ext = selectedFile.name.split('.').pop()?.toLowerCase();
      if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
        setGeneralError('Hệ thống chỉ hỗ trợ file .xlsx, .xls hoặc .csv');
        return;
      }

      const buffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: '',
      }) as unknown[][];

      processMatrix(matrix);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể đọc file';
      setGeneralError(message);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  // Tính toán số lượng
  const validItems = items.filter((i) => i.isValid);
  const validCount = validItems.length;
  const errorCount = items.filter((i) => !i.isValid).length;
  const totalCount = items.length;

  const isAllValidSelected =
    validCount > 0 && validItems.every((item) => selectedRowIds.has(item.id));

  const toggleSelectAll = () => {
    if (isAllValidSelected) {
      setSelectedRowIds(new Set());
    } else {
      setSelectedRowIds(new Set(validItems.map((i) => i.id)));
    }
  };

  const toggleSelectRow = (id: string, isValid: boolean) => {
    if (!isValid) return; // Thẻ lỗi không cho chọn
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    const selectedCards = items
      .filter((item) => item.isValid && selectedRowIds.has(item.id))
      .map((item) => ({
        term: item.term,
        definition: item.definition,
      }));

    if (selectedCards.length === 0) return;

    onAddCards(selectedCards);
    onClose();
    reset();
  };

  const selectedCount = selectedRowIds.size;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header (giữ nguyên thông tin phía trên bảng) */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Thêm hàng loạt
              </h2>
              <p className="text-xs text-slate-500">
                Thêm trực tiếp vào bộ:{' '}
                <strong className="text-slate-800">
                  {targetSetName?.trim() || 'Bộ thẻ đang soạn'}
                </strong>
              </p>
            </div>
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

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {/* Sample template notice (giữ nguyên không đổi) */}
          <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Info className="h-5 w-5 shrink-0 text-blue-600" />
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Dùng file mẫu danh sách thẻ</span>
                <p className="mt-0.5 text-slate-500">
                  Chỉ cần 2 cột: <strong>Thuật ngữ</strong> và <strong>Định nghĩa</strong> (hỗ trợ .xlsx, .xls, .csv).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadSetCardsTemplateXlsx()}
                className="flex items-center gap-1.5 px-3 text-xs bg-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-600" />
                <span>Mẫu Excel</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadSetCardsTemplateCsv()}
                className="flex items-center gap-1.5 px-3 text-xs bg-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-600" />
                <span>Mẫu CSV</span>
              </Button>
            </div>
          </div>

          {!file ? (
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const dropped = event.dataTransfer.files[0];
                if (dropped) void readFile(dropped);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-10 text-center hover:border-blue-400 transition-colors"
            >
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  if (selected) void readFile(selected);
                }}
              />
              <Upload className="mb-3 h-10 w-10 text-blue-600" />
              <p className="text-sm font-semibold text-slate-800">
                Kéo thả file vào đây hoặc <span className="text-blue-600 underline">chọn từ máy tính</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">Hỗ trợ Excel (.xlsx, .xls) hoặc CSV</p>
              {isProcessing && (
                <p className="mt-2 text-xs text-blue-600 font-medium">Đang đọc dữ liệu...</p>
              )}
            </div>
          ) : (
            /* ======================================================== */
            /* GIAO DIỆN XEM CÁC THẺ THEO THIẾT KẾ ẢNH (TỪ PHẦN BẢNG) */
            /* ======================================================== */
            <div className="space-y-3.5">
              {/* Thanh tóm tắt file & đổi file */}
              <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                <span className="font-medium text-slate-700 truncate max-w-md">
                  Tệp đang chọn: <strong>{file.name}</strong>
                </span>
                <button
                  onClick={reset}
                  className="font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Chọn file khác
                </button>
              </div>

              {/* 1. Ba thẻ thống kê (Hợp lệ - Có lỗi - Tổng thẻ) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Thẻ 1: Hợp lệ */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                  <span className="text-3xl font-extrabold text-blue-600 leading-none">
                    {validCount}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Hợp lệ</span>
                  </div>
                </div>

                {/* Thẻ 2: Có lỗi */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                  <span className="text-3xl font-extrabold text-rose-500 leading-none">
                    {errorCount}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <AlertCircle className="h-4 w-4 text-rose-500" />
                    <span>Có lỗi</span>
                  </div>
                </div>

                {/* Thẻ 3: Tổng thẻ */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                  <span className="text-3xl font-extrabold text-slate-800 leading-none">
                    {totalCount}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Layers className="h-4 w-4 text-slate-700" />
                    <span>Tổng thẻ</span>
                  </div>
                </div>
              </div>

              {/* 2. Bảng dữ liệu thẻ */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <div className="max-h-[340px] overflow-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs font-semibold text-slate-700 border-b border-slate-200 z-10">
                      <tr>
                        <th className="px-3.5 py-3 w-12 text-center">
                          <button
                            type="button"
                            onClick={toggleSelectAll}
                            className={`flex h-4 w-4 mx-auto items-center justify-center rounded transition cursor-pointer ${isAllValidSelected
                                ? 'bg-blue-600 text-white'
                                : 'border border-slate-300 bg-white hover:border-slate-400'
                              }`}
                            title={isAllValidSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả thẻ hợp lệ'}
                          >
                            {isAllValidSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </button>
                        </th>
                        <th className="px-3 py-3 w-12 text-slate-500 font-semibold text-center">#</th>
                        <th className="px-4 py-3 w-1/4 font-semibold text-slate-800">Thuật ngữ</th>
                        <th className="px-4 py-3 font-semibold text-slate-800">Định nghĩa</th>
                        <th className="px-4 py-3 w-36 text-center font-semibold text-slate-800">
                          Trạng thái
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, idx) => {
                        const isSelected = selectedRowIds.has(item.id);

                        if (item.isValid) {
                          return (
                            <tr
                              key={item.id}
                              onClick={() => toggleSelectRow(item.id, true)}
                              className="hover:bg-slate-50/70 transition cursor-pointer"
                            >
                              <td className="px-3.5 py-3 text-center">
                                <div
                                  className={`flex h-4 w-4 mx-auto items-center justify-center rounded transition ${isSelected
                                      ? 'bg-blue-600 text-white'
                                      : 'border border-slate-300 bg-white hover:border-slate-400'
                                    }`}
                                >
                                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                </div>
                              </td>
                              <td className="px-3 py-3 text-slate-400 font-mono text-center">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3 font-bold text-slate-900">
                                {item.displayTerm}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {item.displayDefinition}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-semibold text-emerald-800">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                  <span>Hợp lệ</span>
                                </span>
                              </td>
                            </tr>
                          );
                        }

                        // Hàng có lỗi (trùng lặp hoặc thiếu thông tin) -> Nền hồng nhạt
                        return (
                          <tr
                            key={item.id}
                            className="bg-rose-50/70 border-t border-rose-100/80 hover:bg-rose-50 transition"
                          >
                            <td className="px-3.5 py-3 text-center">
                              <div className="flex h-4 w-4 mx-auto items-center justify-center rounded border border-slate-300 bg-white opacity-70 cursor-not-allowed" />
                            </td>
                            <td className="px-3 py-3 text-slate-400 font-mono text-center">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 font-bold text-slate-900">
                              {item.displayTerm}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {item.displayDefinition}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                                <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                                <span>{item.statusText}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Lỗi chung nếu không đọc được file */}
          {generalError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{generalError}</span>
            </div>
          )}
        </div>

        {/* Footer (theo thiết kế ảnh: Chọn tất cả bên trái, Hủy & Thêm X thẻ vào bộ bên phải) */}
        <div className="flex items-center justify-between rounded-b-2xl border-t border-slate-200 bg-white px-6 py-4">
          {/* Nút Chọn tất cả bên trái */}
          {file && validCount > 0 ? (
            <button
              type="button"
              onClick={toggleSelectAll}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
            >
              <div
                className={`flex h-4 w-4 items-center justify-center rounded transition ${isAllValidSelected
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 bg-white'
                  }`}
              >
                {isAllValidSelected && <Check className="h-3 w-3 stroke-[3]" />}
              </div>
              <span>Chọn tất cả ({validCount})</span>
            </button>
          ) : (
            <div />
          )}

          {/* Cụm nút Hủy & Thêm thẻ bên phải */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                reset();
                onClose();
              }}
              className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 px-5 py-2.5 text-xs font-bold text-slate-800 transition cursor-pointer"
            >
              Hủy
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={selectedCount === 0}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Thêm {selectedCount} thẻ vào bộ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
