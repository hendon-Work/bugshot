import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { OverlayModule } = NativeModules;

const emitter = Platform.OS === 'android' && OverlayModule
  ? new NativeEventEmitter(OverlayModule)
  : null;

export const overlayService = {
  /**
   * Show the floating overlay button.
   */
  async show(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    return OverlayModule.show();
  },

  /**
   * Hide the floating overlay button.
   */
  async hide(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    return OverlayModule.hide();
  },

  /**
   * Check if SYSTEM_ALERT_WINDOW permission is granted.
   */
  async isPermissionGranted(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    return OverlayModule.isOverlayPermissionGranted();
  },

  /**
   * Open system settings to grant overlay permission.
   */
  requestPermission(): void {
    if (Platform.OS !== 'android') return;
    OverlayModule.requestOverlayPermission();
  },

  /**
   * Listen for FAB tap events.
   */
  onFabClick(callback: () => void) {
    if (!emitter) return { remove: () => {} };
    const subscription = emitter.addListener('onOverlayFabClick', callback);
    return subscription;
  },
};
