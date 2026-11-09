/**
 * Tiện ích xử lý định dạng nội dung thẻ Flashcard (Markdown, Inline Code, Code Block)
 * Đồng nhất giữa Frontend và Backend Database.
 */

export interface ParsedCardContent {
  text: string;
  hasCode: boolean;
  language: string;
  code: string;
}

export const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'csharp', label: 'C#' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash' },
  { value: 'go', label: 'Go' },
  { value: 'cpp', label: 'C++' },
  { value: 'other', label: 'Khác' },
];

const CODE_BLOCK_REGEX = /```([a-zA-Z0-9#+_-]*)\s*([\s\S]*?)```/;

/**
 * Tách nội dung thẻ thành phần văn bản thường và phần khối mã (code block)
 */
export function splitContentAndCode(raw: string): ParsedCardContent {
  if (!raw) {
    return { text: '', hasCode: false, language: 'javascript', code: '' };
  }

  const match = CODE_BLOCK_REGEX.exec(raw);
  if (!match) {
    return { text: raw, hasCode: false, language: 'javascript', code: '' };
  }

  const lang = (match[1] || 'javascript').trim().toLowerCase();
  const code = (match[2] || '').replace(/^\n+|\n+$/g, '');
  const text = raw.replace(match[0], '').trim();

  return {
    text,
    hasCode: true,
    language: lang || 'javascript',
    code,
  };
}

/**
 * Ghép phần văn bản thường và khối mã thành chuỗi Markdown lưu vào Database
 */
export function joinContentAndCode(
  text: string,
  hasCode: boolean,
  language: string,
  code: string
): string {
  const cleanText = text.trim();
  if (!hasCode) {
    return cleanText;
  }

  const lang = (language || 'javascript').trim().toLowerCase();
  const cleanCode = code.replace(/\r\n/g, '\n');

  if (!cleanText) {
    return `\`\`\`${lang}\n${cleanCode}\n\`\`\``;
  }

  return `${cleanText}\n\n\`\`\`${lang}\n${cleanCode}\n\`\`\``;
}

/**
 * Chuyển chuỗi Markdown sang HTML hiển thị trong ContentEditable Editor
 */
export function markdownToHtml(md: string): string {
  if (!md) return '';

  let html = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Inline code: `code`
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="rounded border border-blue-100 bg-blue-50 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-blue-700">$1</code>'
  );

  // Bold: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

  // Italic: *text*
  html = html.replace(/\*([^*]+)\*/g, '<i>$1</i>');

  // Underline: <u>text</u>
  html = html.replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/gi, '<u>$1</u>');

  // Link: [text](url)
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline">$1</a>'
  );

  // Xuống dòng
  html = html.replace(/\n/g, '<br>');

  return html;
}

/**
 * Chuyển nội dung từ ContentEditable HTML trở lại chuẩn Markdown lưu Database
 */
export function htmlToMarkdown(html: string): string {
  if (!html) return '';

  const temp = document.createElement('div');
  temp.innerHTML = html;

  // Xử lý các thẻ con
  function parseNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || '';
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const childrenText = Array.from(el.childNodes).map(parseNode).join('');

    switch (tag) {
      case 'b':
      case 'strong':
        return childrenText.trim() ? `**${childrenText}**` : '';
      case 'i':
      case 'em':
        return childrenText.trim() ? `*${childrenText}*` : '';
      case 'u':
        return childrenText.trim() ? `<u>${childrenText}</u>` : '';
      case 'code':
        return childrenText.trim() ? `\`${childrenText}\`` : '';
      case 'a': {
        const href = el.getAttribute('href') || '';
        return childrenText.trim() ? `[${childrenText}](${href})` : '';
      }
      case 'br':
        return '\n';
      case 'div':
      case 'p':
        return `\n${childrenText}`;
      case 'li':
        return `\n- ${childrenText}`;
      case 'ul':
      case 'ol':
        return `\n${childrenText}\n`;
      default:
        return childrenText;
    }
  }

  const result = Array.from(temp.childNodes).map(parseNode).join('');
  return result.replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n');
}
