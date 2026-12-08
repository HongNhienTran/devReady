import React, { useState, useRef, useEffect } from 'react';
import {
  Code2,
  Plus,
  Eye,
  PencilLine,
} from 'lucide-react';
import clsx from 'clsx';
import {
  EditorBlock,
  CodeExampleItem,
  INLINE_CODE_LANGUAGE_OPTIONS,
  createCodeBlock,
  createEmptyTextBlock,
  normalizeEditorBlocks,
  normalizeCodeLanguage,
  getSerializedLength,
} from '@/utils/interleavedCodeUtils';
import { InterleavedCodeRenderer } from './InterleavedCodeRenderer';
import { CodeEditor } from '@/components/ui/CodeBlock';

const CODE_EDITOR_LANGUAGES = INLINE_CODE_LANGUAGE_OPTIONS.map((opt) => ({ id: opt.value, label: opt.label }));

interface InterleavedCodeEditorProps {
  label: string;
  labelIcon?: React.ReactNode;
  required?: boolean;
  blocks: EditorBlock[];
  onChange: (nextBlocks: EditorBlock[]) => void;
  blockIdMap: Record<string, string>;
  allCodeExamples: CodeExampleItem[];
  serializedPreviewText: string;
  defaultLanguage?: string;
  placeholder?: string;
  maxLength?: number;
  minTextHeight?: number;
  error?: string;
  disabled?: boolean;
}

