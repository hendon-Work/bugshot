import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Severity } from '../types';
import { severityConfig, severityOrder } from '../constants/severity';

interface SeveritySelectorProps {
  selected: Severity;
  onSelect: (severity: Severity) => void;
  showJiraMapping?: boolean;
}

export function SeveritySelector({
  selected,
  onSelect,
  showJiraMapping = false,
}: SeveritySelectorProps) {
  return (
    <View style={styles.container}>
      {severityOrder.map((key) => {
        const config = severityConfig[key];
        const isSelected = selected === key;
        return (
          <TouchableOpacity
            key={key}
            onPress={() => onSelect(key)}
            activeOpacity={0.7}
            style={[
              styles.item,
              {
                backgroundColor: isSelected ? config.bg : 'rgba(255,255,255,0.025)',
                borderColor: isSelected ? config.color + '55' : 'rgba(255,255,255,0.06)',
              },
            ]}
          >
            <Text style={styles.icon}>{config.icon}</Text>
            <Text
              style={[
                styles.label,
                { color: isSelected ? config.color : '#55556A' },
              ]}
            >
              {config.label}
            </Text>
            {showJiraMapping && (
              <Text style={styles.jiraLabel}>{config.jira}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 7,
  },
  item: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  icon: {
    fontSize: 14,
    marginBottom: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
  },
  jiraLabel: {
    fontSize: 8,
    color: '#44445A',
    marginTop: 1,
  },
});
