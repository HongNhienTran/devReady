import { AdminQuestionBankRequest } from '@/types';
import {
  CodeExampleItem,
  normalizeCodeLanguage,
  normalizeLineEndings,
  resolveDefaultCodeLanguage,
} from '@/utils/interleavedCodeUtils';

/** Đúng 11 cột được chấp nhận trong file Excel Import (thứ tự cột trong file có thể khác). */
export const EXCEL_TEMPLATE_HEADERS = [
  'position',
  'category',
  'targetLevel',
  'difficultyLevel',
  'questionType',
  'module_hint',
  'content',
  'sampleAnswer',
  'expectedKeywords',
  'codeSnippet',
  'source',
] as const;

export type ExcelImportHeader = (typeof EXCEL_TEMPLATE_HEADERS)[number];

/** Cột bắt buộc phải NHẬP giá trị (cả 11 cột đều bắt buộc phải TỒN TẠI trên dòng tiêu đề). */
export const REQUIRED_VALUE_HEADERS: readonly ExcelImportHeader[] = [
  'position',
  'category',
  'targetLevel',
  'difficultyLevel',
  'questionType',
  'content',
];

export interface ParsedExcelQuestionRow {
  rowNumber: number;
  position: string;
  category: string;
  targetLevel: string;
  difficultyLevel: string;
  questionType: string;
  moduleHint: string;
  content: string;
  sampleAnswer: string;
  expectedKeywords: string;
  source: string;
  codeItems: CodeExampleItem[];
  /** Dữ liệu gửi backend để kiểm tra & import (backend là nơi kiểm tra chính thức). */
  payload: AdminQuestionBankRequest;
}

export interface ParsedExcelImportFile {
  headers: string[];
  headerErrors: string[];
  rows: ParsedExcelQuestionRow[];
}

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
 * - Code thuần (không phải JSON) -> bọc thành 1 phần tử code-1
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
        typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : `code-${idx + 1}`;
      const language = normalizeCodeLanguage(entry.language || entry.lang || fallbackLang);
      const code = normalizeLineEndings(typeof entry.code === 'string' ? entry.code : '');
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

const headerKey = (raw: unknown) => String(raw ?? '').trim().toLowerCase();

const isBlankCell = (c: unknown) => c === null || c === undefined || String(c).trim() === '';

/**
 * Kiểm tra dòng tiêu đề: đủ và chỉ đúng 11 cột chuẩn (không phân biệt hoa/thường, không alias),
 * không trùng tên cột, không có cột chứa dữ liệu mà thiếu tiêu đề.
 */
function validateHeaderRow(headerRow: unknown[], dataRows: unknown[][]): string[] {
  const errors: string[] = [];
  const expectedByKey = new Map(EXCEL_TEMPLATE_HEADERS.map((h) => [h.toLowerCase(), h]));
  const counts = new Map<string, number>();
  const unknown: string[] = [];

  const width = Math.max(headerRow.length, ...dataRows.map((r) => r?.length || 0));
  for (let idx = 0; idx < width; idx++) {
    const raw = String(headerRow[idx] ?? '').trim();
    if (!raw) {
      if (dataRows.some((r) => r && !isBlankCell(r[idx]))) {
        errors.push(`Cột thứ ${idx + 1} có dữ liệu nhưng không có tiêu đề ở dòng 1.`);
      }
      continue;
    }
    const key = raw.toLowerCase();
    if (expectedByKey.has(key)) {
      counts.set(key, (counts.get(key) || 0) + 1);
    } else {
      unknown.push(raw);
    }
  }

  const missing = EXCEL_TEMPLATE_HEADERS.filter((h) => !counts.has(h.toLowerCase()));
  const duplicated = Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .map(([k]) => expectedByKey.get(k) as string);

  if (missing.length > 0) {
    errors.push(`Thiếu cột bắt buộc: ${missing.join(', ')}.`);
  }
  if (unknown.length > 0) {
    errors.push(
      `Cột không được hỗ trợ: ${unknown.join(', ')}. Chỉ chấp nhận đúng 11 cột: ${EXCEL_TEMPLATE_HEADERS.join(', ')}.`
    );
  }
  if (duplicated.length > 0) {
    errors.push(`Tên cột bị lặp lại: ${duplicated.join(', ')}.`);
  }
  return errors;
}