const AutoGrowTextSegment: React.FC<{
  value: string;
  placeholder?: string;
  minHeight: number;
  disabled?: boolean;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
  onFocus?: () => void;
  onSelectCursor?: (pos: number) => void;
  onChange: (nextVal: string) => void;
  onPasteFenceOrMarker?: (rawText: string) => boolean;
}> = ({
  value,
  placeholder,
  minHeight,
  disabled,
  inputRef,
  onFocus,
  onSelectCursor,
  onChange,
  onPasteFenceOrMarker,
}) => {
    const localRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
      const el = localRef.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${Math.max(minHeight, el.scrollHeight)}px`;
    }, [value, minHeight]);

    return (
      <textarea
        ref={(el) => {
          localRef.current = el;
          inputRef?.(el);
        }}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onFocus={onFocus}
        onClick={(e) => onSelectCursor?.(e.currentTarget.selectionStart)}
        onKeyUp={(e) => onSelectCursor?.(e.currentTarget.selectionStart)}
        onChange={(e) => {
          const nextVal = e.target.value;
          onSelectCursor?.(e.target.selectionStart);
          // Nếu người dùng gõ hoặc dán marker {{code:...}} hoặc ```lang...```, tự động chuyển thành khung code trực quan
          if (onPasteFenceOrMarker && onPasteFenceOrMarker(nextVal)) {
            return;
          }
          onChange(nextVal);
        }}
        style={{ minHeight: `${minHeight}px` }}
        className="w-full px-3.5 py-2.5 bg-transparent text-[14.5px] leading-relaxed text-[#152B43] placeholder:text-[#8296AA] outline-none resize-none overflow-hidden"
      />
    );
  };

const InlineCodeBlockFrame: React.FC<{
  codeId: string;
  language: string;
  code: string;
  disabled?: boolean;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
  onLanguageChange: (lang: string) => void;
  onCodeChange: (code: string) => void;
  onRemove: () => void;
}> = ({
  codeId,
  language,
  code,
  disabled,
  inputRef,
  onLanguageChange,
  onCodeChange,
  onRemove,
}) => {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;

      // Phím Tab: Thụt đầu dòng 4 spaces (hoặc thụt nhiều dòng nếu đang bôi đen)
      if (e.key === 'Tab') {
        e.preventDefault();
        const indentUnit = '    ';

        if (start !== end && code.slice(start, end).includes('\n')) {
          const beforeSelection = code.slice(0, start);
          const lineStart = beforeSelection.lastIndexOf('\n') + 1;
          const selectedBlock = code.slice(lineStart, end);

          if (e.shiftKey) {
            const unindented = selectedBlock
              .split('\n')
              .map((line) => line.replace(/^( {1,4}|\t)/, ''))
              .join('\n');
            const nextCode = code.slice(0, lineStart) + unindented + code.slice(end);
            onCodeChange(nextCode);
            requestAnimationFrame(() => {
              if (textareaRef.current) {
                textareaRef.current.selectionStart = lineStart;
                textareaRef.current.selectionEnd = lineStart + unindented.length;
              }
            });
          } else {
            const indented = selectedBlock
              .split('\n')
              .map((line) => indentUnit + line)
              .join('\n');
            const nextCode = code.slice(0, lineStart) + indented + code.slice(end);
            onCodeChange(nextCode);
            requestAnimationFrame(() => {
              if (textareaRef.current) {
                textareaRef.current.selectionStart = lineStart;
                textareaRef.current.selectionEnd = lineStart + indented.length;
              }
            });
          }
          return;
        }

        if (e.shiftKey) {
          const lineStart = code.lastIndexOf('\n', start - 1) + 1;
          const currentLinePrefix = code.slice(lineStart, start);
          const match = currentLinePrefix.match(/^( {1,4}|\t)/);
          if (match) {
            const removeLen = match[0].length;
            const nextCode =
              code.slice(0, lineStart) + code.slice(lineStart + removeLen);
            onCodeChange(nextCode);
            requestAnimationFrame(() => {
              if (textareaRef.current) {
                const nextCursor = Math.max(lineStart, start - removeLen);
                textareaRef.current.selectionStart = nextCursor;
                textareaRef.current.selectionEnd = nextCursor;
              }
            });
          }
          return;
        }

        const nextCode = `${code.slice(0, start)}${indentUnit}${code.slice(end)}`;
        onCodeChange(nextCode);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            const nextPos = start + indentUnit.length;
            textareaRef.current.selectionStart = nextPos;
            textareaRef.current.selectionEnd = nextPos;
          }
        });
        return;
      }

      // Phím Enter: Tự động giữ mức thụt đầu dòng của dòng hiện tại (và cộng thêm 4 spaces sau dấu { hoặc :)
      if (e.key === 'Enter') {
        e.preventDefault();
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const currentLineBeforeCursor = code.slice(lineStart, start);
        const leadingSpacesMatch = currentLineBeforeCursor.match(/^[ \t]*/);
        const currentIndent = leadingSpacesMatch ? leadingSpacesMatch[0] : '';
        const trimmedBefore = currentLineBeforeCursor.trimEnd();
        const extraIndent =
          trimmedBefore.endsWith('{') || trimmedBefore.endsWith(':') ? '    ' : '';

        const insertStr = `\n${currentIndent}${extraIndent}`;
        const nextCode = `${code.slice(0, start)}${insertStr}${code.slice(end)}`;
        onCodeChange(nextCode);

        requestAnimationFrame(() => {
          if (textareaRef.current) {
            const nextPos = start + insertStr.length;
            textareaRef.current.selectionStart = nextPos;
            textareaRef.current.selectionEnd = nextPos;
          }
        });
      }
    };

    return (
      <CodeEditor
        className="mx-3 my-2"
        value={code}
        onChange={onCodeChange}
        language={language}
        onChangeLanguage={onLanguageChange}
        languages={CODE_EDITOR_LANGUAGES}
        disabled={disabled}
        textareaRef={(el) => {
          textareaRef.current = el;
          inputRef?.(el);
        }}
        onKeyDown={handleKeyDown}
        headerExtra={
          <span
            title="Vị trí marker sẽ lưu xuống CSDL"
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 font-mono text-[11px] font-semibold text-slate-300"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
            <span>{`{{code:${codeId}}}`}</span>
          </span>
        }
        placeholder={`// Nhập mã nguồn cho ${codeId} (hỗ trợ Enter xuống dòng & phím Tab thụt lề)...`}
        rows={5}
        minLines={5}
        minHeight={140}
        showLineNumbers
        showCopy
        showStats={false}
        showClear={false}
        autoGrow
        onRemove={onRemove}
        removeTitle="Xóa khung code này"
      />
    );
  };

