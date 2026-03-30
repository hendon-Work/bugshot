import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton, Badge } from '../../components/ui';
import { useJiraStore } from '../../stores/useJiraStore';
import { jiraAuth } from '../../services/jira/jiraAuth';
import { jiraApi } from '../../services/jira/jiraApi';
import { JiraProject, JiraSprint } from '../../types/jira';
import { colors } from '../../constants/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'JiraConfig'>;

export default function JiraConfig({ navigation }: Props) {
  const {
    isConnected,
    config,
    projects,
    selectedProject,
    selectedSprint,
    sprints,
    setProjects,
    setSprints,
    setSelectedProject,
    setSelectedSprint,
  } = useJiraStore();

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (isConnected && projects.length === 0) {
      loadProjects();
    }
  }, [isConnected]);

  const loadProjects = async () => {
    setLoadingProjects(true);
    try {
      const p = await jiraApi.getProjects();
      setProjects(p);
    } catch (e: any) {
      Alert.alert('오류', '프로젝트 목록을 불러올 수 없습니다.');
    }
    setLoadingProjects(false);
  };

  const handleConnect = () => {
    setConnecting(true);
    jiraAuth.startAuth();
    // In production, the deep link callback would call jiraAuth.handleCallback()
    // For now, simulate connection after opening browser
    setTimeout(() => setConnecting(false), 2000);
  };

  const handleDisconnect = () => {
    Alert.alert('Jira 연결 해제', '정말 연결을 해제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '해제',
        style: 'destructive',
        onPress: async () => {
          await jiraAuth.disconnect();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Jira 연동 설정</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Connection Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.jiraIconBox}>
              <Text style={styles.jiraEmoji}>🔷</Text>
            </View>
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>Jira Cloud</Text>
              {isConnected && config ? (
                <Text style={styles.siteUrl}>{config.siteUrl}</Text>
              ) : (
                <Text style={styles.notConnected}>연결되지 않음</Text>
              )}
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isConnected
                    ? 'rgba(78,205,196,0.12)'
                    : 'rgba(255,59,92,0.12)',
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isConnected ? '#4ECDC4' : '#FF3B5C',
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: isConnected ? '#4ECDC4' : '#FF3B5C' },
                ]}
              >
                {isConnected ? '연결됨' : '미연결'}
              </Text>
            </View>
          </View>

          {isConnected ? (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.changeButton}
                onPress={handleConnect}
              >
                <Text style={styles.changeButtonText}>계정 변경</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.disconnectButton}
                onPress={handleDisconnect}
              >
                <Text style={styles.disconnectButtonText}>연결 해제</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.connectButton}
              onPress={handleConnect}
              disabled={connecting}
            >
              {connecting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.connectButtonText}>Jira에 연결하기</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Project Selection */}
        {isConnected && (
          <>
            <Text style={styles.sectionLabel}>프로젝트 선택</Text>
            {loadingProjects ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.primaryLight} />
                <Text style={styles.loadingText}>프로젝트 불러오는 중...</Text>
              </View>
            ) : (
              projects.map((project) => (
                <TouchableOpacity
                  key={project.id}
                  style={[
                    styles.projectRow,
                    selectedProject?.id === project.id &&
                      styles.projectRowSelected,
                  ]}
                  onPress={() => setSelectedProject(project)}
                  activeOpacity={0.7}
                >
                  <View style={styles.projectKeyBadge}>
                    <Text style={styles.projectKey}>{project.key}</Text>
                  </View>
                  <Text style={styles.projectName}>{project.name}</Text>
                  {selectedProject?.id === project.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))
            )}

            {/* Sprint Selection */}
            {sprints.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, { marginTop: 18 }]}>
                  스프린트
                </Text>
                {sprints.map((sprint) => (
                  <TouchableOpacity
                    key={sprint.id}
                    style={[
                      styles.projectRow,
                      selectedSprint?.id === sprint.id &&
                        styles.projectRowSelected,
                    ]}
                    onPress={() => setSelectedSprint(sprint)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.projectName}>{sprint.name}</Text>
                    <Badge
                      label={sprint.state}
                      color={
                        sprint.state === 'active' ? '#4ECDC4' : '#55556A'
                      }
                      bgColor={
                        sprint.state === 'active'
                          ? 'rgba(78,205,196,0.1)'
                          : 'rgba(255,255,255,0.05)'
                      }
                    />
                    {selectedSprint?.id === sprint.id && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Issue defaults */}
            <Text style={[styles.sectionLabel, { marginTop: 18 }]}>
              기본 이슈 설정
            </Text>
            {[
              { label: '이슈 유형', value: '🐛 Bug' },
              { label: '라벨', value: 'bugshot, mobile-qa' },
              { label: '자동 첨부', value: '스크린샷 + 녹화 + 로그' },
            ].map((item, i) => (
              <View key={i} style={styles.defaultRow}>
                <Text style={styles.defaultLabel}>{item.label}</Text>
                <Text style={styles.defaultValue}>{item.value}</Text>
              </View>
            ))}
          </>
        )}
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
  statusCard: {
    padding: 18,
    borderRadius: 18,
    marginBottom: 20,
    backgroundColor: 'rgba(0,82,204,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.2)',
  },
  statusHeader: {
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
  jiraEmoji: {
    fontSize: 22,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#E8E6F0',
  },
  siteUrl: {
    fontSize: 11,
    color: '#4C9AFF',
  },
  notConnected: {
    fontSize: 11,
    color: '#55556A',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  changeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(0,82,204,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.25)',
    alignItems: 'center',
  },
  changeButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4C9AFF',
  },
  disconnectButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,59,92,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,59,92,0.15)',
    alignItems: 'center',
  },
  disconnectButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3B5C',
  },
  connectButton: {
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#0052CC',
    alignItems: 'center',
  },
  connectButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B6B80',
    marginBottom: 10,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },
  loadingText: {
    fontSize: 12,
    color: '#55556A',
  },
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    gap: 10,
  },
  projectRowSelected: {
    backgroundColor: 'rgba(0,82,204,0.08)',
    borderColor: 'rgba(0,82,204,0.2)',
  },
  projectKeyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(76,154,255,0.12)',
  },
  projectKey: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4C9AFF',
  },
  projectName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8E6F0',
    flex: 1,
  },
  checkmark: {
    fontSize: 16,
    color: '#4ECDC4',
    fontWeight: '800',
  },
  defaultRow: {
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
  defaultLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E8E6F0',
  },
  defaultValue: {
    fontSize: 12,
    color: '#55556A',
    fontWeight: '600',
  },
});
