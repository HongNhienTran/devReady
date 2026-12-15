import React, { useMemo } from 'react';
import clsx from 'clsx';
import {
  CodeExampleItem,
  parseCodeExamplesJson,
  normalizeLineEndings,
} from '@/utils/interleavedCodeUtils';
import { CodeBlock } from '@/components/ui/CodeBlock';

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
}> = ({ item }) => (
  <CodeBlock
    className="my-2.5"
    code={normalizeLineEndings(item.code || '')}
    language={item.language || 'code'}
    caption={item.id}
    showLineNumbers
    highlight
    maxHeightClass=""
  />
);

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
