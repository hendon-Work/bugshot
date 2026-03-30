import React from 'react';
import { TouchableOpacity, View, StyleSheet, Animated } from 'react-native';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  activeColor?: string;
}

export function Toggle({ value, onValueChange, activeColor = '#0052CC' }: ToggleProps) {
  return (
    <TouchableOpacity
      onPress={() => onValueChange(!value)}
      activeOpacity={0.8}
      style={[
        styles.track,
        { backgroundColor: value ? activeColor : 'rgba(255,255,255,0.08)' },
      ]}
    >
      <View
        style={[
          styles.thumb,
          { transform: [{ translateX: value ? 18 : 0 }] },
        ]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 42,
    height: 24,
    borderRadius: 12,
    padding: 3,
  },
  thumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
});
