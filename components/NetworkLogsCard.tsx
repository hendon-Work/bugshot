import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NetworkLog } from '../types';
import { ExpandableSection } from './ui/ExpandableSection';

interface NetworkLogsCardProps {
  logs: NetworkLog[];
  defaultExpanded?: boolean;
}

export function NetworkLogsCard({ logs, defaultExpanded }: NetworkLogsCardProps) {
  const failCount = logs.filter((n) => n.failed).length;

  return (
    <ExpandableSection
      icon="🌐"
      iconBgColor="rgba(76,154,255,0.1)"
      title="네트워크 요청"
      titleAccent="자동 기록"
      titleAccentColor="#4C9AFF"
      subtitle={`${failCount}개 실패 · ${logs.length}건 캡처`}
      defaultExpanded={defaultExpanded}
    >
      {logs.map((log, i) => {
        const statusColor = log.failed
          ? '#FF3B5C'
          : (log.statusCode ?? 0) < 300
            ? '#4ECDC4'
            : (log.statusCode ?? 0) < 400
              ? '#FFD23F'
              : '#FF3B5C';
        const methodColor = log.method === 'POST' ? '#A78BFA' : '#4C9AFF';
        const methodBg =
          log.method === 'POST'
            ? 'rgba(167,139,250,0.1)'
            : 'rgba(76,154,255,0.1)';

        return (
          <View
            key={i}
            style={[
              styles.row,
              log.failed && styles.failedRow,
            ]}
          >
            <View style={[styles.methodBadge, { backgroundColor: methodBg }]}>
              <Text style={[styles.method, { color: methodColor }]}>
                {log.method}
              </Text>
            </View>
            <View style={styles.urlContainer}>
              <Text
                style={[styles.url, log.failed && { color: '#FF6B81' }]}
                numberOfLines={1}
              >
                {log.url}
              </Text>
              <Text style={styles.time}>{log.timestamp}</Text>
            </View>
            <View style={styles.statusContainer}>
              <Text style={[styles.status, { color: statusColor }]}>
                {log.failed ? 'FAIL' : log.statusCode}
              </Text>
              <Text style={styles.duration}>{log.duration}</Text>
            </View>
          </View>
        );
      })}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.015)',
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 6,
  },
  failedRow: {
    backgroundColor: 'rgba(255,59,92,0.06)',
    borderColor: 'rgba(255,59,92,0.12)',
  },
  methodBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  method: {
    fontSize: 9,
    fontWeight: '800',
  },
  urlContainer: {
    flex: 1,
  },
  url: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ccc',
  },
  time: {
    fontSize: 9,
    color: '#44445A',
    marginTop: 2,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  status: {
    fontSize: 11,
    fontWeight: '800',
  },
  duration: {
    fontSize: 9,
    color: '#44445A',
  },
});
