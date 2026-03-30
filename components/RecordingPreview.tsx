import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface RecordingPreviewProps {
  duration: number;
  onPlay?: () => void;
  onDelete?: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

export function RecordingPreview({ duration, onPlay, onDelete }: RecordingPreviewProps) {
  const estimatedSize = Math.max(1, Math.round(duration * 0.8));

  return (
    <View style={styles.container}>
      <View style={styles.thumbnail}>
        <Text style={styles.thumbnailIcon}>🎬</Text>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatTime(duration)}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.title}>화면 녹화 첨부됨</Text>
        <Text style={styles.meta}>
          {formatTime(duration)} · MP4 · 약 {estimatedSize}MB
        </Text>
        <View style={styles.actions}>
          {onPlay && (
            <TouchableOpacity onPress={onPlay}>
              <Text style={styles.playButton}>재생 ▶</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={onDelete}>
              <Text style={styles.deleteButton}>삭제</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,59,92,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,59,92,0.1)',
  },
  thumbnail: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: 'rgba(255,59,92,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,59,92,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailIcon: {
    fontSize: 22,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#FF3B5C',
    borderRadius: 4,
    paddingHorizontal: 4,
  },
  durationText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#fff',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3B5C',
    marginBottom: 4,
  },
  meta: {
    fontSize: 11,
    color: '#55556A',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  playButton: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF3B5C',
  },
  deleteButton: {
    fontSize: 11,
    fontWeight: '700',
    color: '#55556A',
  },
});
