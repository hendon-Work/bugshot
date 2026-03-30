import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

interface BadgeProps {
  label: string;
  color: string;
  bgColor: string;
  icon?: string;
  style?: ViewStyle;
  size?: 'sm' | 'md';
}

export function Badge({ label, color, bgColor, icon, style, size = 'sm' }: BadgeProps) {
  return (
    <View style={[styles.base, { backgroundColor: bgColor }, size === 'md' && styles.md, style]}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={[styles.label, { color }, size === 'md' && styles.mdLabel]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
  },
  md: {
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  icon: {
    fontSize: 10,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
  },
  mdLabel: {
    fontSize: 11,
  },
});
