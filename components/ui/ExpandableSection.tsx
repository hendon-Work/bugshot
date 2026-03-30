import React, { useState } from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface ExpandableSectionProps {
  icon: string;
  iconBgColor: string;
  title: string;
  titleAccentColor?: string;
  titleAccent?: string;
  subtitle: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export function ExpandableSection({
  icon,
  iconBgColor,
  title,
  titleAccentColor,
  titleAccent,
  subtitle,
  children,
  defaultExpanded = false,
}: ExpandableSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        style={styles.header}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <View style={styles.titleContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {titleAccent && (
              <Text style={[styles.accent, { color: titleAccentColor }]}>
                {titleAccent}
              </Text>
            )}
          </View>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill="none"
          style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
        >
          <Path d="M6 9l6 6 6-6" stroke="#55556A" strokeWidth={2} />
        </Svg>
      </TouchableOpacity>
      {expanded && (
        <View style={styles.content}>
          <View style={styles.divider} />
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    paddingHorizontal: 16,
    gap: 10,
  },
  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 15,
  },
  titleContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E8E6F0',
  },
  accent: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  subtitle: {
    fontSize: 10,
    color: '#55556A',
    marginTop: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 10,
  },
});