/**
 * Đọc ma trận ô của sheet đầu tiên thành danh sách dòng để gửi backend kiểm tra.
 * Chỉ chuẩn hóa định dạng (trim, xuống dòng, JSON codeSnippet); không suy luận hay đặt mặc định cấp bậc/độ khó.
 *
 * @param matrix dữ liệu sheet (dòng đầu tiên là dòng tiêu đề)
 * @param firstRowNumber số dòng Excel thực tế của dòng tiêu đề (thường là 1)
 */
export function parseInterviewQuestionMatrix(
  matrix: unknown[][],
  firstRowNumber = 1
): ParsedExcelImportFile {
  const headerRow = (matrix?.[0] || []) as unknown[];
  const dataRows = (matrix || []).slice(1) as unknown[][];
  const headers = headerRow.map((c) => String(c ?? '').trim()).filter(Boolean);

  const headerErrors = validateHeaderRow(headerRow, dataRows);
  if (headerErrors.length > 0) {
    return { headers, headerErrors, rows: [] };
  }

  const colIndex = {} as Record<ExcelImportHeader, number>;
  EXCEL_TEMPLATE_HEADERS.forEach((h) => {
    colIndex[h] = headerRow.findIndex((c) => headerKey(c) === h.toLowerCase());
  });

  const rows: ParsedExcelQuestionRow[] = [];
  dataRows.forEach((rawRow, idx) => {
    if (!rawRow || rawRow.every(isBlankCell)) {
      return;
    }
    const rowNumber = firstRowNumber + idx + 1;
    const cell = (h: ExcelImportHeader) => {
      const val = rawRow[colIndex[h]];
      return val === null || val === undefined ? '' : String(val);
    };

    const position = cell('position').trim();
    const category = cell('category').trim();
    const targetLevel = cell('targetLevel').trim();
    const difficultyLevel = cell('difficultyLevel').trim();
    const questionType = cell('questionType').trim();
    const moduleHint = cell('module_hint').trim();
    const content = normalizeLineEndings(cell('content')).trim();
    let sampleAnswer = normalizeLineEndings(cell('sampleAnswer')).trim();
    const expectedKeywords = cell('expectedKeywords').trim();
    const source = cell('source').trim();

    const rawCodeCell = cell('codeSnippet');
    const parsedCode = parseExcelCodeSnippetCell(
      rawCodeCell,
      resolveDefaultCodeLanguage('', category)
    );

    // Có code nhưng chưa đặt marker {{code:...}} trong content/sampleAnswer: gắn marker vào cuối sampleAnswer để hiển thị
    if (
      !parsedCode.error &&
      parsedCode.items.length > 0 &&
      !/\{\{code:[a-zA-Z0-9_-]+\}\}/.test(content) &&
      !/\{\{code:[a-zA-Z0-9_-]+\}\}/.test(sampleAnswer)
    ) {
      const autoMarkers = parsedCode.items.map((item) => `{{code:${item.id}}}`).join('\n\n');
      sampleAnswer = sampleAnswer ? `${sampleAnswer}\n\n${autoMarkers}` : autoMarkers;
    }

    rows.push({
      rowNumber,
      position,
      category,
      targetLevel,
      difficultyLevel,
      questionType,
      moduleHint,
      content,
      sampleAnswer,
      expectedKeywords,
      source,
      codeItems: parsedCode.items,
      payload: {
        rowNumber,
        targetPositions: position,
        category,
        targetLevel,
        difficultyLevel,
        questionType,
        moduleHint,
        question: content,
        answerDetail: sampleAnswer,
        tags: expectedKeywords,
        // JSON lỗi: gửi nguyên văn để backend báo lỗi đúng dòng/cột codeSnippet
        codeExamples: parsedCode.error ? rawCodeCell.trim() : parsedCode.json,
        source,
      },
    });
  });

  return { headers, headerErrors: [], rows };
}