/**
 * Trình soạn thảo xen kẽ Văn bản & Khung Code:
 * - Trên giao diện Admin: hiển thị trực tiếp các khung Code tối xen kẽ giữa các đoạn giải thích.
 * - Khi lưu CSDL: tự động thay vị trí khung Code bằng {{code:code-1}}, {{code:code-2}} và xuất JSON mảng codeExamples.
 */
export const InterleavedCodeEditor: React.FC<InterleavedCodeEditorProps> = ({
  label,
  labelIcon,
  required = false,
  blocks,
  onChange,
  blockIdMap,
  allCodeExamples,
  serializedPreviewText,
  defaultLanguage = 'javascript',
  placeholder = 'Nhập nội dung...',
  maxLength = 2000,
  minTextHeight = 120,
  error,
  disabled = false,
}) => {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [activeBlockUid, setActiveBlockUid] = useState<string | null>(null);
  const [activeCursorPos, setActiveCursorPos] = useState<number | null>(null);

  const textRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const codeRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const pendingFocusCodeUid = useRef<string | null>(null);

  useEffect(() => {
    if (pendingFocusCodeUid.current) {
      const uid = pendingFocusCodeUid.current;
      const el = codeRefs.current[uid];
      if (el) {
        el.focus();
        pendingFocusCodeUid.current = null;
      }
    }
  }, [blocks]);

  const codeBlockCount = blocks.filter((b) => b.type === 'code').length;
  const charCount = getSerializedLength(blocks, blockIdMap);

  /**
   * Chèn khung code mới ngay tại vị trí con trỏ trong đoạn văn bản đang đặt trỏ chuột
   * (hoặc chèn vào cuối nếu chưa đặt con trỏ).
   */
  const handleInsertCodeAtCursor = () => {
    if (disabled) return;
    if (isPreviewMode) setIsPreviewMode(false);

    const newCodeBlk = createCodeBlock(defaultLanguage, '');
    pendingFocusCodeUid.current = newCodeBlk.uid;

    const targetIndex = activeBlockUid
      ? blocks.findIndex((b) => b.uid === activeBlockUid && b.type === 'text')
      : -1;

    if (targetIndex >= 0) {
      const targetBlk = blocks[targetIndex];
      if (targetBlk.type === 'text') {
        const splitPos =
          activeCursorPos !== null
            ? Math.min(Math.max(0, activeCursorPos), targetBlk.text.length)
            : targetBlk.text.length;

        const beforeText = targetBlk.text.slice(0, splitPos);
        const afterText = targetBlk.text.slice(splitPos);

        const nextBlocks = [
          ...blocks.slice(0, targetIndex),
          createEmptyTextBlock(beforeText),
          newCodeBlk,
          createEmptyTextBlock(afterText),
          ...blocks.slice(targetIndex + 1),
        ];
        onChange(normalizeEditorBlocks(nextBlocks));
        return;
      }
    }

    // Mặc định chèn vào cuối đoạn văn bản cuối cùng
    const lastIdx = blocks.length - 1;
    const lastBlk = blocks[lastIdx];
    if (lastBlk && lastBlk.type === 'text') {
      const nextBlocks = [
        ...blocks.slice(0, lastIdx),
        lastBlk,
        newCodeBlk,
        createEmptyTextBlock(''),
      ];
      onChange(normalizeEditorBlocks(nextBlocks));
    } else {
      onChange(normalizeEditorBlocks([...blocks, newCodeBlk, createEmptyTextBlock('')]));
    }
  };

  /**
   * Tự động biến đổi nếu người dùng gõ hoặc paste trực tiếp {{code:code-1}} hoặc ```js ... ``` vào ô văn bản!
   */
  const handleAutoConvertInlineSyntax = (blockIndex: number, rawText: string): boolean => {
    // 1. Phát hiện markdown code fence ```lang\n...\n```
    const fenceRegex = /```([a-zA-Z0-9#+_-]*)\n([\s\S]*?)```/;
    const fenceMatch = rawText.match(fenceRegex);
    if (fenceMatch && fenceMatch.index !== undefined) {
      const before = rawText.slice(0, fenceMatch.index).replace(/\n$/, '');
      const lang = fenceMatch[1]
        ? normalizeCodeLanguage(fenceMatch[1])
        : defaultLanguage;
      const codeBody = fenceMatch[2].replace(/\n$/, '');
      const after = rawText.slice(fenceMatch.index + fenceMatch[0].length).replace(/^\n/, '');

      const newCodeBlk = createCodeBlock(lang, codeBody);
      pendingFocusCodeUid.current = newCodeBlk.uid;

      const nextBlocks = [
        ...blocks.slice(0, blockIndex),
        createEmptyTextBlock(before),
        newCodeBlk,
        createEmptyTextBlock(after),
        ...blocks.slice(blockIndex + 1),
      ];
      onChange(normalizeEditorBlocks(nextBlocks));
      return true;
    }

    // 2. Phát hiện người dùng gõ hoặc dán marker {{code:code-1}}
    const markerRegex = /\{\{code:([a-zA-Z0-9_-]+)\}\}/;
    const markerMatch = rawText.match(markerRegex);
    if (markerMatch && markerMatch.index !== undefined) {
      const splitTokens = rawText.split(/(\{\{code:[a-zA-Z0-9_-]+\}\})/g);
      const expanded: EditorBlock[] = [];
      let firstNewCodeUid: string | null = null;

      for (const token of splitTokens) {
        if (/^\{\{code:[a-zA-Z0-9_-]+\}\}$/.test(token)) {
          const cBlk = createCodeBlock(defaultLanguage, '');
          if (!firstNewCodeUid) firstNewCodeUid = cBlk.uid;
          expanded.push(cBlk);
        } else {
          expanded.push(createEmptyTextBlock(token.replace(/^\n|\n$/g, '')));
        }
      }

      if (firstNewCodeUid) {
        pendingFocusCodeUid.current = firstNewCodeUid;
      }

      const nextBlocks = [
        ...blocks.slice(0, blockIndex),
        ...expanded,
        ...blocks.slice(blockIndex + 1),
      ];
      onChange(normalizeEditorBlocks(nextBlocks));
      return true;
    }

    return false;
  };

  const updateTextSegment = (index: number, nextText: string) => {
    const next = blocks.map((blk, i) =>
      i === index && blk.type === 'text' ? { ...blk, text: nextText } : blk
    );
    onChange(next);
  };

  const updateCodeSegment = (
    index: number,
    patch: Partial<{ language: string; code: string }>
  ) => {
    const next = blocks.map((blk, i) =>
      i === index && blk.type === 'code' ? { ...blk, ...patch } : blk
    );
    onChange(next);
  };

  const removeCodeSegment = (index: number) => {
    const filtered = blocks.filter((_, i) => i !== index);
    onChange(normalizeEditorBlocks(filtered));
  };

  return (
    <div className="w-full">
      {/* Top Field Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="flex items-center gap-2 text-[14px] font-semibold text-[#152B43]">
          {labelIcon && (
            <span className="text-[#1769AA] flex items-center shrink-0">{labelIcon}</span>
          )}
          <span>
            {label}
            {required && (
              <span className="text-[#DC4C4C] ml-1" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>

        {/* Action Buttons: Insert Code Block & Toggle Live Preview */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={handleInsertCodeAtCursor}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] bg-[#E8F2FC] hover:bg-[#D4E7FA] border border-[#7AA6CC] text-[#0D477A] text-xs font-semibold transition duration-150 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#1769AA]" strokeWidth={2.3} />
            <Code2 className="w-3.5 h-3.5 text-[#1769AA]" strokeWidth={2} />
            <span>Chèn Code</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPreviewMode((prev) => !prev)}
            className={clsx(
              'inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border text-xs font-semibold transition duration-150 cursor-pointer',
              isPreviewMode
                ? 'bg-[#1769AA] border-[#1769AA] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border-[#8CB3D4] text-[#40566D] hover:border-[#1769AA] hover:text-[#1769AA]'
            )}
          >
            {isPreviewMode ? (
              <>
                <PencilLine className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Quay lại soạn thảo</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Xem trước</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Editor / Preview Container */}
      <div
        className={clsx(
          'rounded-[10px] bg-[#FFFFFF] border-[1.5px] transition duration-150 overflow-hidden',
          error
            ? 'border-[#DC4C4C] focus-within:border-[#DC4C4C] focus-within:ring-[3px] focus-within:ring-[#DC4C4C]/15'
            : 'border-[#8CB3D4] hover:border-[#1769AA] focus-within:border-[#1769AA] focus-within:ring-[3px] focus-within:ring-[#1769AA]/15'
        )}
      >
        {isPreviewMode ? (
          <div className="p-4 min-h-[120px] bg-[#FBFDFF]">
            {serializedPreviewText.trim() ? (
              <InterleavedCodeRenderer
                text={serializedPreviewText}
                codeExamples={allCodeExamples}
                fallbackLanguage={defaultLanguage}
              />
            ) : (
              <p className="text-[14px] text-[#8296AA] italic">
                Chưa có nội dung để xem trước...
              </p>
            )}
          </div>
        ) : (
          <div className="py-1">
            {blocks.map((blk, idx) => {
              if (blk.type === 'text') {
                const isOnlyBlock = blocks.length === 1;
                const isFirstBlock = idx === 0;
                const segMinHeight = isOnlyBlock
                  ? minTextHeight
                  : isFirstBlock
                    ? Math.max(68, Math.round(minTextHeight * 0.55))
                    : 52;

                const segPlaceholder = isFirstBlock
                  ? placeholder
                  : 'Nhập tiếp nội dung giải thích sau đoạn code (nếu có)...';

                return (
                  <AutoGrowTextSegment
                    key={blk.uid}
                    value={blk.text}
                    placeholder={segPlaceholder}
                    minHeight={segMinHeight}
                    disabled={disabled}
                    inputRef={(el) => {
                      textRefs.current[blk.uid] = el;
                    }}
                    onFocus={() => setActiveBlockUid(blk.uid)}
                    onSelectCursor={(pos) => {
                      setActiveBlockUid(blk.uid);
                      setActiveCursorPos(pos);
                    }}
                    onChange={(val) => updateTextSegment(idx, val)}
                    onPasteFenceOrMarker={(raw) =>
                      handleAutoConvertInlineSyntax(idx, raw)
                    }
                  />
                );
              }

              const codeId = blockIdMap[blk.uid] || 'code-1';
              return (
                <InlineCodeBlockFrame
                  key={blk.uid}
                  codeId={codeId}
                  language={blk.language}
                  code={blk.code}
                  disabled={disabled}
                  inputRef={(el) => {
                    codeRefs.current[blk.uid] = el;
                  }}
                  onLanguageChange={(lang) =>
                    updateCodeSegment(idx, { language: lang })
                  }
                  onCodeChange={(nextCode) =>
                    updateCodeSegment(idx, { code: nextCode })
                  }
                  onRemove={() => removeCodeSegment(idx)}
                />
              );
            })}
          </div>
        )}

        {/* Subtle Footer Info Bar */}
        <div className="px-3.5 py-1.5 bg-[#F5F9FD] border-t border-[#D8E5F1] flex items-center justify-between gap-2 text-xs">
          <span className="text-[#40566D] font-medium truncate">
            {codeBlockCount > 0 && (
              'Mẹo: Đặt con trỏ tại vị trí bất kỳ và bấm "+ Chèn khung Code" hoặc gõ {{code:code-1}}'
            )}
          </span>

          <span className="text-[#6E859C] font-medium tabular-nums shrink-0">
            {charCount} / {maxLength}
          </span>
        </div>
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-[#DC4C4C]">{error}</p>
      )}
    </div>
  );
};
