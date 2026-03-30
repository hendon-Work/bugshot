import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors } from '../../constants/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}: ButtonProps) {
  const variantStyles = {
    primary: {
      container: styles.primaryContainer,
      text: styles.primaryText,
    },
    secondary: {
      container: styles.secondaryContainer,
      text: styles.secondaryText,
    },
    danger: {
      container: styles.dangerContainer,
      text: styles.dangerText,
    },
    ghost: {
      container: styles.ghostContainer,
      text: styles.ghostText,
    },
  };

  const sizeStyles = {
    sm: { container: styles.smContainer, text: styles.smText },
    md: { container: styles.mdContainer, text: styles.mdText },
    lg: { container: styles.lgContainer, text: styles.lgText },
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.base,
        variantStyles[variant].container,
        sizeStyles[size].container,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.baseText,
              variantStyles[variant].text,
              sizeStyles[size].text,
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  baseText: {
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.5,
  },
  // Variants
  primaryContainer: {
    backgroundColor: colors.primary,
    borderRadius: 11,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryContainer: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  secondaryText: {
    color: colors.textPrimary,
  },
  dangerContainer: {
    backgroundColor: 'rgba(255,59,92,0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,59,92,0.15)',
  },
  dangerText: {
    color: colors.error,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: colors.primaryLight,
  },
  // Sizes
  smContainer: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  smText: {
    fontSize: 12,
  },
  mdContainer: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  mdText: {
    fontSize: 13,
  },
  lgContainer: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  lgText: {
    fontSize: 14,
  },
});
