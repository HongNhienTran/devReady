import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'cyan' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate' | 'blue';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'blue',
  style,
  textStyle,
}) => {
  const getColors = () => {
    switch (variant) {
      case 'blue':
      case 'cyan':
        return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' };
      case 'indigo':
        return { bg: '#EEF2FF', text: '#4338CA', border: '#C7D2FE' };
      case 'emerald':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'amber':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'rose':
        return { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' };
      case 'slate':
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };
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
    letterSpacing: 0.2,
  },
});
