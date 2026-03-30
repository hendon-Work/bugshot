import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface JiraBadgeProps {
  jiraKey?: string;
  jiraStatus?: string;
}

export function JiraBadge({ jiraKey, jiraStatus }: JiraBadgeProps) {
  if (!jiraKey) return null;

  const statusColor =
    jiraStatus === 'Done'
      ? '#4ECDC4'
      : jiraStatus === 'In Progress'
        ? '#A78BFA'
        : '#FF8A3D';

  return (
    <View style={styles.container}>
      <Text style={styles.key}>{jiraKey}</Text>
      <View style={[styles.dot, { backgroundColor: statusColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,82,204,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.2)',
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  key: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4C9AFF',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
