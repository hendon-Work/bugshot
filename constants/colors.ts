export const colors = {
  // Primary
  primary: '#6C5CE7',
  primaryLight: '#A78BFA',

  // Background
  bgDark: '#0F0F14',
  bgCard: '#1A1A24',
  bgCardLight: '#242433',
  bgInput: '#2A2A3C',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',

  // Status
  statusOpen: '#FF3B5C',
  statusProgress: '#A78BFA',
  statusResolved: '#4ECDC4',

  // Severity
  severityCritical: '#FF3B5C',
  severityHigh: '#FF8A3D',
  severityMedium: '#FFD23F',
  severityLow: '#4ECDC4',

  // Accent
  accent: '#4ECDC4',
  warning: '#FFD23F',
  error: '#FF3B5C',
  success: '#4ECDC4',

  // Border
  border: '#2A2A3C',
  borderLight: '#3A3A4C',

  // Jira
  jiraBlue: '#0052CC',
} as const;

export const statusConfig = {
  open: { label: '열림', color: colors.statusOpen },
  progress: { label: '진행중', color: colors.statusProgress },
  resolved: { label: '해결됨', color: colors.statusResolved },
} as const;
