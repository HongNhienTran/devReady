import React, { useState, useMemo } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import clsx from 'clsx';
import {
  CodeExampleItem,
  parseCodeExamplesJson,
  normalizeLineEndings,
} from '@/utils/interleavedCodeUtils';

interface InterleavedCodeRendererProps {
  text?: string | null;
  codeExamples?: string | CodeExampleItem[] | null;
  fallbackLanguage?: string;
  renderUnreferencedCodes?: boolean;
  textClassName?: string;
  className?: string;
}

const CodeBlockViewer: React.FC<{
  item: CodeExampleItem;
}> = ({ item }) => {
  const [copied, setCopied] = useState(false);

  const normalizedCode = useMemo(() => normalizeLineEndings(item.code || ''), [item.code]);
  const codeLines = useMemo(() => {
    const rawLines = normalizedCode.split('\n');
    // Bỏ dòng rỗng dư cuối cùng nếu có để khung hiển thị gọn gàng
    if (rawLines.length > 1 && rawLines[rawLines.length - 1] === '') {
      return rawLines.slice(0, -1);
    }
    return rawLines;
  }, [normalizedCode]);

  const handleCopy = async () => {
    if (!normalizedCode) return;
    try {
      await navigator.clipboard.writeText(normalizedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="my-2.5 rounded-[10px] overflow-hidden border-[1.5px] border-[#334E68] bg-[#1E1E1E] text-[#F1F5F9] shadow-[0_4px_12px_rgba(13,71,122,0.10)]">
      {/* Header Bar */}
      <div className="bg-[#161B22] px-3.5 py-2 border-b border-[#2D3748] flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#1769AA]/25 border border-[#1769AA]/50 text-[#7CC4FA] text-[11px] font-mono font-semibold uppercase">
            <Code2 className="w-3.5 h-3.5 text-[#7CC4FA]" strokeWidth={2} />
            <span>{item.language || 'code'}</span>
          </span>
          <span className="text-[11px] font-mono text-[#8B949E]">{item.id}</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium text-[#C9D1D9] hover:text-[#FFFFFF] bg-[#21262D] hover:bg-[#30363D] border border-[#363B42] transition cursor-pointer"
          title="Sao chép đoạn mã"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#F2BD38]" strokeWidth={2} />
              <span className="text-[#F2BD38]">Đã chép</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Sao chép</span>
            </>
          )}
        </button>
      </div>

      {/* Code Lines with Preserved Newlines, Spaces & Tabs */}
      <div className="py-3 px-2 overflow-x-auto font-mono text-[13px] leading-6 [tab-size:4]">
        <table className="border-collapse w-full">
          <tbody>
            {codeLines.map((line, idx) => (
              <tr key={idx} className="hover:bg-[#2A2D35]/60">
                <td className="pr-3 pl-2.5 text-right select-none text-[#6E7681] text-[12px] w-9 align-top border-r border-[#2D2D2D]">
                  {idx + 1}
                </td>
                <td className="pl-3.5 pr-4 text-[#F1F5F9] whitespace-pre [tab-size:4]">
                  <code>{line.length > 0 ? line : ' '}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * Hiển thị văn bản có nhúng marker {{code:code-1}} xen kẽ với khung CodeBlock giữ nguyên định dạng dòng/tab.
 */
export const InterleavedCodeRenderer: React.FC<InterleavedCodeRendererProps> = ({
  text,
  codeExamples,
  fallbackLanguage = 'javascript',
  renderUnreferencedCodes = false,
  textClassName = 'text-[14.5px] text-[#152B43] leading-relaxed',
  className,
}) => {
  const codeList = useMemo<CodeExampleItem[]>(() => {
    if (!codeExamples) return [];
    if (Array.isArray(codeExamples)) return codeExamples;
    return parseCodeExamplesJson(codeExamples, fallbackLanguage);
  }, [codeExamples, fallbackLanguage]);

  const codeMap = useMemo(() => {
    const map = new Map<string, CodeExampleItem>();
    codeList.forEach((item) => map.set(item.id, item));
    return map;
  }, [codeList]);

  const normalizedText = normalizeLineEndings(text || '');
  const segments = normalizedText ? normalizedText.split(/(\{\{code:[a-zA-Z0-9_-]+\}\})/g) : [];

  const renderedIds = new Set<string>();

  const elements = segments.map((segment, index) => {
    const markerMatch = segment.match(/^\{\{code:([a-zA-Z0-9_-]+)\}\}$/);
    if (markerMatch) {
      const codeId = markerMatch[1];
      renderedIds.add(codeId);
      const found = codeMap.get(codeId);
      if (!found) {
        return (
          <div
            key={index}
            className="my-2 px-3 py-2 rounded-lg bg-[#FFF5D6] border border-[#DC4C4C]/40 text-xs font-mono text-[#DC4C4C]"
          >
            Không tìm thấy đoạn mã cho marker {segment}
          </div>
        );
      }
      return <CodeBlockViewer key={index} item={found} />;
    }

    const cleanedText = segment.replace(/^\n+|\n+$/g, '');
    if (!cleanedText.trim()) return null;

    return (
      <div
        key={index}
        className={clsx('whitespace-pre-wrap break-words', textClassName)}
      >
        {cleanedText}
      </div>
    );
  });

  const unreferencedCodes = renderUnreferencedCodes
    ? codeList.filter((c) => !renderedIds.has(c.id) && c.code.trim().length > 0)
    : [];

  return (
    <div className={clsx('space-y-2', className)}>
      {elements}
      {unreferencedCodes.map((item) => (
        <CodeBlockViewer key={`unref-${item.id}`} item={item} />
      ))}
    </div>
  );
};
