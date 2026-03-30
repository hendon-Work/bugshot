import AsyncStorage from '@react-native-async-storage/async-storage';
import { TestCase } from '../types';

const STORAGE_KEY = '@bugshot/test_cases';

// Default mock test cases for development
const defaultTestCases: TestCase[] = [
  { id: 'TC-001', suite: '로그인', name: '이메일/비밀번호 로그인', status: 'fail', steps: 5, priority: 'P0' },
  { id: 'TC-002', suite: '로그인', name: '소셜 로그인 (Google)', status: 'pass', steps: 3, priority: 'P0' },
  { id: 'TC-003', suite: '로그인', name: '비밀번호 찾기', status: 'pass', steps: 4, priority: 'P1' },
  { id: 'TC-012', suite: '테마', name: '다크모드 전환', status: 'fail', steps: 3, priority: 'P1' },
  { id: 'TC-013', suite: '테마', name: '시스템 테마 동기화', status: 'pass', steps: 2, priority: 'P2' },
  { id: 'TC-025', suite: '성능', name: '목록 스크롤 성능', status: 'fail', steps: 4, priority: 'P1' },
  { id: 'TC-026', suite: '성능', name: '앱 시작 시간', status: 'pass', steps: 2, priority: 'P0' },
  { id: 'TC-030', suite: '네트워크', name: '오프라인 모드', status: 'pending', steps: 6, priority: 'P1' },
  { id: 'TC-031', suite: '네트워크', name: 'API 타임아웃 처리', status: 'fail', steps: 3, priority: 'P2' },
];

export const testCaseRepository = {
  /**
   * Get all test cases.
   */
  async getAll(): Promise<TestCase[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    // Initialize with default data on first access
    await this.saveAll(defaultTestCases);
    return defaultTestCases;
  },

  /**
   * Get test cases filtered by suite.
   */
  async getBySuite(suite: string): Promise<TestCase[]> {
    const all = await this.getAll();
    return all.filter((tc) => tc.suite === suite);
  },

  /**
   * Get unique suite names.
   */
  async getSuites(): Promise<string[]> {
    const all = await this.getAll();
    return [...new Set(all.map((tc) => tc.suite))];
  },

  /**
   * Search test cases by ID or name.
   */
  async search(query: string): Promise<TestCase[]> {
    const all = await this.getAll();
    const q = query.toLowerCase();
    return all.filter(
      (tc) =>
        tc.id.toLowerCase().includes(q) ||
        tc.name.toLowerCase().includes(q) ||
        tc.suite.toLowerCase().includes(q)
    );
  },

  /**
   * Get a single test case by ID.
   */
  async getById(id: string): Promise<TestCase | undefined> {
    const all = await this.getAll();
    return all.find((tc) => tc.id === id);
  },

  /**
   * Update a test case's status.
   */
  async updateStatus(id: string, status: TestCase['status']): Promise<void> {
    const all = await this.getAll();
    const updated = all.map((tc) => (tc.id === id ? { ...tc, status } : tc));
    await this.saveAll(updated);
  },

  /**
   * Add a new test case.
   */
  async add(testCase: TestCase): Promise<void> {
    const all = await this.getAll();
    all.push(testCase);
    await this.saveAll(all);
  },

  /**
   * Save all test cases.
   */
  async saveAll(testCases: TestCase[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(testCases));
  },
};
