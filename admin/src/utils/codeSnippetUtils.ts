export interface CodeSnippetObject {
  lang: string;
  code: string;
  isJson: boolean;
}

export const SUPPORTED_CODE_LANGUAGES = [
  { value: 'ts', label: 'TypeScript' },
  { value: 'js', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'py', label: 'Python' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'json', label: 'JSON' },
  { value: 'sh', label: 'Bash / Shell' },
];

export function detectLanguageFromTopic(topic?: string): string {
  if (!topic) return 'ts';
  const t = topic.toLowerCase();
  if (t.includes('type') || t.includes('ts')) return 'ts';
  if (t.includes('java') && !t.includes('script')) return 'java';
  if (t.includes('spring')) return 'java';
  if (t.includes('react') || t.includes('next')) return 'ts';
  if (t.includes('script') || t.includes('js')) return 'js';
  if (t.includes('python') || t.includes('py')) return 'py';
  if (t.includes('html')) return 'html';
  if (t.includes('css')) return 'css';
  if (t.includes('sql') || t.includes('data') || t.includes('postgres')) return 'sql';
  if (t.includes('c#') || t.includes('csharp') || t.includes('.net')) return 'csharp';
  if (t.includes('c++') || t.includes('cpp')) return 'cpp';
  if (t.includes('go') || t.includes('golang')) return 'go';
  if (t.includes('docker') || t.includes('devops') || t.includes('linux')) return 'sh';
  return 'ts';
}

/**
 * Trích xuất và parse đoạn code snippet.
 * Hỗ trợ cả định dạng JSON: { "lang": "ts", "code": "..." },
 * định dạng markdown ```ts ... ``` hoặc chuỗi plain text.
 */
export function parseCodeSnippet(raw?: string | null, fallbackTopic?: string): CodeSnippetObject {
  const defaultLang = detectLanguageFromTopic(fallbackTopic);

  if (!raw || !raw.trim()) {
    return { lang: defaultLang, code: '', isJson: false };
  }

  const trimmed = raw.trim();

  // 1. Thử parse dạng JSON object { "lang": "...", "code": "..." }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object') {
        const lang = parsed.lang || parsed.language || defaultLang;
        const code = typeof parsed.code === 'string' ? parsed.code : '';
        return {
          lang: String(lang).toLowerCase(),
          code,
          isJson: true,
        };
      }
    } catch {
      // Bỏ qua lỗi parse JSON, fallback sang dạng khác
    }
  }

  // 2. Thử parse dạng JSON array [{ "lang": "...", "code": "..." }]
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr) && arr.length > 0 && arr[0]) {
        const first = arr[0];
        const lang = first.lang || first.language || defaultLang;
        const code = typeof first.code === 'string' ? first.code : '';
        return {
          lang: String(lang).toLowerCase(),
          code,
          isJson: true,
        };
      }
    } catch {
      // Bỏ qua
    }
  }

  // 3. Thử parse dạng markdown ```lang ... ```
  const mdMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/);
  if (mdMatch) {
    const lang = mdMatch[1] ? mdMatch[1].toLowerCase() : defaultLang;
    const code = mdMatch[2].trim();
    return {
      lang,
      code,
      isJson: false,
    };
  }

  // 4. Chuỗi plain text thông thường
  return {
    lang: defaultLang,
    code: trimmed,
    isJson: false,
  };
}

/**
 * Chuẩn hóa lưu trữ code snippet dưới dạng JSON object:
 * {
 *   "lang": "ts",
 *   "code": "..."
 * }
 */
export function serializeCodeSnippet(code: string, lang: string = 'ts'): string {
  if (!code || !code.trim()) {
    return '';
  }
  return JSON.stringify({
    lang: (lang || 'ts').toLowerCase(),
    code: code,
  }, null, 2);
}

