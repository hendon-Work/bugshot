export interface JiraConfig {
  siteUrl: string;
  projectKey: string;
  accessToken: string;
  refreshToken: string;
  cloudId: string;
}

export interface JiraIssue {
  key: string;
  summary: string;
  status: string;
  priority: string;
  assignee?: string;
}

export interface JiraProject {
  id: string;
  key: string;
  name: string;
}

export interface JiraSprint {
  id: number;
  name: string;
  state: 'active' | 'closed' | 'future';
}

export type JiraPriority = 'Highest' | 'High' | 'Medium' | 'Low';
