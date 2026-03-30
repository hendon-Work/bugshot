import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReproStep } from '../types';
import { ExpandableSection } from './ui/ExpandableSection';

interface ReproStepsCardProps {
  steps: ReproStep[];
  defaultExpanded?: boolean;
}

const iconMap: Record<string, string> = {
  launch: '🚀',
  tap: '👆',
  input: '⌨️',
  scroll: '📜',
  error: '❌',
};

export function ReproStepsCard({ steps, defaultExpanded }: ReproStepsCardProps) {
  return (
    <ExpandableSection
      icon="👆"
      iconBgColor="rgba(167,139,250,0.1)"
      title="재현 스텝"
      titleAccent="자동 기록"
      titleAccentColor="#A78BFA"
      subtitle={`${steps.length}단계 · 마지막 ${steps.length > 0 ? '8' : '0'}초간 기록`}
      defaultExpanded={defaultExpanded}
    >
      {steps.map((step, i) => {
        const isError = step.action === 'error';
        return (
          <View
            key={i}
            style={[styles.row, i < steps.length - 1 && styles.rowBorder]}
          >
            <View style={styles.timeline}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: isError ? '#FF3B5C' : '#A78BFA' },
                ]}
              />
              {i < steps.length - 1 && <View style={styles.line} />}
            </View>
            <View style={styles.content}>
              <View style={styles.actionRow}>
                <Text style={styles.actionIcon}>{iconMap[step.action] ?? '📌'}</Text>
                <Text
                  style={[
                    styles.actionText,
                    isError && { color: '#FF3B5C' },
                  ]}
                >
                  {step.action === 'error' ? '❌ 반응 없음' : step.action === 'tap' ? '탭' : step.action === 'input' ? '입력' : step.action === 'scroll' ? '스크롤' : step.action === 'launch' ? '앱 실행' : step.action}
                </Text>
              </View>
              <Text style={styles.target}>{step.target}</Text>
            </View>
            <Text style={styles.timestamp}>{step.timestamp}</Text>
          </View>
        );
      })}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  timeline: {
    alignItems: 'center',
    width: 16,
    paddingTop: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  line: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionIcon: {
    fontSize: 11,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E8E6F0',
  },
  target: {
    fontSize: 10,
    color: '#55556A',
    marginTop: 1,
  },
  timestamp: {
    fontSize: 9,
    color: '#44445A',
    fontFamily: 'monospace',
    paddingTop: 2,
  },
});
