export interface TestCase {
  id: string;
  suite: string;
  name: string;
  status: 'pass' | 'fail' | 'skip' | 'pending';
  steps: number;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
}
