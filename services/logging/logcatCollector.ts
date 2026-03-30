import { NativeModules, Platform } from 'react-native';
import { ConsoleLog } from '../../types';

const { LogcatModule } = NativeModules;

export const logcatCollector = {
  /**
   * Get recent logcat logs filtered by the current app's PID.
   * @param lineCount Number of recent log lines to retrieve (default 100).
   */
  async getRecentLogs(lineCount: number = 100): Promise<ConsoleLog[]> {
    if (Platform.OS !== 'android' || !LogcatModule) {
      return [];
    }

    const raw = await LogcatModule.getRecentLogs(lineCount);
    return (raw as any[]).map((entry) => ({
      timestamp: entry.timestamp,
      level: entry.level as ConsoleLog['level'],
      tag: entry.tag,
      message: entry.message,
    }));
  },

  /**
   * Clear logcat buffer.
   */
  async clear(): Promise<void> {
    if (Platform.OS !== 'android' || !LogcatModule) return;
    return LogcatModule.clearLogs();
  },
};
