import React from 'react';
import { Text, TextStyle, StyleSheet, Platform, StyleProp } from 'react-native';

interface InlineCodeTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  isBack?: boolean; // Mặt sau không in đậm chữ
}

const INLINE_MARKUP_PATTERN = /`([^`]+)`|\*\*([^*]+)\*\*/g;

export const InlineCodeText: React.FC<InlineCodeTextProps> = ({
  text,
  style,
  isBack = false,
}) => {
  if (!text) return null;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  INLINE_MARKUP_PATTERN.lastIndex = 0;

  while ((match = INLINE_MARKUP_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined) {
      // Inline code: `code`
      parts.push(
        <Text
          key={`${match.index}-${match[0]}`}
          style={[styles.codeText, isBack && styles.codeTextBack]}
        >
          {match[1]}
        </Text>
      );
    } else {
      // In đậm: **text** - Đối với mặt sau ko nên in đậm chữ
      parts.push(
        <Text
          key={`${match.index}-${match[0]}`}
          style={isBack ? styles.plainText : styles.boldText}
        >
          {match[2]}
        </Text>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) {
    return <Text style={style}>{text}</Text>;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <Text style={style}>{parts}</Text>;
};

const styles = StyleSheet.create({
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#1D4ED8',
    backgroundColor: '#EFF6FF',
    fontWeight: '700',
  },
  codeTextBack: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#1D4ED8',
    backgroundColor: '#EFF6FF',
    fontWeight: '500',
  },
  boldText: {
    fontWeight: '800',
  },
  plainText: {
    fontWeight: '400',
  },
});
