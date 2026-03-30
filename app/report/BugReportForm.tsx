import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton, Toggle } from '../../components/ui';
import { SeveritySelector } from '../../components/SeveritySelector';
import { CategorySelector } from '../../components/CategorySelector';
import { DeviceInfoCard } from '../../components/DeviceInfoCard';
import { ReproStepsCard } from '../../components/ReproStepsCard';
import { ConsoleLogsCard } from '../../components/ConsoleLogsCard';
import { NetworkLogsCard } from '../../components/NetworkLogsCard';
import { RecordingPreview } from '../../components/RecordingPreview';
import { TestCasePicker } from './TestCasePicker';
import { useReportStore } from '../../stores/useReportStore';
import { useJiraStore } from '../../stores/useJiraStore';
import { useCaptureStore } from '../../stores/useCaptureStore';
import { deviceInfoCollector } from '../../services/device/deviceInfoCollector';
import { logcatCollector } from '../../services/logging/logcatCollector';
import { reproStepTracker } from '../../services/logging/reproStepTracker';
import { networkLogger } from '../../services/logging/networkLogger';
import { jiraApi } from '../../services/jira/jiraApi';
import { Severity, DeviceInfo, ReproStep, ConsoleLog, NetworkLog, TestCase } from '../../types';
import { colors } from '../../constants/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'BugReportForm'>;

// Fallback mock data (used when native modules are not available)
const fallbackDeviceInfo: DeviceInfo = {
  model: 'Galaxy S24 Ultra',
  os: 'Android 15 (One UI 7.0)',
  appVersion: '2.4.1 (build 347)',
};

const fallbackReproSteps: ReproStep[] = [
  { timestamp: '09:41:02', action: 'launch', target: 'MainActivity' },
  { timestamp: '09:41:03', action: 'tap', target: '홈 > 로그인 버튼' },
  { timestamp: '09:41:05', action: 'input', target: "이메일 필드 → 'user@test.com'" },
  { timestamp: '09:41:08', action: 'input', target: "비밀번호 필드 → '••••••'" },
  { timestamp: '09:41:10', action: 'tap', target: '로그인 버튼' },
  { timestamp: '09:41:10', action: 'error', target: 'onClick 미발생' },
];

const fallbackConsoleLogs: ConsoleLog[] = [
  { timestamp: '09:41:02', level: 'I', tag: 'AppInit', message: 'Application onCreate complete' },
  { timestamp: '09:41:03', level: 'D', tag: 'Navigation', message: 'Navigate to LoginFragment' },
  { timestamp: '09:41:10', level: 'E', tag: 'LoginBtn', message: 'setOnClickListener is null' },
  { timestamp: '09:41:10', level: 'E', tag: 'LoginBtn', message: 'NullPointerException at LoginFragment.kt:47' },
  { timestamp: '09:41:11', level: 'W', tag: 'Analytics', message: 'login_attempt event not fired' },
];

const fallbackNetworkLogs: NetworkLog[] = [
  { timestamp: '09:41:02', method: 'GET', url: '/api/v2/config', statusCode: 200, duration: '120ms', failed: false },
  { timestamp: '09:41:03', method: 'GET', url: '/api/v2/user/session', statusCode: 200, duration: '85ms', failed: false },
  { timestamp: '09:41:10', method: 'POST', url: '/api/v2/auth/login', statusCode: null, duration: '—', failed: true },
];

