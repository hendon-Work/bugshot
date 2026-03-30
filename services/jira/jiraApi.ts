import axios, { AxiosInstance } from 'axios';
import { BugReport, Severity } from '../../types';
import { JiraConfig, JiraIssue, JiraProject, JiraSprint } from '../../types/jira';
import { useJiraStore } from '../../stores/useJiraStore';
import { jiraAuth } from './jiraAuth';
import { mapSeverityToPriority, buildAdfDescription } from './jiraMapper';
import RNFS from 'react-native-fs';

/**
 * Jira REST API v3 client.
 *
 * API:
 *   jiraApi.getProjects() -> JiraProject[]
 *   jiraApi.getSprints(boardId) -> JiraSprint[]
 *   jiraApi.createIssue(report) -> JiraIssue
 *   jiraApi.uploadAttachments(issueKey, files)
 *   jiraApi.getIssue(issueKey) -> JiraIssue
 *   jiraApi.transitionIssue(issueKey, status)
 */

function createClient(): AxiosInstance {
  const config = useJiraStore.getState().config;
  if (!config) throw new Error('Jira not configured');

  return axios.create({
    baseURL: `https://api.atlassian.com/ex/jira/${config.cloudId}/rest/api/3`,
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });
}

async function withRefresh<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (error?.response?.status === 401) {
      await jiraAuth.refreshAccessToken();
      return await fn();
    }
    throw error;
  }
}

export const jiraApi = {
  /**
   * Fetch all accessible projects.
   */
  async getProjects(): Promise<JiraProject[]> {
    return withRefresh(async () => {
      const client = createClient();
      const response = await client.get('/project/search', {
        params: { maxResults: 50 },
      });
      return response.data.values.map((p: any) => ({
        id: p.id,
        key: p.key,
        name: p.name,
      }));
    });
  },

  /**
   * Fetch active sprints for a board.
   */
  async getSprints(boardId: number): Promise<JiraSprint[]> {
    return withRefresh(async () => {
      const config = useJiraStore.getState().config;
      if (!config) throw new Error('Jira not configured');

      const client = axios.create({
        baseURL: `https://api.atlassian.com/ex/jira/${config.cloudId}/rest/agile/1.0`,
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          Accept: 'application/json',
        },
      });

      const response = await client.get(`/board/${boardId}/sprint`, {
        params: { state: 'active,future', maxResults: 20 },
      });
      return response.data.values.map((s: any) => ({
        id: s.id,
        name: s.name,
        state: s.state,
      }));
    });
  },

  /**
   * Create a Jira issue from a BugReport.
   */
  async createIssue(report: BugReport): Promise<JiraIssue> {
    return withRefresh(async () => {
      const client = createClient();
      const store = useJiraStore.getState();
      const projectKey = store.selectedProject?.key || store.config?.projectKey || 'APP';

      const body: any = {
        fields: {
          project: { key: projectKey },
          summary: report.title,
          issuetype: { name: 'Bug' },
          priority: { name: mapSeverityToPriority(report.severity) },
          description: buildAdfDescription(report),
          labels: ['bugshot', 'mobile-qa'],
        },
      };

      // Add sprint if selected
      if (store.selectedSprint) {
        body.fields.customfield_10020 = store.selectedSprint.id;
      }

      const response = await client.post('/issue', body);

      return {
        key: response.data.key,
        summary: report.title,
        status: 'To Do',
        priority: mapSeverityToPriority(report.severity),
      };
    });
  },

  /**
   * Upload attachments to an existing Jira issue.
   */
  async uploadAttachments(
    issueKey: string,
    files: { path: string; name: string; mimeType: string }[]
  ): Promise<void> {
    return withRefresh(async () => {
      const config = useJiraStore.getState().config;
      if (!config) throw new Error('Jira not configured');

      for (const file of files) {
        const exists = await RNFS.exists(file.path);
        if (!exists) continue;

        const formData = new FormData();
        formData.append('file', {
          uri: `file://${file.path}`,
          name: file.name,
          type: file.mimeType,
        } as any);

        await axios.post(
          `https://api.atlassian.com/ex/jira/${config.cloudId}/rest/api/3/issue/${issueKey}/attachments`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${config.accessToken}`,
              'Content-Type': 'multipart/form-data',
              'X-Atlassian-Token': 'no-check',
            },
          }
        );
      }
    });
  },

  /**
   * Get issue details by key.
   */
  async getIssue(issueKey: string): Promise<JiraIssue> {
    return withRefresh(async () => {
      const client = createClient();
      const response = await client.get(`/issue/${issueKey}`, {
        params: { fields: 'summary,status,priority,assignee' },
      });

      const fields = response.data.fields;
      return {
        key: response.data.key,
        summary: fields.summary,
        status: fields.status?.name ?? 'Unknown',
        priority: fields.priority?.name ?? 'Medium',
        assignee: fields.assignee?.displayName,
      };
    });
  },

  /**
   * Transition an issue to a new status.
   */
  async transitionIssue(issueKey: string, transitionName: string): Promise<void> {
    return withRefresh(async () => {
      const client = createClient();

      // Get available transitions
      const transitionsResponse = await client.get(`/issue/${issueKey}/transitions`);
      const transition = transitionsResponse.data.transitions.find(
        (t: any) => t.name.toLowerCase() === transitionName.toLowerCase()
      );

      if (!transition) {
        throw new Error(`Transition "${transitionName}" not found for issue ${issueKey}`);
      }

      await client.post(`/issue/${issueKey}/transitions`, {
        transition: { id: transition.id },
      });
    });
  },

  /**
   * Submit a complete bug report: create issue + upload attachments.
   */
  async submitBugReport(report: BugReport): Promise<JiraIssue> {
    const issue = await this.createIssue(report);

    // Upload attachments
    const attachments: { path: string; name: string; mimeType: string }[] = [];

    if (report.screenshotPath) {
      attachments.push({
        path: report.screenshotPath,
        name: `screenshot_${issue.key}.png`,
        mimeType: 'image/png',
      });
    }

    if (report.recordingPath) {
      attachments.push({
        path: report.recordingPath,
        name: `recording_${issue.key}.mp4`,
        mimeType: 'video/mp4',
      });
    }

    if (attachments.length > 0) {
      await this.uploadAttachments(issue.key, attachments);
    }

    return issue;
  },
};
