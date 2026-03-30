import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { BackButton } from '../../components/ui';
import { colors } from '../../constants/colors';
import { useCaptureStore } from '../../stores/useCaptureStore';

type Props = NativeStackScreenProps<RootStackParamList, 'CapturePreview'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CapturePreview({ route, navigation }: Props) {
  const { imagePath } = route.params;
  const { recordingPath, recordingDuration } = useCaptureStore();

  const hasRecording = !!recordingPath;

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>
          {hasRecording ? '녹화 완료' : '스크린샷 캡처 완료'}
        </Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('AnnotationEditor', { imagePath })}
        >
          <Text style={styles.editButtonText}>편집 →</Text>
        </TouchableOpacity>
      </View>

      {/* Preview */}
      <View style={styles.content}>
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: `file://${imagePath}` }}
            style={styles.previewImage}
            resizeMode="contain"
          />

          {/* Status badges at bottom */}
          <View style={styles.badgeRow}>
            <View style={styles.capturedBadge}>
              <View style={styles.capturedDot} />
              <Text style={styles.capturedText}>방금 캡처됨</Text>
            </View>
            {hasRecording && (
              <View style={styles.recordingBadge}>
                <Text style={styles.recordingIcon}>🎬</Text>
                <Text style={styles.recordingTime}>
                  {formatTime(recordingDuration)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.annotateButton}
            onPress={() =>
              navigation.navigate('AnnotationEditor', { imagePath })
            }
            activeOpacity={0.7}
          >
            <Text style={styles.annotateButtonText}>✏️ 표시 추가</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reportButton}
            onPress={() =>
              navigation.navigate('BugReportForm', { imagePath, recordingPath: recordingPath ?? undefined })
            }
            activeOpacity={0.7}
          >
            <Text style={styles.reportButtonText}>📝 바로 리포트</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  editButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 11,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 14,
  },
  previewContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: '#1A1A2E',
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  badgeRow: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  capturedBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  capturedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ECDC4',
  },
  capturedText: {
    fontSize: 11,
    color: '#ccc',
    fontWeight: '600',
  },
  recordingBadge: {
    backgroundColor: 'rgba(255,59,92,0.9)',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recordingIcon: {
    fontSize: 12,
  },
  recordingTime: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  annotateButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  annotateButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E8E6F0',
  },
  reportButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6D5DD3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  reportButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
  },
});
