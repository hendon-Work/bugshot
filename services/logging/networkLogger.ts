import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { NetworkLog } from '../../types';

/**
 * NetworkLogger — Axios interceptor that records all HTTP requests/responses.
 *
 * Usage:
 *   import { networkLogger } from './services/logging/networkLogger';
 *   networkLogger.attach(axiosInstance);
 *   // ... later ...
 *   const logs = networkLogger.getLogs();
 */

interface PendingRequest {
  startTime: number;
  method: string;
  url: string;
}

const MAX_LOGS = 200;
let logs: NetworkLog[] = [];
const pendingRequests = new Map<string, PendingRequest>();

function getRequestId(config: InternalAxiosRequestConfig): string {
  return `${config.method}-${config.url}-${Date.now()}`;
}

function formatTimestamp(): string {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function addLog(log: NetworkLog) {
  logs.push(log);
  if (logs.length > MAX_LOGS) {
    logs = logs.slice(-MAX_LOGS);
  }
}

export const networkLogger = {
  /**
   * Attach interceptors to an Axios instance to start logging.
   */
  attach(instance: AxiosInstance): void {
    // Request interceptor
    instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const requestId = getRequestId(config);
        (config as any).__bugshot_request_id = requestId;
        pendingRequests.set(requestId, {
          startTime: Date.now(),
          method: (config.method || 'GET').toUpperCase(),
          url: config.url || '',
        });
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    instance.interceptors.response.use(
      (response: AxiosResponse) => {
        const requestId = (response.config as any).__bugshot_request_id;
        const pending = pendingRequests.get(requestId);

        if (pending) {
          const duration = Date.now() - pending.startTime;
          addLog({
            timestamp: formatTimestamp(),
            method: pending.method as NetworkLog['method'],
            url: pending.url,
            statusCode: response.status,
            duration: `${duration}ms`,
            failed: false,
          });
          pendingRequests.delete(requestId);
        }

        return response;
      },
      (error: AxiosError) => {
        const requestId = (error.config as any)?.__bugshot_request_id;
        const pending = requestId ? pendingRequests.get(requestId) : null;

        if (pending) {
          const duration = Date.now() - pending.startTime;
          addLog({
            timestamp: formatTimestamp(),
            method: pending.method as NetworkLog['method'],
            url: pending.url,
            statusCode: error.response?.status ?? null,
            duration: error.response ? `${duration}ms` : '—',
            failed: true,
          });
          pendingRequests.delete(requestId);
        }

        return Promise.reject(error);
      }
    );
  },

  /**
   * Get all recorded network logs.
   */
  getLogs(): NetworkLog[] {
    return [...logs];
  },

  /**
   * Get recent logs (last N entries).
   */
  getRecentLogs(count: number = 50): NetworkLog[] {
    return logs.slice(-count);
  },

  /**
   * Clear all recorded logs.
   */
  clear(): void {
    logs = [];
    pendingRequests.clear();
  },
};
