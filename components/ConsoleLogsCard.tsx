import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ConsoleLog } from '../types';
import { ExpandableSection } from './ui/ExpandableSection';

interface ConsoleLogsCardProps {
  logs: ConsoleLog[];
  defaultExpanded?: boolean;
}

const levelColors: Record<string, string> = {
  E: '#FF3B5C',
  W: '#FFD23F',
  I: '#4ECDC4',
  D: '#6B6B80',
  V: '#55556A',
};

export function ConsoleLogsCard({ logs, defaultExpanded }: ConsoleLogsCardProps) {
  const errorCount = logs.filter((l) => l.level === 'E').length;

  return (
    <ExpandableSection
      icon="📋"
      iconBgColor="rgba(255,138,61,0.1)"
      title="콘솔 로그"
      titleAccent="Logcat"
      titleAccentColor="#FF8A3D"
      subtitle={`${errorCount}개 에러 · ${logs.length}줄 캡처`}
      defaultExpanded={defaultExpanded}
    >
      <View style={styles.logContainer}>
        {logs.map((log, i) => (
          <View
            key={i}
            style={[
              styles.logRow,
              log.level === 'E' && styles.errorRow,
            ]}
          >
            <Text style={styles.time}>{log.timestamp}</Text>
            <Text style={[styles.level, { color: levelColors[log.level] }]}>
              {log.level}
            </Text>
            <Text style={styles.tag} numberOfLines={1}>
              {log.tag}
            </Text>
            <Text
              style={[
                styles.message,
                {
                  color:
                    log.level === 'E'
                      ? '#FF6B81'
                      : log.level === 'W'
                        ? '#FFD23F'
                        : '#888',
                },
              ]}
              numberOfLines={1}
            >
              {log.message}
            </Text>
          </View>
        ))}
      </View>
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  logContainer: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    padding: 8,
  },
  logRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 2,
  },
  errorRow: {
    backgroundColor: 'rgba(255,59,92,0.08)',
  },
  time: {
    fontSize: 9,
    color: '#44445A',
    width: 52,
    fontFamily: 'monospace',
  },
  level: {
    fontSize: 9,
    fontWeight: '800',
    width: 12,
  },
  tag: {
    fontSize: 9,
    color: '#6B6B80',
    width: 56,
  },
  message: {
    fontSize: 9,
    flex: 1,
  },
});
