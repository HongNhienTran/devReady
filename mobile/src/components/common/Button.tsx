import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}) => {
  const getContainerStyle = (): ViewStyle => {
    let base: ViewStyle = styles.base;

    if (size === 'sm') base = { ...base, paddingVertical: 7, paddingHorizontal: 12 };
    if (size === 'md') base = { ...base, paddingVertical: 11, paddingHorizontal: 16 };
    if (size === 'lg') base = { ...base, paddingVertical: 14, paddingHorizontal: 22 };

    switch (variant) {
      case 'primary':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.border : COLORS.primary,
        };
      case 'secondary':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.borderLight : COLORS.surfaceSecondary,
          borderWidth: 1,
          borderColor: COLORS.border,
        };
      case 'amber':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.border : COLORS.gold,
        };
      case 'outline':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: disabled ? COLORS.border : COLORS.primary,
        };
      case 'danger':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.border : COLORS.danger,
        };
      case 'ghost':
        return {
          ...base,
          backgroundColor: 'transparent',
        };
      default:
        return base;
    }
  };

  const getTextStyle = (): TextStyle => {
    let color = COLORS.textInverse; // White by default for primary/danger
    if (variant === 'secondary') color = COLORS.text;
    if (variant === 'amber') color = '#0F172A';
    if (variant === 'outline' || variant === 'ghost') color = COLORS.primary;
    if (disabled) color = COLORS.textSubtle;

    return {
      fontSize: size === 'sm' ? FONT_SIZES.sm : size === 'lg' ? FONT_SIZES.md + 1 : FONT_SIZES.md,
      fontWeight: '600',
      color,
    };
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? COLORS.primary : COLORS.textInverse}
        />
      ) : (
        <>
          {icon}
          <Text style={[getTextStyle(), icon ? { marginLeft: SPACING.sm } : null, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
