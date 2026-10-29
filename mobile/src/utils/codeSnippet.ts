export interface ParsedCodeSnippet {
  lang: string;
  code: string;
}

export function parseCodeSnippetDisplay(raw?: string | null): ParsedCodeSnippet | null {
  if (!raw || !raw.trim()) return null;

  const trimmed = raw.trim();

  // 1. JSON object { "lang": "ts", "code": "..." }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed.code === 'string') {
        return {
          lang: parsed.lang || parsed.language || 'CODE',
          code: parsed.code,
        };
      }
    } catch {}
  }

  // 2. JSON array [{ "lang": "ts", "code": "..." }]
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr) && arr.length > 0 && typeof arr[0]?.code === 'string') {
        return {
          lang: arr[0].lang || arr[0].language || 'CODE',
          code: arr[0].code,
        };
      }
    } catch {}
  }

  // 3. Markdown code fence ```lang ... ```
  const mdMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/);
  if (mdMatch) {
    return {
      lang: mdMatch[1] || 'CODE',
      code: mdMatch[2].trim(),
    };
  }

  // 4. Plain text
  return {
    lang: 'CODE',
    code: trimmed.replace(/```/g, ''),
  };
}

