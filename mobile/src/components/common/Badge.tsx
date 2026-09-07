import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'cyan' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'cyan',
  style,
  textStyle,
}) => {
  const getColors = () => {
    switch (variant) {
      case 'cyan':
        return { bg: COLORS.primaryMuted, text: COLORS.primary, border: 'rgba(6, 182, 212, 0.3)' };
      case 'indigo':
        return { bg: COLORS.secondaryMuted, text: COLORS.secondary, border: 'rgba(99, 102, 241, 0.3)' };
      case 'emerald':
        return { bg: COLORS.successMuted, text: COLORS.success, border: 'rgba(16, 185, 129, 0.3)' };
      case 'amber':
        return { bg: COLORS.warningMuted, text: COLORS.warning, border: 'rgba(245, 158, 11, 0.3)' };
      case 'rose':
        return { bg: COLORS.dangerMuted, text: COLORS.danger, border: 'rgba(239, 68, 68, 0.3)' };
      case 'slate':
      default:
        return { bg: COLORS.surfaceLight, text: COLORS.textMuted, border: COLORS.border };
    }
  };

  const colors = getColors();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, borderColor: colors.border },
        style,
      ]}
    >
      <Text style={[styles.text, { color: colors.text }, textStyle]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
