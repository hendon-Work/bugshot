import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DeviceInfo } from '../types';
import { ExpandableSection } from './ui/ExpandableSection';

interface DeviceInfoCardProps {
  deviceInfo: DeviceInfo;
  defaultExpanded?: boolean;
}

const items = (info: DeviceInfo) => [
  { icon: '📱', label: '기기', value: info.model, color: '#A78BFA' },
  { icon: '⚙️', label: 'OS 버전', value: info.os, color: '#4C9AFF' },
  { icon: '📦', label: '앱 버전', value: info.appVersion, color: '#4ECDC4' },
];

export function DeviceInfoCard({ deviceInfo, defaultExpanded }: DeviceInfoCardProps) {
  return (
    <ExpandableSection
      icon="📱"
      iconBgColor="rgba(78,205,196,0.1)"
      title="디바이스 정보"
      titleAccent="자동 수집됨"
      titleAccentColor="#4ECDC4"
      subtitle={`${deviceInfo.model} · ${deviceInfo.os}`}
      defaultExpanded={defaultExpanded}
    >
      {items(deviceInfo).map((item, i, arr) => (
        <View
          key={i}
          style={[
            styles.row,
            i < arr.length - 1 && styles.rowBorder,
          ]}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={[styles.value, { color: item.color }]}>{item.value}</Text>
        </View>
      ))}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  icon: {
    fontSize: 12,
    width: 18,
    textAlign: 'center',
  },
  label: {
    fontSize: 11,
    color: '#6B6B80',
    fontWeight: '600',
    width: 60,
  },
  value: {
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
});
