import { create } from 'zustand';
import { BugReport, Severity, BugStatus } from '../types';
import { bugReportDb } from '../database/bugReportDb';

interface ReportState {
  reports: BugReport[];
  currentReport: Partial<BugReport> | null;
  isLoading: boolean;
  error: string | null;

  loadReports: () => Promise<void>;
  setCurrentReport: (report: Partial<BugReport> | null) => void;
  updateCurrentReport: (updates: Partial<BugReport>) => void;
  addReport: (report: BugReport) => void;
  updateReport: (id: string, updates: Partial<BugReport>) => void;
  deleteReport: (id: string) => void;
  searchReports: (query: string) => Promise<void>;
  filterReports: (options: { severity?: string; status?: string; category?: string }) => Promise<void>;
}

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  currentReport: null,
  isLoading: false,
  error: null,

  loadReports: async () => {
    set({ isLoading: true, error: null });
    try {
      const reports = await bugReportDb.getAll();
      set({ reports, isLoading: false });
    } catch (e) {
      set({ error: '리포트를 불러오는데 실패했습니다.', isLoading: false });
    }
  },

  setCurrentReport: (report) => set({ currentReport: report }),

  updateCurrentReport: (updates) =>
    set((state) => ({
      currentReport: state.currentReport
        ? { ...state.currentReport, ...updates }
        : updates,
    })),

  addReport: async (report) => {
    set((state) => ({ reports: [report, ...state.reports] }));
    try {
      await bugReportDb.insert(report);
    } catch (e) {
      console.warn('Failed to persist report:', e);
    }
  },

  updateReport: async (id, updates) => {
    set((state) => ({
      reports: state.reports.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
    try {
      await bugReportDb.update(id, updates);
    } catch (e) {
      console.warn('Failed to update report in DB:', e);
    }
  },

  deleteReport: async (id) => {
    set((state) => ({
      reports: state.reports.filter((r) => r.id !== id),
    }));
    try {
      await bugReportDb.delete(id);
    } catch (e) {
      console.warn('Failed to delete report from DB:', e);
    }
  },

  searchReports: async (query) => {
    set({ isLoading: true, error: null });
    try {
      const reports = query.trim()
        ? await bugReportDb.search(query)
        : await bugReportDb.getAll();
      set({ reports, isLoading: false });
    } catch (e) {
      set({ error: '검색에 실패했습니다.', isLoading: false });
    }
  },

  filterReports: async (options) => {
    set({ isLoading: true, error: null });
    try {
      const reports = await bugReportDb.filter(options);
      set({ reports, isLoading: false });
    } catch (e) {
      set({ error: '필터링에 실패했습니다.', isLoading: false });
    }
  },
}));
