import { NativeModules, Platform } from 'react-native';
import { DeviceInfo } from '../../types';

const { DeviceInfoModule } = NativeModules;

export const deviceInfoCollector = {
  /**
   * Collect current device information.
   */
  async collect(): Promise<DeviceInfo> {
    if (Platform.OS !== 'android' || !DeviceInfoModule) {
      return {
        model: 'Unknown',
        os: Platform.OS + ' ' + Platform.Version,
        appVersion: 'unknown',
      };
    }

    const info = await DeviceInfoModule.getDeviceInfo();
    return {
      model: info.model,
      os: info.os,
      appVersion: info.appVersion,
    };
  },
};
