import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  AlertCircle,
  MoveUp,
  MoveDown,
  Trash2,
  Undo2,
  Redo2,
  X,
  ChevronDown,
} from 'lucide-react';
import { FlashcardCardItem } from '@/types';
import {
  splitContentAndCode,
  joinContentAndCode,
  markdownToHtml,
  htmlToMarkdown,
  LANGUAGE_OPTIONS,
} from '@/utils/flashcardFormatUtils';

export interface FlashcardRichFieldEditorProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  isTerm?: boolean;
}

export const FlashcardRichFieldEditor: React.FC<FlashcardRichFieldEditorProps> = ({
  label,
  value,
  onChange,
  placeholder,
  isTerm = false,
}) => {
  const parsed = splitContentAndCode(value || '');
  const [hasCode, setHasCode] = useState(parsed.hasCode);
  const [codeLanguage, setCodeLanguage] = useState(parsed.language || 'javascript');
  const [codeContent, setCodeContent] = useState(parsed.code || '');

  const editorRef = useRef<HTMLDivElement>(null);
  const isUserTypingRef = useRef(false);

  useEffect(() => {
    if (isUserTypingRef.current) return;
    const { text, hasCode: parsedHasCode, language: parsedLang, code: parsedCode } = splitContentAndCode(value || '');
    setHasCode(parsedHasCode);
    setCodeLanguage(parsedLang);
    setCodeContent(parsedCode);

    if (editorRef.current) {
      const html = markdownToHtml(text);
      if (editorRef.current.innerHTML !== html) {
        editorRef.current.innerHTML = html;
      }
    }
  }, [value]);

  const syncValue = useCallback(
    (newHtmlText: string, codeActive: boolean, lang: string, code: string) => {
      const markdownText = htmlToMarkdown(newHtmlText);
      const combined = joinContentAndCode(markdownText, codeActive, lang, code);
      onChange(combined);
    },
    [onChange]
  );

  const handleEditorInput = () => {
    if (!editorRef.current) return;
    isUserTypingRef.current = true;
    syncValue(editorRef.current.innerHTML, hasCode, codeLanguage, codeContent);
  };

  const handleEditorBlur = () => {
    isUserTypingRef.current = false;
    // Tự động định dạng các ký tự Markdown như `code` thành badge trực quan nếu người dùng gõ phím trực tiếp
    if (editorRef.current) {
      const currentMd = htmlToMarkdown(editorRef.current.innerHTML);
      const reRenderedHtml = markdownToHtml(currentMd);
      if (reRenderedHtml !== editorRef.current.innerHTML) {
        editorRef.current.innerHTML = reRenderedHtml;
      }
    }
  };

  const execFormat = (command: string, val: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, val);
    handleEditorInput();
  };

  const applyInlineCode = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;

    // Kiểm tra xem selection có nằm trong <code> chưa, nếu có thì unwrap
    let parentCode: HTMLElement | null = null;
    let curr: Node | null = range.commonAncestorContainer;
    while (curr && curr !== editorRef.current) {
      if (curr.nodeType === Node.ELEMENT_NODE && (curr as HTMLElement).tagName.toLowerCase() === 'code') {
        parentCode = curr as HTMLElement;
        break;
      }
      curr = curr.parentNode;
    }

    if (parentCode) {
      const text = parentCode.textContent || '';
      const textNode = document.createTextNode(text);
      parentCode.parentNode?.replaceChild(textNode, parentCode);
      handleEditorInput();
      return;
    }

    const selectedText = range.toString();
    const codeNode = document.createElement('code');
    codeNode.className =
      'rounded border border-blue-100 bg-blue-50 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-blue-700';

    if (!selectedText) {
      codeNode.textContent = 'code';
      range.insertNode(codeNode);
      const newRange = document.createRange();
      newRange.selectNodeContents(codeNode);
      selection.removeAllRanges();
      selection.addRange(newRange);
    } else {
      codeNode.textContent = selectedText;
      range.deleteContents();
      range.insertNode(codeNode);

      const spaceNode = document.createTextNode(' ');
      if (codeNode.nextSibling) {
        codeNode.parentNode?.insertBefore(spaceNode, codeNode.nextSibling);
      } else {
        codeNode.parentNode?.appendChild(spaceNode);
      }

      const newRange = document.createRange();
      newRange.setStartAfter(spaceNode);
      newRange.setEndAfter(spaceNode);
      selection.removeAllRanges();
      selection.addRange(newRange);
    }
    handleEditorInput();
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === '`' || e.key === 'e')) {
      e.preventDefault();
      applyInlineCode();
    }
  };

  const handleToggleCodeBlock = () => {
    const nextHasCode = !hasCode;
    setHasCode(nextHasCode);
    const html = editorRef.current ? editorRef.current.innerHTML : '';
    syncValue(html, nextHasCode, codeLanguage, codeContent);
  };

  const handleChangeLanguage = (newLang: string) => {
    setCodeLanguage(newLang);
    const html = editorRef.current ? editorRef.current.innerHTML : '';
    syncValue(html, hasCode, newLang, codeContent);
  };

  const handleChangeCode = (newCode: string) => {
    setCodeContent(newCode);
    const html = editorRef.current ? editorRef.current.innerHTML : '';
    syncValue(html, hasCode, codeLanguage, newCode);
  };

  const handleCodeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const val = target.value;
      const updated = val.substring(0, start) + '  ' + val.substring(end);
      target.value = updated;
      target.selectionStart = target.selectionEnd = start + 2;
      handleChangeCode(updated);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
        {label}
      </label>

      <div className="flex-1 rounded-2xl border border-slate-300/80 bg-white overflow-hidden shadow-xs focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition flex flex-col">
        {/* Toolbar định dạng: B, I, U, </>, Undo, Redo */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
          {/* Nhóm công cụ: B, I, U và </> */}
          <div className="flex items-center gap-1">
            {/* Bold */}
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execFormat('bold');
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-xs font-black text-slate-800 hover:bg-white hover:text-blue-600 hover:shadow-2xs transition cursor-pointer"
              title="In đậm (Ctrl+B)"
            >
              B
            </button>

            {/* Italic */}
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execFormat('italic');
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-xs font-serif italic font-bold text-slate-800 hover:bg-white hover:text-blue-600 hover:shadow-2xs transition cursor-pointer"
              title="In nghiêng (Ctrl+I)"
            >
              I
            </button>

            {/* Underline */}
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execFormat('underline');
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-xs underline font-bold text-slate-800 hover:bg-white hover:text-blue-600 hover:shadow-2xs transition cursor-pointer"
              title="Gạch chân (Ctrl+U)"
            >
              U
            </button>

            {/* Inline Code (Mã nội dòng / Nổi bật từ khóa) */}
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineCode();
              }}
              className="flex h-7 px-2 items-center justify-center rounded border border-blue-200/90 bg-blue-50/80 font-mono text-[11px] font-bold text-blue-700 hover:bg-blue-100 hover:text-blue-800 transition cursor-pointer"
              title="Nổi bật từ khóa (Bôi đen rồi bấm. Bấm lại lần nữa nếu muốn gỡ bỏ  )"
            >
              `Từ khóa`
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1.5" />

            {/* Nút chèn khối code - Nổi bật, đậm nét */}
            <button
              type="button"
              onClick={handleToggleCodeBlock}
              className={`flex items-center gap-1.5 h-7 px-2.5 rounded font-mono text-xs font-bold transition cursor-pointer ${hasCode
                ? 'bg-blue-600 text-white shadow-xs ring-1 ring-blue-700'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-blue-600 hover:border-blue-400'
                }`}
              title={hasCode ? 'Đang mở khối code (bấm để gỡ)' : 'Chèn khối mã code'}
            >
              <span>&lt;/&gt;</span>
              <span>Code</span>
            </button>
          </div>

          {/* Nhóm Undo / Redo */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execFormat('undo');
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:text-slate-800 hover:bg-white transition cursor-pointer"
              title="Hoàn tác (Ctrl+Z)"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execFormat('redo');
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:text-slate-800 hover:bg-white transition cursor-pointer"
              title="Làm lại (Ctrl+Y)"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Vùng soạn thảo văn bản phong phú */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div
            ref={editorRef}
            contentEditable
            onInput={handleEditorInput}
            onBlur={handleEditorBlur}
            onKeyDown={handleEditorKeyDown}
            className={`min-h-[64px] text-xs sm:text-sm text-slate-900 focus:outline-none leading-relaxed empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:font-normal ${isTerm ? 'font-bold' : 'font-normal'
              }`}
            data-placeholder={placeholder}
          />

          {/* Khối code trực tiếp - Giao diện sáng, viền sắc nét, chữ rõ ràng theo ảnh mẫu */}
          {hasCode && (
            <div className="mt-3 overflow-hidden rounded-xl border border-slate-300 bg-slate-50/80 shadow-2xs transition-all focus-within:border-blue-500 focus-within:bg-white focus-within:ring-1 focus-within:ring-blue-500">
              {/* Header thanh chọn ngôn ngữ & nút đóng */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-3 py-1.5">
                <div className="relative inline-flex items-center">
                  <select
                    value={codeLanguage}
                    onChange={(e) => handleChangeLanguage(e.target.value)}
                    className="appearance-none rounded-lg border border-slate-300 bg-white pl-2.5 pr-7 py-1 text-xs font-bold text-slate-800 shadow-2xs focus:border-blue-500 focus:outline-none cursor-pointer hover:bg-slate-50"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-500" />
                </div>

                <button
                  type="button"
                  onClick={handleToggleCodeBlock}
                  className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                  title="Gỡ khối code"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Vùng nhập code Monospace đậm, chữ tối rõ nét trên nền sáng */}
              <div className="p-3">
                <textarea
                  rows={4}
                  value={codeContent}
                  onChange={(e) => handleChangeCode(e.target.value)}
                  onKeyDown={handleCodeKeyDown}
                  placeholder={`// Viết đoạn mã ${codeLanguage} tại đây...\nfunction example() {\n  return true;\n}`}
                  className="w-full resize-y bg-transparent font-mono text-xs font-medium text-slate-900 placeholder:text-slate-400 caret-blue-600 focus:outline-none leading-relaxed"
                  spellCheck={false}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface FlashcardRichCardItemProps {
  index: number;
  totalCards: number;
  card: FlashcardCardItem;
  isDuplicate?: boolean;
  onUpdateCard: (index: number, field: 'term' | 'definition', value: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDeleteCard: (index: number) => void;
}

export const FlashcardRichCardItem: React.FC<FlashcardRichCardItemProps> = ({
  index,
  totalCards,
  card,
  isDuplicate = false,
  onUpdateCard,
  onMoveUp,
  onMoveDown,
  onDeleteCard,
}) => {
  return (
    <div
      className={`rounded-2xl border-2 p-5 shadow-xs transition ${
        isDuplicate
          ? 'border-rose-300 bg-rose-50/40 ring-1 ring-rose-200'
          : 'border-slate-200 bg-blue-50 hover:border-slate-300'
      }`}
    >
      {/* 1. Header của thẻ: Số thứ tự và nút điều khiển */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-6 min-w-6 items-center justify-center rounded-lg px-2 text-xs font-bold text-white shadow-2xs font-mono ${
              isDuplicate ? 'bg-rose-600' : 'bg-blue-600'
            }`}
          >
            #{index + 1}
          </span>
          {isDuplicate && (
            <span className="flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200">
              <AlertCircle className="h-3 w-3 text-rose-600 shrink-0" />
              Trùng thuật ngữ
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
            title="Di chuyển lên trên"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 transition cursor-pointer"
          >
            <MoveUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={index === totalCards - 1}
            title="Di chuyển xuống dưới"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20 transition cursor-pointer"
          >
            <MoveDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteCard(index)}
            title="Xóa thẻ"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer ml-1"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 2. Hai cột: Thuật ngữ (Trái) & Định nghĩa (Phải) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch ">
        <FlashcardRichFieldEditor
          label="Thuật ngữ / Câu hỏi"
          value={card.term}
          onChange={(val) => onUpdateCard(index, 'term', val)}
          placeholder="Nhập thuật ngữ hoặc câu hỏi..."
          isTerm={true}
        />

        <FlashcardRichFieldEditor
          label="Định nghĩa / Giải thích"
          value={card.definition}
          onChange={(val) => onUpdateCard(index, 'definition', val)}
          placeholder="Nhập định nghĩa hoặc giải thích chi tiết..."
          isTerm={false}
        />
      </div>
    </div>
  );
};
