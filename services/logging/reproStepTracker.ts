import { NativeModules, Platform } from 'react-native';
import { ReproStep } from '../../types';

const { AccessibilityLoggerModule } = NativeModules;

export const reproStepTracker = {
  /**
   * Check if the AccessibilityService is enabled.
   */
  async isEnabled(): Promise<boolean> {
    if (Platform.OS !== 'android' || !AccessibilityLoggerModule) return false;
    return AccessibilityLoggerModule.isServiceEnabled();
  },

  /**
   * Open system accessibility settings for the user to enable the service.
   */
  openSettings(): void {
    if (Platform.OS !== 'android' || !AccessibilityLoggerModule) return;
    AccessibilityLoggerModule.openAccessibilitySettings();
  },

  /**
   * Get recent repro steps from the AccessibilityService buffer.
   * @param maxCount Maximum number of steps to retrieve (default 50).
   */
  async getRecentSteps(maxCount: number = 50): Promise<ReproStep[]> {
    if (Platform.OS !== 'android' || !AccessibilityLoggerModule) return [];

    const raw = await AccessibilityLoggerModule.getRecentSteps(maxCount);
    return (raw as any[]).map((entry) => ({
      timestamp: entry.timestamp,
      action: mapAction(entry.action),
      target: entry.target,
    }));
  },

  /**
   * Clear the repro step buffer.
   */
  async clear(): Promise<void> {
    if (Platform.OS !== 'android' || !AccessibilityLoggerModule) return;
    return AccessibilityLoggerModule.clearSteps();
  },
};

function mapAction(action: string): ReproStep['action'] {
  switch (action) {
    case 'tap': return 'tap';
    case 'input': return 'input';
    case 'scroll': return 'scroll';
    case 'launch': return 'launch';
    default: return 'tap';
  }
}
