export interface CodeExampleItem {
  id: string;
  language: string;
  code: string;
}

export type EditorBlock =
  | {
      uid: string;
      type: 'text';
      text: string;
    }
  | {
      uid: string;
      type: 'code';
      language: string;
      code: string;
    };

export const INLINE_CODE_LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'php', label: 'PHP' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'dart', label: 'Dart' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash / Shell' },
];

let uidSeed = 0;
export function createBlockUid(prefix = 'blk'): string {
  uidSeed += 1;
  return `${prefix}-${Date.now()}-${uidSeed}`;
}

export function createEmptyTextBlock(text = ''): EditorBlock {
  return {
    uid: createBlockUid('txt'),
    type: 'text',
    text,
  };
}

export function createCodeBlock(language = 'javascript', code = ''): EditorBlock {
  return {
    uid: createBlockUid('code'),
    type: 'code',
    language: normalizeCodeLanguage(language),
    code: normalizeLineEndings(code),
  };
}

/**
 * Chuẩn hóa ký tự xuống dòng về \n nhưng giữ nguyên 100% thụt lề (spaces / \t) và dòng trống trong code.
 */
export function normalizeLineEndings(raw: string): string {
  if (!raw) return '';
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export function normalizeCodeLanguage(lang?: string): string {
  if (!lang) return 'javascript';
  const lower = lang.trim().toLowerCase();
  const aliasMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    javascript: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    typescript: 'typescript',
    py: 'python',
    python: 'python',
    java: 'java',
    'c#': 'csharp',
    cs: 'csharp',
    csharp: 'csharp',
    'c++': 'cpp',
    cpp: 'cpp',
    golang: 'go',
    go: 'go',
    php: 'php',
    sql: 'sql',
    postgres: 'sql',
    mysql: 'sql',
    html: 'html',
    css: 'css',
    dart: 'dart',
    flutter: 'dart',
    kotlin: 'kotlin',
    kt: 'kotlin',
    sh: 'bash',
    shell: 'bash',
    bash: 'bash',
    json: 'json',
  };
  return aliasMap[lower] || lower;
}

/**
 * Suy luận ngôn ngữ mặc định cho khung code mới dựa trên trường codeLanguage hoặc category của form.
 */
export function resolveDefaultCodeLanguage(codeLanguage?: string, category?: string): string {
  if (codeLanguage && codeLanguage.trim()) {
    return normalizeCodeLanguage(codeLanguage);
  }
  if (category && category.trim()) {
    const c = category.toLowerCase();
    if (c.includes('typescript') || c.includes('next')) return 'typescript';
    if (c.includes('javascript') || c.includes('react')) return 'javascript';
    if (c.includes('java') || c.includes('spring') || c.includes('android')) return 'java';
    if (c.includes('c#') || c.includes('.net')) return 'csharp';
    if (c.includes('c++')) return 'cpp';
    if (c.includes('python') || c.includes('django') || c.includes('fastapi')) return 'python';
    if (c.includes('go')) return 'go';
    if (c.includes('php')) return 'php';
    if (c.includes('flutter')) return 'dart';
    if (c.includes('sql') || c.includes('database')) return 'sql';
    if (c.includes('html')) return 'html';
    if (c.includes('css')) return 'css';
  }
  return 'javascript';
}

/**
 * Đảm bảo danh sách block luôn bắt đầu và kết thúc bằng block 'text',
 * đồng thời giữa 2 block 'code' liên tiếp luôn có 1 block 'text' để người dùng dễ chèn văn bản xen kẽ,
 * và gộp 2 block 'text' liền kề thành 1 block 'text'.
 */
export function normalizeEditorBlocks(blocks: EditorBlock[]): EditorBlock[] {
  if (!blocks || blocks.length === 0) {
    return [createEmptyTextBlock('')];
  }

  const result: EditorBlock[] = [];

  for (const blk of blocks) {
    if (blk.type === 'text') {
      const prev = result[result.length - 1];
      if (prev && prev.type === 'text') {
        const mergedText =
          prev.text && blk.text
            ? `${prev.text}\n${blk.text}`
            : `${prev.text}${blk.text}`;
        result[result.length - 1] = {
          ...prev,
          text: mergedText,
        };
      } else {
        result.push(blk);
      }
    } else {
      const prev = result[result.length - 1];
      if (!prev || prev.type === 'code') {
        result.push(createEmptyTextBlock(''));
      }
      result.push(blk);
    }
  }

  if (result.length === 0) {
    return [createEmptyTextBlock('')];
  }

  if (result[result.length - 1].type === 'code') {
    result.push(createEmptyTextBlock(''));
  }

  return result;
}