export default function BugReportForm({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<Severity>('medium');
  const [category, setCategory] = useState('UI');
  const [description, setDescription] = useState('');
  const [jiraAuto, setJiraAuto] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Auto-collected data
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(fallbackDeviceInfo);
  const [reproSteps, setReproSteps] = useState<ReproStep[]>(fallbackReproSteps);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>(fallbackConsoleLogs);
  const [networkLogs, setNetworkLogs] = useState<NetworkLog[]>(fallbackNetworkLogs);

  const [selectedTC, setSelectedTC] = useState<TestCase | null>(null);

  const { recordingPath } = useCaptureStore();
  const { addReport } = useReportStore();
  const { isConnected: jiraConnected, autoSubmit: jiraAutoSubmit } = useJiraStore();

  // Collect data from native modules on mount
  useEffect(() => {
    (async () => {
      try {
        const info = await deviceInfoCollector.collect();
        if (info.model !== 'Unknown') setDeviceInfo(info);
      } catch {}

      try {
        const steps = await reproStepTracker.getRecentSteps(30);
        if (steps.length > 0) setReproSteps(steps);
      } catch {}

      try {
        const logs = await logcatCollector.getRecentLogs(100);
        if (logs.length > 0) setConsoleLogs(logs);
      } catch {}

      try {
        const netLogs = networkLogger.getRecentLogs(50);
        if (netLogs.length > 0) setNetworkLogs(netLogs);
      } catch {}
    })();
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);

    const report = {
      id: `bug_${Date.now()}`,
      title,
      description,
      severity,
      category,
      status: 'open' as const,
      deviceInfo,
      reproSteps,
      consoleLogs,
      networkLogs,
      screenshotPath: undefined,
      recordingPath: recordingPath ?? undefined,
      testCaseId: selectedTC?.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save locally
    addReport(report);

    // Submit to Jira if connected and auto-submit enabled
    if (jiraConnected && jiraAuto) {
      try {
        const jiraIssue = await jiraApi.submitBugReport(report);
        // Update local report with Jira key
        useReportStore.getState().updateReport(report.id, {
          jiraKey: jiraIssue.key,
          jiraStatus: jiraIssue.status,
        });
      } catch (e) {
        // Jira submission failed, report is still saved locally
        console.warn('Jira submission failed:', e);
      }
    }

    setSubmitting(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>버그 리포트</Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={submitting}
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        >
          {submitting ? (
            <View style={styles.submitContent}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitText}>전송중</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>제출</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Screenshot Preview */}
        <View style={styles.previewCard}>
          <View style={styles.screenshotThumb} />
          <View style={styles.previewInfo}>
            <Text style={styles.previewLabel}>캡처된 스크린샷</Text>
            <Text style={styles.previewMeta}>표시: 없음</Text>
            <TouchableOpacity>
              <Text style={styles.editLink}>편집하기 →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recording Preview */}
        {recordingPath && (
          <View style={{ marginBottom: 10 }}>
            <RecordingPreview
              duration={15}
              onPlay={() => {}}
              onDelete={() => useCaptureStore.getState().setRecordingPath(null)}
            />
          </View>
        )}

        {/* Jira Toggle */}
        <View style={styles.jiraToggle}>
          <Text style={styles.jiraIcon}>🔷</Text>
          <View style={styles.jiraInfo}>
            <Text style={styles.jiraLabel}>Jira 동시 등록</Text>
            <Text style={styles.jiraProject}>APP 프로젝트</Text>
          </View>
          <Toggle value={jiraAuto} onValueChange={setJiraAuto} activeColor="#0052CC" />
        </View>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>버그 제목</Text>
          <TextInput
            placeholder="간결하게 버그를 설명하세요"
            placeholderTextColor="#44445A"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
        </View>

        {/* Severity */}
        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>심각도</Text>
            {jiraAuto && <Text style={styles.jiraMapping}>→ Jira 우선순위</Text>}
          </View>
          <SeveritySelector
            selected={severity}
            onSelect={setSeverity}
            showJiraMapping={jiraAuto}
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>카테고리</Text>
          <CategorySelector selected={category} onSelect={setCategory} />
        </View>

        {/* Test Case Picker */}
        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>테스트 케이스 연동</Text>
            <Text style={styles.optionalLabel}>선택</Text>
          </View>
          <TestCasePicker selectedTC={selectedTC} onSelect={setSelectedTC} />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>상세 설명</Text>
          <TextInput
            placeholder="재현 단계, 예상/실제 동작..."
            placeholderTextColor="#44445A"
            value={description}
            onChangeText={setDescription}
            style={[styles.input, styles.textarea]}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Auto-collected info cards */}
        <DeviceInfoCard deviceInfo={deviceInfo} />
        <ReproStepsCard steps={reproSteps} />
        <ConsoleLogsCard logs={consoleLogs} />
        <NetworkLogsCard logs={networkLogs} />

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
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 11,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  submitText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  previewCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 16,
  },
  screenshotThumb: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#1A1A2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  previewInfo: {
    flex: 1,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryLight,
    marginBottom: 4,
  },
  previewMeta: {
    fontSize: 11,
    color: '#55556A',
  },
  editLink: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryLight,
    marginTop: 4,
  },
  jiraToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    paddingHorizontal: 14,
    borderRadius: 13,
    marginBottom: 14,
    backgroundColor: 'rgba(0,82,204,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,82,204,0.15)',
  },
  jiraIcon: {
    fontSize: 18,
  },
  jiraInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  jiraLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4C9AFF',
  },
  jiraProject: {
    fontSize: 10,
    color: '#55556A',
    marginLeft: 6,
  },
  jiraMapping: {
    fontSize: 10,
    color: '#4C9AFF',
    marginLeft: 6,
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B6B80',
    marginBottom: 7,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  optionalLabel: {
    fontSize: 10,
    color: '#55556A',
    fontWeight: '500',
    marginLeft: 6,
  },
  input: {
    padding: 13,
    paddingHorizontal: 14,
    borderRadius: 13,
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.07)',
    color: '#E8E6F0',
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
