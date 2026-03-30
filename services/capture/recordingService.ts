import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { ScreenRecorderModule } = NativeModules;

const emitter = Platform.OS === 'android' && ScreenRecorderModule
  ? new NativeEventEmitter(ScreenRecorderModule)
  : null;

export const recordingService = {
  /**
   * Start screen recording.
   * Requires MediaProjection permission (call screenshotService.requestPermission() first).
   */
  async startRecording(): Promise<void> {
    if (Platform.OS !== 'android') {
      throw new Error('Screen recording is only supported on Android');
    }
    return ScreenRecorderModule.startRecording();
  },

  /**
   * Stop screen recording.
   * Returns the file path to the MP4 recording.
   */
  async stopRecording(): Promise<string> {
    if (Platform.OS !== 'android') {
      throw new Error('Screen recording is only supported on Android');
    }
    return ScreenRecorderModule.stopRecording();
  },

  /**
   * Check if a recording is currently in progress.
   */
  async isRecording(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    return ScreenRecorderModule.isRecording();
  },

  /**
   * Listen for recording timer ticks (every second).
   */
  onTick(callback: (seconds: number) => void) {
    if (!emitter) return { remove: () => {} };
    const subscription = emitter.addListener('onRecordingTick', (event) => {
      callback(event.seconds);
    });
    return subscription;
  },
};
