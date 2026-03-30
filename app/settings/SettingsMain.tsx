import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton, Toggle } from '../../components/ui';
import { colors } from '../../constants/colors';
import Svg, { Path } from 'react-native-svg';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsMain({ navigation }: Props) {
  const [syncToggles, setSyncToggles] = useState([true, true, false]);

  const toggleSync = (index: number) => {
    setSyncToggles((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>설정</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Jira Connection Card */}
        <View style={styles.jiraCard}>
          <View style={styles.jiraHeader}>
            <View style={styles.jiraIconBox}>
              <Text style={styles.jiraIconText}>🔷</Text>
            </View>
            <View style={styles.jiraInfo}>
              <Text style={styles.jiraTitle}>Jira Cloud</Text>
              <Text style={styles.jiraSite}>team-bugshot.atlassian.net</Text>
            </View>
            <View style={styles.connectedBadge}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>연결됨</Text>
            </View>
          </View>
          <View style={styles.jiraActions}>
            <TouchableOpacity style={styles.jiraChangeBtn} onPress={() => navigation.navigate('JiraConfig')}>
              <Text style={styles.jiraChangeBtnText}>설정 변경</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.jiraDisconnectBtn}>
              <Text style={styles.jiraDisconnectBtnText}>연결 해제</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Default Settings */}
        <Text style={styles.sectionLabel}>기본 설정</Text>
        {[
          { label: '기본 프로젝트', value: 'APP · 모바일 앱' },
          { label: '기본 이슈 유형', value: '🐛 Bug' },
          { label: '기본 스프린트', value: 'Sprint 14' },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={styles.settingRow} activeOpacity={0.7}>
            <Text style={styles.settingLabel}>{item.label}</Text>
            <View style={styles.settingValueRow}>
              <Text style={styles.settingValue}>{item.value}</Text>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                <Path d="M9 18l6-6-6-6" stroke="#55556A" strokeWidth={2} />
              </Svg>
            </View>
          </TouchableOpacity>
        ))}

        {/* Sync Settings */}
        <Text style={[styles.sectionLabel, { marginTop: 18 }]}>동기화</Text>
        {[
          { label: '상태 양방향 동기화' },
          { label: '스크린샷 자동 첨부' },
          { label: '담당자 자동 매핑' },
        ].map((item, i) => (
          <View key={i} style={styles.settingRow}>
            <Text style={styles.settingLabel}>{item.label}</Text>
            <Toggle
              value={syncToggles[i]}
              onValueChange={() => toggleSync(i)}
              activeColor="#0052CC"
            />
          </View>
        ))}
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  jiraCard: {
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    backgroundColor: 'rgba(0,82,204,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.2)',
  },
  jiraHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  jiraIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#0052CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jiraIconText: {
    fontSize: 22,
  },
  jiraInfo: {
    flex: 1,
  },
  jiraTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#E8E6F0',
  },
  jiraSite: {
    fontSize: 11,
    color: '#4C9AFF',
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(78,205,196,0.12)',
  },
  connectedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ECDC4',
  },
  connectedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4ECDC4',
  },
  jiraActions: {
    flexDirection: 'row',
    gap: 8,
  },
  jiraChangeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(0,82,204,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.25)',
    alignItems: 'center',
  },
  jiraChangeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4C9AFF',
  },
  jiraDisconnectBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(255,59,92,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,59,92,0.15)',
    alignItems: 'center',
  },
  jiraDisconnectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3B5C',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B6B80',
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8E6F0',
  },
  settingValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    fontSize: 12,
    color: colors.primaryLight,
    fontWeight: '600',
  },
});
