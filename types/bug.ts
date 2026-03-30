export interface Annotation {
  id: string;
  type: 'rect' | 'arrow' | 'text' | 'freehand';
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
  points?: { x: number; y: number }[];
  text?: string;
  color: string;
}

export interface BugReport {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: string;
  status: BugStatus;
  assignee?: string;

  // 첨부
  screenshotPath?: string;
  recordingPath?: string;
  annotations?: Annotation[];

  // 자동 수집
  deviceInfo: DeviceInfo;
  reproSteps: ReproStep[];
  consoleLogs: ConsoleLog[];
  networkLogs: NetworkLog[];

  // 연동
  jiraKey?: string;
  jiraStatus?: string;
  testCaseId?: string;

  createdAt: string;
  updatedAt: string;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type BugStatus = 'open' | 'progress' | 'resolved';

export interface DeviceInfo {
  model: string;
  os: string;
  appVersion: string;
}

export interface ReproStep {
  timestamp: string;
  action: 'tap' | 'input' | 'scroll' | 'launch' | 'error';
  target: string;
  details?: string;
}

export interface ConsoleLog {
  timestamp: string;
  level: 'E' | 'W' | 'I' | 'D' | 'V';
  tag: string;
  message: string;
}

export interface NetworkLog {
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  statusCode: number | null;
  duration: string;
  failed: boolean;
  requestBody?: string;
  responseBody?: string;
}