/**
 * Chuyển chuỗi JSON codeExamples từ Backend thành mảng CodeExampleItem chuẩn.
 * Tương thích ngược với cả dữ liệu cũ (object đơn, mảng thiếu id, hoặc plain text).
 */
export function parseCodeExamplesJson(
  raw?: string | null,
  fallbackLanguage = 'javascript'
): CodeExampleItem[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed === '[]') return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item) => item && typeof item === 'object')
        .map((item, index) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim()
              : `code-${index + 1}`,
          language: normalizeCodeLanguage(item.language || item.lang || fallbackLanguage),
          code: normalizeLineEndings(typeof item.code === 'string' ? item.code : ''),
        }));
    }
    if (parsed && typeof parsed === 'object' && typeof parsed.code === 'string') {
      return [
        {
          id: typeof parsed.id === 'string' && parsed.id.trim() ? parsed.id.trim() : 'code-1',
          language: normalizeCodeLanguage(parsed.language || parsed.lang || fallbackLanguage),
          code: normalizeLineEndings(parsed.code),
        },
      ];
    }
  } catch {
    // Fallback cho dữ liệu plain text cũ trong DB
  }

  return [
    {
      id: 'code-1',
      language: normalizeCodeLanguage(fallbackLanguage),
      code: normalizeLineEndings(trimmed),
    },
  ];
}

const MARKER_REGEX = /\{\{code:([a-zA-Z0-9_-]+)\}\}/g;

/**
 * Chuyển văn bản có chứa marker {{code:code-1}} + danh sách CodeExampleItem thành mảng EditorBlock trực quan.
 */
