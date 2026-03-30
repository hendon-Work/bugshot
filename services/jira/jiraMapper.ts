import { Severity, BugReport, DeviceInfo, ReproStep, ConsoleLog, NetworkLog } from '../../types';
import { JiraPriority } from '../../types/jira';

/**
 * Maps BugShot severity to Jira priority.
 */
export function mapSeverityToPriority(severity: Severity): JiraPriority {
  const mapping: Record<Severity, JiraPriority> = {
    critical: 'Highest',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };
  return mapping[severity];
}

/**
 * Build Jira ADF (Atlassian Document Format) description from a BugReport.
 */
export function buildAdfDescription(report: BugReport): object {
  const content: any[] = [];

  // Bug description
  if (report.description) {
    content.push({
      type: 'paragraph',
      content: [{ type: 'text', text: report.description }],
    });
  }

  // Device info section
  content.push(
    heading('디바이스 정보'),
    table([
      ['기기', report.deviceInfo.model],
      ['OS', report.deviceInfo.os],
      ['앱 버전', report.deviceInfo.appVersion],
    ])
  );

  // Repro steps
  if (report.reproSteps.length > 0) {
    content.push(heading('재현 스텝'));
    content.push({
      type: 'orderedList',
      content: report.reproSteps.map((step) => ({
        type: 'listItem',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: `[${step.timestamp}] ${step.action}: ${step.target}`,
                marks: step.action === 'error' ? [{ type: 'strong' }] : undefined,
              },
            ],
          },
        ],
      })),
    });
  }

  // Console logs (errors/warnings only)
  const importantLogs = report.consoleLogs.filter(
    (l) => l.level === 'E' || l.level === 'W'
  );
  if (importantLogs.length > 0) {
    content.push(heading('콘솔 로그 (에러/경고)'));
    content.push({
      type: 'codeBlock',
      attrs: { language: 'text' },
      content: [
        {
          type: 'text',
          text: importantLogs
            .map((l) => `${l.timestamp} ${l.level}/${l.tag}: ${l.message}`)
            .join('\n'),
        },
      ],
    });
  }

  // Network failures
  const failedRequests = report.networkLogs.filter((n) => n.failed);
  if (failedRequests.length > 0) {
    content.push(heading('실패한 네트워크 요청'));
    content.push(
      table(
        failedRequests.map((n) => [
          n.method,
          n.url,
          n.statusCode?.toString() ?? 'FAIL',
          n.duration,
        ]),
        ['Method', 'URL', 'Status', 'Duration']
      )
    );
  }

  // Category + severity metadata
  content.push(heading('메타데이터'));
  content.push(
    table([
      ['카테고리', report.category],
      ['심각도', report.severity],
      ['테스트 케이스', report.testCaseId ?? '없음'],
    ])
  );

  // BugShot footer
  content.push({
    type: 'paragraph',
    content: [
      {
        type: 'text',
        text: '— BugShot 오버레이 버그 리포터에서 자동 생성됨',
        marks: [{ type: 'em' }],
      },
    ],
  });

  return {
    version: 1,
    type: 'doc',
    content,
  };
}

function heading(text: string): object {
  return {
    type: 'heading',
    attrs: { level: 3 },
    content: [{ type: 'text', text }],
  };
}

function table(rows: string[][], headers?: string[]): object {
  const tableRows: any[] = [];

  if (headers) {
    tableRows.push({
      type: 'tableRow',
      content: headers.map((h) => ({
        type: 'tableHeader',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: h, marks: [{ type: 'strong' }] }] },
        ],
      })),
    });
  }

  for (const row of rows) {
    tableRows.push({
      type: 'tableRow',
      content: row.map((cell) => ({
        type: 'tableCell',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: cell }] }],
      })),
    });
  }

  return { type: 'table', content: tableRows };
}
