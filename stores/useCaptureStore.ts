import { create } from 'zustand';
import { Annotation } from '../types';

interface CaptureState {
  screenshotPath: string | null;
  recordingPath: string | null;
  isRecording: boolean;
  recordingDuration: number;
  annotations: Annotation[];

  setScreenshotPath: (path: string | null) => void;
  setRecordingPath: (path: string | null) => void;
  setIsRecording: (recording: boolean) => void;
  setRecordingDuration: (duration: number) => void;
  addAnnotation: (annotation: Annotation) => void;
  removeAnnotation: (id: string) => void;
  clearAnnotations: () => void;
  reset: () => void;
}

export const useCaptureStore = create<CaptureState>((set) => ({
  screenshotPath: null,
  recordingPath: null,
  isRecording: false,
  recordingDuration: 0,
  annotations: [],

  setScreenshotPath: (path) => set({ screenshotPath: path }),
  setRecordingPath: (path) => set({ recordingPath: path }),
  setIsRecording: (recording) => set({ isRecording: recording }),
  setRecordingDuration: (duration) => set({ recordingDuration: duration }),

  addAnnotation: (annotation) =>
    set((state) => ({ annotations: [...state.annotations, annotation] })),

  removeAnnotation: (id) =>
    set((state) => ({
      annotations: state.annotations.filter((a) => a.id !== id),
    })),

  clearAnnotations: () => set({ annotations: [] }),

  reset: () =>
    set({
      screenshotPath: null,
      recordingPath: null,
      isRecording: false,
      recordingDuration: 0,
      annotations: [],
    }),
}));
