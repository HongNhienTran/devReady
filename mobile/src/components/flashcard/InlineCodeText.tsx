import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  StyleProp,
  TextStyle,
  Linking,
  Image,
} from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface InlineCodeTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  isBack?: boolean; // Mặt sau không in đậm chữ
}

// Regex nhận diện các thành phần inline:
// 1,2: ![alt](url) -> Image
// 3,4: [text](url) -> Link
// 5: `code` -> Inline code
// 6,7: ***bold_italic*** hoặc ___bold_italic___
// 8,9: **bold** hoặc __bold__
// 10: ~~strikethrough~~
// 11,12: *italic* hoặc _italic_
const INLINE_REGEX =
  /!\[([^\]]*)\]\(([^)]+)\)|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*\*([^*]+)\*\*\*|___([^_]+)___|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*]+)\*|_([^_]+)_/g;

export const InlineCodeText: React.FC<InlineCodeTextProps> = ({
  text,
  style,
  isBack = false,
}) => {
  if (!text) return null;

  // Hàm render các cú pháp inline (chữ đậm, nghiêng, code, link, ảnh...)
  const renderInline = (inlineText: string, keyPrefix = 'inline'): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    INLINE_REGEX.lastIndex = 0;

    while ((match = INLINE_REGEX.exec(inlineText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(inlineText.slice(lastIndex, match.index));
      }

      const key = `${keyPrefix}-${match.index}`;

      if (match[0].startsWith('!') && match[2] !== undefined) {
        // 4. Hình ảnh: ![alt](url)
        const alt = match[1];
        const url = match[2].trim();
        parts.push(
          <View key={key} style={styles.imageWrapper}>
            <Image source={{ uri: url }} style={styles.image} resizeMode="contain" />
            {alt ? <Text style={styles.imageCaption}>{alt}</Text> : null}
          </View>
        );
      } else if (match[3] !== undefined && match[4] !== undefined) {
        // 4. Liên kết: [text](url)
        const linkLabel = match[3];
        const linkUrl = match[4].trim();
        parts.push(
          <Text
            key={key}
            style={styles.linkText}
            onPress={() => {
              if (linkUrl.startsWith('http://') || linkUrl.startsWith('https://')) {
                Linking.openURL(linkUrl).catch(() => {});
              }
            }}
          >
            {linkLabel}
          </Text>
        );
      } else if (match[5] !== undefined) {
        // 6. Mã code trên dòng (Inline Code): `code`
        parts.push(
          <Text
            key={key}
            style={[styles.inlineCode, isBack && styles.inlineCodeBack]}
          >
            {` ${match[5]} `}
          </Text>
        );
      } else if (match[6] !== undefined || match[7] !== undefined) {
        // 2. Đậm và nghiêng: ***text*** hoặc ___text___
        const content = match[6] || match[7];
        parts.push(
          <Text
            key={key}
            style={styles.boldItalicText}
          >
            {content}
          </Text>
        );
      } else if (match[8] !== undefined || match[9] !== undefined) {
        // 2. Bôi đậm: **text** hoặc __text__
        const content = match[8] || match[9];
        parts.push(
          <Text
            key={key}
            style={styles.boldText}
          >
            {content}
          </Text>
        );
      } else if (match[10] !== undefined) {
        // 2. Gạch ngang: ~~text~~
        parts.push(
          <Text key={key} style={styles.strikethroughText}>
            {match[10]}
          </Text>
        );
      } else if (match[11] !== undefined || match[12] !== undefined) {
        // 2. In nghiêng: *text* hoặc _text_
        const content = match[11] || match[12];
        parts.push(
          <Text key={key} style={styles.italicText}>
            {content}
          </Text>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < inlineText.length) {
      parts.push(inlineText.slice(lastIndex));
    }

    return parts.length > 0 ? parts : [inlineText];
  };

  // Kiểm tra xem văn bản có chứa cấu trúc Markdown đa dòng/khối không
  const hasBlockMarkdown =
    text.includes('\n') ||
    text.includes('```') ||
    /^(\s{0,3}(#{1,6}|[-*+]|\d+\.|>|---|\*\*\*|___|\|))\s/m.test(text);

  // Nếu là câu đơn giản ngắn trên 1 dòng, render nhanh dạng inline giữ nguyên style của màn cha
  if (!hasBlockMarkdown) {
    return <Text style={style}>{renderInline(text)}</Text>;
  }

  // Tách văn bản thành các khối (Code blocks và các đoạn thông thường)
  const segments = text.split(/(```[\s\S]*?```)/g);
  const elements: React.ReactNode[] = [];

  segments.forEach((segment, segIdx) => {
    if (!segment) return;

    // 6. Khối mã nguồn (Code Blocks): ```lang ... ```
    if (segment.startsWith('```') && segment.endsWith('```')) {
      const inner = segment.slice(3, -3);
      const firstLineBreak = inner.indexOf('\n');
      let lang = '';
      let code = inner;
      if (firstLineBreak !== -1) {
        lang = inner.slice(0, firstLineBreak).trim();
        code = inner.slice(firstLineBreak + 1);
      }
      elements.push(
        <View key={`codeblock-${segIdx}`} style={styles.codeBlockContainer}>
          {lang ? <Text style={styles.codeBlockLang}>{lang.toUpperCase()}</Text> : null}
          <Text style={styles.codeBlockText}>{code.trimEnd()}</Text>
        </View>
      );
      return;
    }

    // Xử lý từng dòng cho các phần tử block khác
    const lines = segment.split('\n');
    let lineIdx = 0;

    while (lineIdx < lines.length) {
      const line = lines[lineIdx];
      const trimmed = line.trim();
      const lineKey = `seg-${segIdx}-line-${lineIdx}`;

      // Bỏ qua dòng trống nhưng vẫn giữ khoảng cách nhẹ
      if (!trimmed) {
        elements.push(<View key={lineKey} style={styles.emptyLine} />);
        lineIdx++;
        continue;
      }

      // 8. Đường kẻ ngang (Horizontal Rules): ---, ***, ___
      if (/^(---|___|\*\*\*)$/.test(trimmed)) {
        elements.push(<View key={lineKey} style={styles.horizontalRule} />);
        lineIdx++;
        continue;
      }

      // 1. Tiêu đề (Headings): #, ##, ###
      if (/^#{1,6}\s+/.test(trimmed)) {
        const level = trimmed.match(/^(#{1,6})\s+/)?.[1].length || 1;
        const headingText = trimmed.replace(/^#{1,6}\s+/, '');
        const headingStyle =
          level === 1
            ? isBack ? styles.h1Back : styles.h1
            : level === 2
            ? isBack ? styles.h2Back : styles.h2
            : isBack ? styles.h3Back : styles.h3;

        elements.push(
          <Text key={lineKey} style={headingStyle}>
            {renderInline(headingText, lineKey)}
          </Text>
        );
        lineIdx++;
        continue;
      }

      // 5. Khối trích dẫn (Blockquotes): > quote
      if (/^>\s?/.test(trimmed)) {
        const quoteText = trimmed.replace(/^>\s?/, '');
        elements.push(
          <View key={lineKey} style={styles.blockquoteContainer}>
            <Text style={styles.blockquoteText}>
              {renderInline(quoteText, lineKey)}
            </Text>
          </View>
        );
        lineIdx++;
        continue;
      }

      // 3. Danh sách không thứ tự (Unordered Lists): *, +, -
      const unorderedMatch = line.match(/^(\s*)([-*+])\s+(.*)/);
      if (unorderedMatch) {
        const indentLevel = Math.min(3, Math.floor(unorderedMatch[1].length / 2));
        const itemContent = unorderedMatch[3];
        elements.push(
          <View
            key={lineKey}
            style={[styles.listItemRow, { marginLeft: indentLevel * 14 }]}
          >
            <Text style={styles.bulletSymbol}>•</Text>
            <Text style={[styles.listContentText, style, { textAlign: 'left' }]}>
              {renderInline(itemContent, lineKey)}
            </Text>
          </View>
        );
        lineIdx++;
        continue;
      }

      // 3. Danh sách có thứ tự (Ordered Lists): 1. , 2.
      const orderedMatch = line.match(/^(\s*)(\d+)\.\s+(.*)/);
      if (orderedMatch) {
        const indentLevel = Math.min(3, Math.floor(orderedMatch[1].length / 2));
        const orderNum = orderedMatch[2];
        const itemContent = orderedMatch[3];
        elements.push(
          <View
            key={lineKey}
            style={[styles.listItemRow, { marginLeft: indentLevel * 14 }]}
          >
            <Text style={styles.numberSymbol}>{orderNum}.</Text>
            <Text style={[styles.listContentText, style, { textAlign: 'left' }]}>
              {renderInline(itemContent, lineKey)}
            </Text>
          </View>
        );
        lineIdx++;
        continue;
      }

      // 7. Bảng (Tables): | Cột 1 | Cột 2 |
      if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|')) {
        // Bỏ qua dòng phân cách: |---|---|
        if (/^\|(\s*:?-+:?\s*\|)+$/.test(trimmed)) {
          lineIdx++;
          continue;
        }

        const cells = trimmed
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());

        elements.push(
          <View key={lineKey} style={styles.tableRow}>
            {cells.map((cell, cIdx) => (
              <View key={`${lineKey}-cell-${cIdx}`} style={styles.tableCell}>
                <Text style={styles.tableCellText}>
                  {renderInline(cell, `${lineKey}-cell-${cIdx}`)}
                </Text>
              </View>
            ))}
          </View>
        );
        lineIdx++;
        continue;
      }

      // Đoạn văn thông thường
      elements.push(
        <Text key={lineKey} style={[styles.paragraph, style]}>
          {renderInline(line, lineKey)}
        </Text>
      );
      lineIdx++;
    }
  });

  return <View style={styles.container}>{elements}</View>;
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  paragraph: {
    marginVertical: 2,
    lineHeight: 24,
    color: '#1E293B',
  },
  emptyLine: {
    height: 6,
  },

  // 1. Headings
  h1: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 10,
    marginBottom: 4,
  },
  h1Back: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 8,
    marginBottom: 4,
  },
  h2: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
    marginBottom: 4,
  },
  h2Back: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 6,
    marginBottom: 3,
  },
  h3: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 6,
    marginBottom: 2,
  },
  h3Back: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    marginTop: 4,
    marginBottom: 2,
  },

  // 2. Emphasis
  boldText: {
    fontWeight: 'bold',
    color: '#0F172A',
  },
  boldItalicText: {
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#0F172A',
  },
  italicText: {
    fontStyle: 'italic',
  },
  strikethroughText: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },

  // 3. Lists
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 2,
    paddingRight: SPACING.sm,
  },
  bulletSymbol: {
    fontSize: 16,
    color: COLORS.primary,
    marginRight: 8,
    lineHeight: 22,
  },
  numberSymbol: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 6,
    lineHeight: 22,
  },
  listContentText: {
    flex: 1,
    lineHeight: 22,
    color: '#1E293B',
  },

  // 4. Links & Images
  linkText: {
    color: '#2563EB',
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  imageWrapper: {
    marginVertical: SPACING.sm,
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: RADIUS.md,
  },
  imageCaption: {
    fontSize: FONT_SIZES.xs,
    color: '#64748B',
    marginTop: 4,
    fontStyle: 'italic',
  },

  // 5. Blockquotes
  blockquoteContainer: {
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
    backgroundColor: '#F8FAFC',
    paddingLeft: SPACING.sm + 2,
    paddingVertical: 4,
    marginVertical: 4,
    borderRadius: 2,
  },
  blockquoteText: {
    fontStyle: 'italic',
    color: '#475569',
    lineHeight: 22,
  },

  // 6. Code
  inlineCode: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#1D4ED8',
    backgroundColor: '#EFF6FF',
    fontWeight: '700',
  },
  inlineCodeBack: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#1D4ED8',
    backgroundColor: '#EFF6FF',
    fontWeight: '500',
  },
  codeBlockContainer: {
    backgroundColor: '#0F172A',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: '#334155',
  },
  codeBlockLang: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 4,
  },
  codeBlockText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    color: '#F8FAFC',
    lineHeight: 20,
  },

  // 7. Tables
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  tableCell: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
  },
  tableCellText: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 18,
  },

  // 8. Horizontal Rules
  horizontalRule: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: SPACING.md,
    width: '100%',
  },
});
