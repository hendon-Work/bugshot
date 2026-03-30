import { create } from 'zustand';

interface SettingsState {
  fabPosition: { x: number; y: number };
  autoDeviceInfo: boolean;
  autoReproSteps: boolean;
  autoConsoleLogs: boolean;
  autoNetworkLogs: boolean;

  setFabPosition: (pos: { x: number; y: number }) => void;
  setAutoDeviceInfo: (enabled: boolean) => void;
  setAutoReproSteps: (enabled: boolean) => void;
  setAutoConsoleLogs: (enabled: boolean) => void;
  setAutoNetworkLogs: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  fabPosition: { x: 320, y: 600 },
  autoDeviceInfo: true,
  autoReproSteps: true,
  autoConsoleLogs: true,
  autoNetworkLogs: true,

  setFabPosition: (pos) => set({ fabPosition: pos }),
  setAutoDeviceInfo: (enabled) => set({ autoDeviceInfo: enabled }),
  setAutoReproSteps: (enabled) => set({ autoReproSteps: enabled }),
  setAutoConsoleLogs: (enabled) => set({ autoConsoleLogs: enabled }),
  setAutoNetworkLogs: (enabled) => set({ autoNetworkLogs: enabled }),
}));
