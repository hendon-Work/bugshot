import { Severity } from '../types';
import { JiraPriority } from '../types/jira';

export interface SeverityConfig {
  label: string;
  color: string;
  bg: string;
  icon: string;
  jira: JiraPriority;
}

export const severityConfig: Record<Severity, SeverityConfig> = {
  critical: { label: '심각', color: '#FF3B5C', bg: 'rgba(255,59,92,0.12)', icon: '🔴', jira: 'Highest' },
  high: { label: '높음', color: '#FF8A3D', bg: 'rgba(255,138,61,0.12)', icon: '🟠', jira: 'High' },
  medium: { label: '보통', color: '#FFD23F', bg: 'rgba(255,210,63,0.12)', icon: '🟡', jira: 'Medium' },
  low: { label: '낮음', color: '#4ECDC4', bg: 'rgba(78,205,196,0.12)', icon: '🟢', jira: 'Low' },
};

export const severityOrder: Severity[] = ['critical', 'high', 'medium', 'low'];
