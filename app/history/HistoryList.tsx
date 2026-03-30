import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton, Badge } from '../../components/ui';
import { JiraBadge } from '../../components/JiraBadge';
import { severityConfig } from '../../constants/severity';
import { statusConfig } from '../../constants/colors';
import { useReportStore } from '../../stores/useReportStore';
import { Severity, BugStatus } from '../../types';
import Svg, { Path, Circle } from 'react-native-svg';

type Props = NativeStackScreenProps<RootStackParamList, 'HistoryList'>;

const severityFilters: (Severity | 'all')[] = ['all', 'critical', 'high', 'medium', 'low'];
const statusFilters: (BugStatus | 'all')[] = ['all', 'open', 'progress', 'resolved'];

function formatTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

export default function HistoryList({ navigation }: Props) {
  const { reports, isLoading, error, loadReports, searchReports } = useReportStore();
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<BugStatus | 'all'>('all');

  useEffect(() => {
    loadReports();
  }, []);

  const handleSearch = useCallback((text: string) => {
    setSearch(text);
    if (text.trim().length > 0) {
      searchReports(text);
    } else {
      loadReports();
    }
  }, [searchReports, loadReports]);

  const filtered = reports.filter((bug) => {
    if (severityFilter !== 'all' && bug.severity !== severityFilter) return false;
    if (statusFilter !== 'all' && bug.status !== statusFilter) return false;
    return true;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>리포트 기록</Text>
        <Text style={styles.countBadge}>{filtered.length}</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <Circle cx={11} cy={11} r={8} stroke="#44445A" strokeWidth={2} />
            <Path d="M21 21l-4.35-4.35" stroke="#44445A" strokeWidth={2} />
          </Svg>
          <TextInput
            value={search}
            onChangeText={handleSearch}
            placeholder="버그 검색..."
            placeholderTextColor="#44445A"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Svg width={14} height={14} viewBox="0 0 24 24">
                <Path d="M18 6L6 18M6 6l12 12" stroke="#55556A" strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {severityFilters.map((s) => {
            const active = severityFilter === s;
            const label = s === 'all' ? '전체' : severityConfig[s].label;
            return (
              <TouchableOpacity
                key={s}
                onPress={() => setSeverityFilter(s)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
          <View style={styles.filterDivider} />
          {statusFilters.map((s) => {
            const active = statusFilter === s;
            const label = s === 'all' ? '전체' : statusConfig[s].label;
            return (
              <TouchableOpacity
                key={s}
                onPress={() => setStatusFilter(s)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#7C5CFC" />
          <Text style={styles.stateText}>불러오는 중...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadReports} style={styles.retryButton}>
            <Text style={styles.retryText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.centerState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.stateText}>
            {search || severityFilter !== 'all' || statusFilter !== 'all'
              ? '검색 결과가 없습니다'
              : '아직 리포트가 없습니다'}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {filtered.map((bug) => {
            const sevConfig = severityConfig[bug.severity];
            const statConfig = statusConfig[bug.status];

            return (
              <TouchableOpacity
                key={bug.id}
                onPress={() => navigation.navigate('BugDetail', { bugId: bug.id })}
                activeOpacity={0.7}
                style={styles.bugCard}
              >
                <View style={styles.topRow}>
                  <View style={styles.badges}>
                    <Badge
                      label={sevConfig.label}
                      color={sevConfig.color}
                      bgColor={sevConfig.bg}
                      icon={sevConfig.icon}
                    />
                    {bug.jiraKey && (
                      <JiraBadge jiraKey={bug.jiraKey} jiraStatus={bug.jiraStatus} />
                    )}
                    {bug.testCaseId && (
                      <Badge
                        label={`🧪 ${bug.testCaseId}`}
                        color="#FFD23F"
                        bgColor="rgba(255,210,63,0.1)"
                      />
                    )}
                  </View>
                  <Text style={styles.timestamp}>{formatTime(bug.createdAt)}</Text>
                </View>

                <Text style={styles.bugTitle}>{bug.title}</Text>

                <View style={styles.statusRow}>
                  <View style={[styles.statusDot, { backgroundColor: statConfig.color }]} />
                  <Text style={[styles.statusLabel, { color: statConfig.color }]}>
                    {statConfig.label}
                  </Text>
                  {bug.assignee && <Text style={styles.assignee}>{bug.assignee}</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#E8E6F0',
    flex: 1,
  },
  countBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C5CFC',
    backgroundColor: 'rgba(124,92,252,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#E8E6F0',
    padding: 0,
  },
  filterSection: {
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
  },
  filterChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(124,92,252,0.15)',
    borderColor: 'rgba(124,92,252,0.3)',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#55556A',
  },
  filterChipTextActive: {
    color: '#7C5CFC',
  },
  filterDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 4,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    fontSize: 13,
    color: '#55556A',
    fontWeight: '600',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  errorText: {
    fontSize: 13,
    color: '#FF3B5C',
    fontWeight: '600',
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: 'rgba(124,92,252,0.12)',
  },
  retryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C5CFC',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  bugCard: {
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.055)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    flex: 1,
  },
  timestamp: {
    fontSize: 10,
    color: '#44445A',
  },
  bugTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E8E6F0',
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  assignee: {
    fontSize: 11,
    color: '#44445A',
    marginLeft: 'auto',
  },
});
