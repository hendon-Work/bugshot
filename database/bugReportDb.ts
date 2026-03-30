import * as SQLite from 'expo-sqlite';
import { BugReport, DeviceInfo, ReproStep, ConsoleLog, NetworkLog, Annotation } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('bugshot.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS bug_reports (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        severity TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT NOT NULL,
        assignee TEXT,
        screenshotPath TEXT,
        recordingPath TEXT,
        annotations TEXT,
        deviceInfo TEXT NOT NULL,
        reproSteps TEXT NOT NULL,
        consoleLogs TEXT NOT NULL,
        networkLogs TEXT NOT NULL,
        jiraKey TEXT,
        jiraStatus TEXT,
        testCaseId TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
  }
  return db;
}

function reportToRow(report: BugReport) {
  return {
    $id: report.id,
    $title: report.title,
    $description: report.description,
    $severity: report.severity,
    $category: report.category,
    $status: report.status,
    $assignee: report.assignee ?? null,
    $screenshotPath: report.screenshotPath ?? null,
    $recordingPath: report.recordingPath ?? null,
    $annotations: report.annotations ? JSON.stringify(report.annotations) : null,
    $deviceInfo: JSON.stringify(report.deviceInfo),
    $reproSteps: JSON.stringify(report.reproSteps),
    $consoleLogs: JSON.stringify(report.consoleLogs),
    $networkLogs: JSON.stringify(report.networkLogs),
    $jiraKey: report.jiraKey ?? null,
    $jiraStatus: report.jiraStatus ?? null,
    $testCaseId: report.testCaseId ?? null,
    $createdAt: report.createdAt,
    $updatedAt: report.updatedAt,
  };
}

function rowToReport(row: any): BugReport {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    severity: row.severity,
    category: row.category,
    status: row.status,
    assignee: row.assignee ?? undefined,
    screenshotPath: row.screenshotPath ?? undefined,
    recordingPath: row.recordingPath ?? undefined,
    annotations: row.annotations ? JSON.parse(row.annotations) : undefined,
    deviceInfo: JSON.parse(row.deviceInfo),
    reproSteps: JSON.parse(row.reproSteps),
    consoleLogs: JSON.parse(row.consoleLogs),
    networkLogs: JSON.parse(row.networkLogs),
    jiraKey: row.jiraKey ?? undefined,
    jiraStatus: row.jiraStatus ?? undefined,
    testCaseId: row.testCaseId ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const bugReportDb = {
  async init(): Promise<void> {
    await getDb();
  },

  async getAll(): Promise<BugReport[]> {
    const database = await getDb();
    const rows = await database.getAllAsync(
      'SELECT * FROM bug_reports ORDER BY createdAt DESC'
    );
    return rows.map(rowToReport);
  },

  async getById(id: string): Promise<BugReport | null> {
    const database = await getDb();
    const row = await database.getFirstAsync(
      'SELECT * FROM bug_reports WHERE id = ?',
      [id]
    );
    return row ? rowToReport(row) : null;
  },

  async insert(report: BugReport): Promise<void> {
    const database = await getDb();
    const params = reportToRow(report);
    await database.runAsync(
      `INSERT INTO bug_reports (id, title, description, severity, category, status, assignee,
        screenshotPath, recordingPath, annotations, deviceInfo, reproSteps, consoleLogs, networkLogs,
        jiraKey, jiraStatus, testCaseId, createdAt, updatedAt)
       VALUES ($id, $title, $description, $severity, $category, $status, $assignee,
        $screenshotPath, $recordingPath, $annotations, $deviceInfo, $reproSteps, $consoleLogs, $networkLogs,
        $jiraKey, $jiraStatus, $testCaseId, $createdAt, $updatedAt)`,
      params
    );
  },

  async update(id: string, updates: Partial<BugReport>): Promise<void> {
    const database = await getDb();
    const setClauses: string[] = [];
    const values: any[] = [];

    const fieldMap: Record<string, (v: any) => any> = {
      title: (v) => v,
      description: (v) => v,
      severity: (v) => v,
      category: (v) => v,
      status: (v) => v,
      assignee: (v) => v ?? null,
      screenshotPath: (v) => v ?? null,
      recordingPath: (v) => v ?? null,
      annotations: (v) => (v ? JSON.stringify(v) : null),
      deviceInfo: (v) => JSON.stringify(v),
      reproSteps: (v) => JSON.stringify(v),
      consoleLogs: (v) => JSON.stringify(v),
      networkLogs: (v) => JSON.stringify(v),
      jiraKey: (v) => v ?? null,
      jiraStatus: (v) => v ?? null,
      testCaseId: (v) => v ?? null,
      updatedAt: (v) => v,
    };

    for (const [key, transform] of Object.entries(fieldMap)) {
      if (key in updates) {
        setClauses.push(`${key} = ?`);
        values.push(transform((updates as any)[key]));
      }
    }

    if (setClauses.length === 0) return;

    // Always update updatedAt
    if (!('updatedAt' in updates)) {
      setClauses.push('updatedAt = ?');
      values.push(new Date().toISOString());
    }

    values.push(id);
    await database.runAsync(
      `UPDATE bug_reports SET ${setClauses.join(', ')} WHERE id = ?`,
      values
    );
  },

  async delete(id: string): Promise<void> {
    const database = await getDb();
    await database.runAsync('DELETE FROM bug_reports WHERE id = ?', [id]);
  },

  async search(query: string): Promise<BugReport[]> {
    const database = await getDb();
    const rows = await database.getAllAsync(
      `SELECT * FROM bug_reports
       WHERE title LIKE ? OR description LIKE ? OR jiraKey LIKE ?
       ORDER BY createdAt DESC`,
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );
    return rows.map(rowToReport);
  },

  async filter(options: {
    severity?: string;
    status?: string;
    category?: string;
  }): Promise<BugReport[]> {
    const conditions: string[] = [];
    const values: any[] = [];

    if (options.severity) {
      conditions.push('severity = ?');
      values.push(options.severity);
    }
    if (options.status) {
      conditions.push('status = ?');
      values.push(options.status);
    }
    if (options.category) {
      conditions.push('category = ?');
      values.push(options.category);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const database = await getDb();
    const rows = await database.getAllAsync(
      `SELECT * FROM bug_reports ${where} ORDER BY createdAt DESC`,
      values
    );
    return rows.map(rowToReport);
  },
};
