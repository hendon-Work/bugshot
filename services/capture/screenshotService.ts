import { NativeModules, Platform } from 'react-native';

const { ScreenCaptureModule } = NativeModules;

export const screenshotService = {
  /**
   * Request MediaProjection permission from the user.
   * Returns true if granted.
   */
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    return ScreenCaptureModule.requestPermission();
  },

  /**
   * Capture a screenshot. Requires permission to be granted first.
   * Returns the file path to the PNG screenshot.
   */
  async capture(): Promise<string> {
    if (Platform.OS !== 'android') {
      throw new Error('Screenshot capture is only supported on Android');
    }
    return ScreenCaptureModule.capture();
  },
};
