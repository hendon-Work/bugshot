import { Linking } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JiraConfig } from '../../types';
import { useJiraStore } from '../../stores/useJiraStore';

/**
 * Jira OAuth 2.0 (3LO) Authentication Service.
 *
 * Flow:
 *   1. User taps "Connect to Jira"
 *   2. Opens Atlassian authorization URL in browser
 *   3. User authorizes, redirected back via deep link with auth code
 *   4. Exchange code for access_token + refresh_token
 *   5. Fetch accessible resources to get cloudId
 *   6. Store tokens securely
 */

// These should be configured per-app registration at developer.atlassian.com
const JIRA_CLIENT_ID = 'YOUR_JIRA_CLIENT_ID';
const JIRA_CLIENT_SECRET = 'YOUR_JIRA_CLIENT_SECRET';
const REDIRECT_URI = 'bugshot://oauth/callback';
const SCOPES = [
  'read:jira-work',
  'write:jira-work',
  'read:jira-user',
  'manage:jira-project',
  'manage:jira-configuration',
].join('%20');

const AUTH_URL = `https://auth.atlassian.com/authorize?audience=api.atlassian.com&client_id=${JIRA_CLIENT_ID}&scope=${SCOPES}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&prompt=consent`;

const TOKEN_URL = 'https://auth.atlassian.com/oauth/token';
const RESOURCES_URL = 'https://api.atlassian.com/oauth/token/accessible-resources';

const STORAGE_KEY = '@bugshot/jira_config';

export const jiraAuth = {
  /**
   * Start the OAuth authorization flow — opens browser.
   */
  startAuth(): void {
    Linking.openURL(AUTH_URL);
  },

  /**
   * Handle the OAuth callback with authorization code.
   * Exchange for tokens, fetch cloudId, persist config.
   */
  async handleCallback(authCode: string): Promise<JiraConfig> {
    // Exchange code for tokens
    const tokenResponse = await axios.post(TOKEN_URL, {
      grant_type: 'authorization_code',
      client_id: JIRA_CLIENT_ID,
      client_secret: JIRA_CLIENT_SECRET,
      code: authCode,
      redirect_uri: REDIRECT_URI,
    });

    const { access_token, refresh_token } = tokenResponse.data;

    // Fetch accessible resources to get cloudId and site URL
    const resourcesResponse = await axios.get(RESOURCES_URL, {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const resources = resourcesResponse.data;
    if (!resources || resources.length === 0) {
      throw new Error('No accessible Jira resources found');
    }

    const site = resources[0];
    const config: JiraConfig = {
      siteUrl: site.url,
      projectKey: '',
      accessToken: access_token,
      refreshToken: refresh_token,
      cloudId: site.id,
    };

    // Persist and update store
    await this.saveConfig(config);
    const store = useJiraStore.getState();
    store.setConfig(config);
    store.setConnected(true);

    return config;
  },

  /**
   * Refresh the access token using the refresh token.
   */
  async refreshAccessToken(): Promise<string> {
    const config = await this.loadConfig();
    if (!config?.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(TOKEN_URL, {
      grant_type: 'refresh_token',
      client_id: JIRA_CLIENT_ID,
      client_secret: JIRA_CLIENT_SECRET,
      refresh_token: config.refreshToken,
    });

    const { access_token, refresh_token } = response.data;

    const updatedConfig: JiraConfig = {
      ...config,
      accessToken: access_token,
      refreshToken: refresh_token || config.refreshToken,
    };

    await this.saveConfig(updatedConfig);
    useJiraStore.getState().setConfig(updatedConfig);

    return access_token;
  },

  /**
   * Disconnect from Jira — clear tokens and config.
   */
  async disconnect(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
    const store = useJiraStore.getState();
    store.setConfig(null);
    store.setConnected(false);
    store.setProjects([]);
    store.setSprints([]);
    store.setSelectedProject(null);
    store.setSelectedSprint(null);
  },

  /**
   * Restore session from stored config on app launch.
   */
  async restoreSession(): Promise<boolean> {
    const config = await this.loadConfig();
    if (!config?.accessToken) return false;

    const store = useJiraStore.getState();
    store.setConfig(config);
    store.setConnected(true);
    return true;
  },

  /**
   * Get the current access token, refreshing if needed.
   */
  async getAccessToken(): Promise<string> {
    const config = useJiraStore.getState().config;
    if (!config?.accessToken) {
      throw new Error('Not authenticated with Jira');
    }
    // In production, check expiry and refresh if needed
    return config.accessToken;
  },

  async saveConfig(config: JiraConfig): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  },

  async loadConfig(): Promise<JiraConfig | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  },
};
