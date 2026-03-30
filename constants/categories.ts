export const categories = [
  'UI',
  'Functional',
  'Performance',
  'Network',
  'Crash',
  'Theme',
  'Auth',
  'Data',
  'Other',
] as const;

export type Category = (typeof categories)[number];
