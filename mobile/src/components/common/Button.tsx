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
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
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

    if (size === 'sm') base = { ...base, paddingVertical: 8, paddingHorizontal: 12 };
    if (size === 'md') base = { ...base, paddingVertical: 12, paddingHorizontal: 16 };
    if (size === 'lg') base = { ...base, paddingVertical: 16, paddingHorizontal: 24 };

    switch (variant) {
      case 'primary':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.surfaceLight : COLORS.primary,
        };
      case 'secondary':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.surfaceLight : COLORS.secondary,
        };
      case 'outline':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: disabled ? COLORS.surfaceLight : COLORS.primary,
        };
      case 'danger':
        return {
          ...base,
          backgroundColor: disabled ? COLORS.surfaceLight : COLORS.danger,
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
    let color = COLORS.text;
    if (variant === 'outline') color = COLORS.primary;
    if (variant === 'primary') color = '#0F172A'; // dark text on cyan
    if (disabled) color = COLORS.textSubtle;

    return {
      fontSize: size === 'sm' ? FONT_SIZES.sm : size === 'lg' ? FONT_SIZES.lg : FONT_SIZES.md,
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
          color={variant === 'primary' ? '#0F172A' : COLORS.text}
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
