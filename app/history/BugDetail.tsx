import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton, Badge } from '../../components/ui';
import { JiraBadge } from '../../components/JiraBadge';
import { DeviceInfoCard } from '../../components/DeviceInfoCard';
import { ReproStepsCard } from '../../components/ReproStepsCard';
import { ConsoleLogsCard } from '../../components/ConsoleLogsCard';
import { NetworkLogsCard } from '../../components/NetworkLogsCard';
import { severityConfig } from '../../constants/severity';
import { statusConfig } from '../../constants/colors';
import { useReportStore } from '../../stores/useReportStore';
import { bugReportDb } from '../../database/bugReportDb';
import { BugReport } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BugDetail'>;

export default function BugDetail({ route, navigation }: Props) {
  const { bugId } = route.params;
  const storeReport = useReportStore((s) => s.reports.find((r) => r.id === bugId));
  const [bug, setBug] = useState<BugReport | null>(storeReport ?? null);
  const [loading, setLoading] = useState(!storeReport);

  useEffect(() => {
    if (!storeReport) {
      bugReportDb.getById(bugId).then((report) => {
        setBug(report);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [bugId, storeReport]);

  // Keep in sync with store
  useEffect(() => {
    if (storeReport) setBug(storeReport);
  }, [storeReport]);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#7C5CFC" />
      </View>
    );
  }

  if (!bug) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.emptyText}>버그를 찾을 수 없습니다.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.goBackBtn}>
          <Text style={styles.goBackText}>돌아가기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sevConfig = severityConfig[bug.severity];
  const statConfig = statusConfig[bug.status];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>버그 상세</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Bug Info Card */}
        <View style={[styles.bugInfoCard, { borderColor: sevConfig.color + '18' }]}>
          <View style={styles.badgeRow}>
            <Badge label={sevConfig.label} color={sevConfig.color} bgColor={sevConfig.bg} icon={sevConfig.icon} size="md" />
            <Badge label={statConfig.label} color={statConfig.color} bgColor="rgba(255,255,255,0.05)" size="md" />
            {bug.jiraKey && <JiraBadge jiraKey={bug.jiraKey} jiraStatus={bug.jiraStatus} />}
            {bug.testCaseId && (
              <Badge label={`🧪 ${bug.testCaseId}`} color="#FFD23F" bgColor="rgba(255,210,63,0.1)" size="md" />
            )}
          </View>
          <Text style={styles.bugTitle}>{bug.title}</Text>
          {bug.description ? <Text style={styles.bugDesc}>{bug.description}</Text> : null}
        </View>

        {/* Screenshot placeholder */}
        {bug.screenshotPath ? (
          <View style={styles.screenshotPlaceholder}>
            <Text style={styles.placeholderText}>📸 스크린샷</Text>
          </View>
        ) : null}

        {/* Jira Info */}
        {bug.jiraKey && (
          <View style={styles.jiraCard}>
            <View style={styles.jiraHeader}>
              <Text style={styles.jiraIcon}>🔷</Text>
              <Text style={styles.jiraSectionTitle}>Jira 이슈</Text>
            </View>
            {[
              { label: '이슈 키', value: bug.jiraKey },
              { label: '상태', value: bug.jiraStatus ?? '-' },
              { label: '우선순위', value: sevConfig.jira },
            ].map((item, i, arr) => (
              <View key={i} style={[styles.jiraRow, i < arr.length - 1 && styles.jiraRowBorder]}>
                <Text style={styles.jiraLabel}>{item.label}</Text>
                <Text style={styles.jiraValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Test Case */}
        {bug.testCaseId && (
          <View style={styles.testCaseCard}>
            <View style={styles.testCaseHeader}>
              <Text style={{ fontSize: 15 }}>🧪</Text>
              <Text style={styles.testCaseTitle}>테스트 케이스</Text>
            </View>
            <View style={styles.testCaseInfo}>
              <View style={styles.testCaseIcon}>
                <Text style={styles.testCaseId}>{bug.testCaseId}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Device, Repro, Logs */}
        <DeviceInfoCard deviceInfo={bug.deviceInfo} defaultExpanded />
        <ReproStepsCard steps={bug.reproSteps} defaultExpanded />
        <ConsoleLogsCard logs={bug.consoleLogs} />
        <NetworkLogsCard logs={bug.networkLogs} />

        {/* Meta */}
        <View style={styles.metaCard}>
          <Text style={styles.metaLabel}>생성: {new Date(bug.createdAt).toLocaleString('ko-KR')}</Text>
          <Text style={styles.metaLabel}>수정: {new Date(bug.updatedAt).toLocaleString('ko-KR')}</Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090F',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#55556A',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  goBackBtn: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: 'rgba(124,92,252,0.12)',
  },
  goBackText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C5CFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#E8E6F0',
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  bugInfoCard: {
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  bugTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#E8E6F0',
    marginBottom: 8,
  },
  bugDesc: {
    fontSize: 13,
    color: '#8B8BA0',
    lineHeight: 20,
  },
  screenshotPlaceholder: {
    height: 200,
    borderRadius: 16,
    backgroundColor: '#1A1A2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  placeholderText: {
    color: '#44445A',
    fontSize: 14,
  },
  jiraCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(0,82,204,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.12)',
    marginBottom: 14,
  },
  jiraHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  jiraIcon: {
    fontSize: 16,
  },
  jiraSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4C9AFF',
  },
  jiraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
  },
  jiraRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  jiraLabel: {
    fontSize: 12,
    color: '#6B6B80',
  },
  jiraValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E8E6F0',
  },
  testCaseCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255,210,63,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,210,63,0.12)',
    marginBottom: 4,
  },
  testCaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  testCaseTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFD23F',
    flex: 1,
  },
  testCaseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  testCaseIcon: {
    paddingVertical: 4,
  },
  testCaseId: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFD23F',
  },
  metaCard: {
    marginTop: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.015)',
    gap: 4,
  },
  metaLabel: {
    fontSize: 10,
    color: '#44445A',
  },
});