export function parseMarkedTextToBlocks(
  rawText: string,
  codeMap: Map<string, CodeExampleItem>,
  usedCodeIds?: Set<string>,
  defaultLanguage = 'javascript'
): EditorBlock[] {
  const normalized = normalizeLineEndings(rawText || '');
  if (!normalized) {
    return [createEmptyTextBlock('')];
  }

  const blocks: EditorBlock[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(MARKER_REGEX.source, 'g');

  while ((match = regex.exec(normalized)) !== null) {
    const fullMatch = match[0];
    const codeId = match[1];
    const beforeRaw = normalized.slice(lastIndex, match.index);
    // Cắt 1 dấu xuống dòng sát ngay trước marker (do bước serialize nối bằng \n) để không sinh dòng thừa khi edit lại
    const cleanedBefore = beforeRaw.replace(/\n$/, '');

    blocks.push(createEmptyTextBlock(cleanedBefore));

    const matchedCode = codeMap.get(codeId);
    if (usedCodeIds) {
      usedCodeIds.add(codeId);
    }

    blocks.push(
      createCodeBlock(
        matchedCode?.language || defaultLanguage,
        matchedCode?.code || ''
      )
    );

    lastIndex = match.index + fullMatch.length;
    // Bỏ tối đa 1 dấu xuống dòng sát ngay sau marker
    if (normalized[lastIndex] === '\n') {
      lastIndex += 1;
    }
  }

  const remaining = normalized.slice(lastIndex);
  blocks.push(createEmptyTextBlock(remaining));

  return normalizeEditorBlocks(blocks);
}

/**
 * Khôi phục cả contentBlocks và sampleAnswerBlocks khi mở trang Chỉnh sửa câu hỏi.
 * Nếu câu hỏi cũ có codeExamples nhưng chưa đặt marker {{code:...}} trong text, tự động gắn vào cuối sampleAnswer.
 */
export function hydrateQuestionAndAnswerBlocks(
  questionText?: string | null,
  sampleAnswerText?: string | null,
  rawCodeExamples?: string | null,
  defaultLanguage = 'javascript'
): {
  contentBlocks: EditorBlock[];
  sampleAnswerBlocks: EditorBlock[];
} {
  const codeItems = parseCodeExamplesJson(rawCodeExamples, defaultLanguage);
  const codeMap = new Map<string, CodeExampleItem>();
  codeItems.forEach((item) => codeMap.set(item.id, item));

  const usedIds = new Set<string>();
  const contentBlocks = parseMarkedTextToBlocks(
    questionText || '',
    codeMap,
    usedIds,
    defaultLanguage
  );
  const sampleAnswerBlocks = parseMarkedTextToBlocks(
    sampleAnswerText || '',
    codeMap,
    usedIds,
    defaultLanguage
  );

  // Tương thích dữ liệu cũ chưa có marker trong text
  const unreferenced = codeItems.filter((item) => !usedIds.has(item.id) && item.code.trim());
  if (unreferenced.length > 0) {
    for (const item of unreferenced) {
      sampleAnswerBlocks.push(createCodeBlock(item.language, item.code));
    }
  }

  return {
    contentBlocks: normalizeEditorBlocks(contentBlocks),
    sampleAnswerBlocks: normalizeEditorBlocks(sampleAnswerBlocks),
  };
}

/**
 * Ghép một danh sách EditorBlock thành chuỗi có marker {{code:code-k}},
 * đồng thời thu thập các object CodeExampleItem theo đúng thứ tự xuất hiện.
 */
function serializeBlockList(
  blocks: EditorBlock[],
  startCounter: number
): {
  serializedText: string;
  collectedCodes: CodeExampleItem[];
  blockIdMap: Record<string, string>;
  emptyCodeIds: string[];
  nextCounter: number;
} {
  let counter = startCounter;
  const parts: string[] = [];
  const collectedCodes: CodeExampleItem[] = [];
  const blockIdMap: Record<string, string> = {};
  const emptyCodeIds: string[] = [];

  for (const blk of blocks) {
    if (blk.type === 'text') {
      const cleaned = normalizeLineEndings(blk.text);
      if (cleaned.trim().length > 0) {
        parts.push(cleaned.replace(/^\n+|\n+$/g, ''));
      }
    } else {
      const codeId = `code-${counter}`;
      counter += 1;
      blockIdMap[blk.uid] = codeId;

      const rawCode = normalizeLineEndings(blk.code);
      if (!rawCode.trim()) {
        emptyCodeIds.push(codeId);
      }

      parts.push(`{{code:${codeId}}}`);
      collectedCodes.push({
        id: codeId,
        language: normalizeCodeLanguage(blk.language),
        code: rawCode,
      });
    }
  }

  return {
    serializedText: parts.join('\n'),
    collectedCodes,
    blockIdMap,
    emptyCodeIds,
    nextCounter: counter,
  };
}

/**
 * Serialize đồng bộ cả content (câu hỏi) và sampleAnswer (đáp án mẫu):
 * - Đánh mã tự động code-1, code-2, ... xuyên suốt theo đúng thứ tự xuất hiện.
 * - Xuất chuỗi content & sampleAnswer chứa marker {{code:code-1}}.
 * - Xuất mảng JSON codeExamples chuẩn quy ước (giữ nguyên \n và thụt đầu dòng).
 */
export function serializeQuestionAndAnswer(
  contentBlocks: EditorBlock[],
  sampleAnswerBlocks: EditorBlock[]
): {
  contentText: string;
  sampleAnswerText: string;
  codeExamples: CodeExampleItem[];
  codeExamplesJson: string;
  blockIdMap: Record<string, string>;
  emptyCodeIds: string[];
} {
  const firstPass = serializeBlockList(contentBlocks, 1);
  const secondPass = serializeBlockList(sampleAnswerBlocks, firstPass.nextCounter);

  const allCodes = [...firstPass.collectedCodes, ...secondPass.collectedCodes];
  const blockIdMap = {
    ...firstPass.blockIdMap,
    ...secondPass.blockIdMap,
  };
  const emptyCodeIds = [...firstPass.emptyCodeIds, ...secondPass.emptyCodeIds];

  return {
    contentText: firstPass.serializedText,
    sampleAnswerText: secondPass.serializedText,
    codeExamples: allCodes,
    codeExamplesJson: allCodes.length > 0 ? JSON.stringify(allCodes, null, 2) : '[]',
    blockIdMap,
    emptyCodeIds,
  };
}

/**
 * Tính tổng độ dài văn bản thuần (bao gồm cả marker) để hiển thị bộ đếm ký tự.
 */
export function getSerializedLength(blocks: EditorBlock[], blockIdMap: Record<string, string>): number {
  const parts: string[] = [];
  for (const blk of blocks) {
    if (blk.type === 'text') {
      if (blk.text.trim().length > 0) {
        parts.push(blk.text.trim());
      }
    } else {
      const id = blockIdMap[blk.uid] || 'code-1';
      parts.push(`{{code:${id}}}`);
    }
  }
  return parts.join('\n').length;
}
