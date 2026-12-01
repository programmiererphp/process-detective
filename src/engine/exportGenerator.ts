/**
 * Process Detective - Report and Export Generators
 * Produces:
 * 1. Self-contained compact HTML Analysis Report (safe HTML escaping, responsive CSS, embedded SVG)
 * 2. Full Machine-Readable JSON Export
 * 3. Sanitized CSV Case Metrics (Formula Injection protected)
 * Author: Oleg Khutoryansky (Göttingen)
 */

import { GeminiStructuredReport, ProcessMetrics, RuleObservation, SupportedLanguage } from '../types';
import { escapeHtml, neutralizeCsvFormula } from './csvParser';
import { getTranslation } from '../i18n/translations';

/**
 * Downloads a string as a file in the browser
 */
export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates a clean standalone HTML report
 */
export function generateHtmlReport(
  metrics: ProcessMetrics,
  observations: RuleObservation[],
  aiReport: GeminiStructuredReport | null,
  lang: SupportedLanguage,
  svgMarkup?: string
): string {
  const t = getTranslation(lang);
  const timestamp = new Date().toISOString();

  const formattedObservations = observations
    .map((obs) => {
      let desc = (t as any)[obs.descriptionKey] || obs.descriptionKey;
      if (obs.params) {
        for (const [k, v] of Object.entries(obs.params)) {
          desc = desc.replace(new RegExp(`\\{${k}\\}`, 'g'), escapeHtml(String(v)));
        }
      }
      const title = (t as any)[obs.titleKey] || obs.titleKey;
      const rec = obs.recommendationKey ? (t as any)[obs.recommendationKey] || '' : '';

      return `
      <div class="rule-card ${obs.severity}">
        <div class="rule-header">
          <span class="badge ${obs.severity}">${escapeHtml(obs.metricValue || obs.severity)}</span>
          <h3>${escapeHtml(title)}</h3>
        </div>
        <p class="rule-desc">${desc}</p>
        ${rec ? `<p class="rule-rec"><strong>Empfehlung / Recommendation:</strong> ${escapeHtml(rec)}</p>` : ''}
      </div>`;
    })
    .join('');

  const bottleneckRows = metrics.bottlenecks
    .slice(0, 10)
    .map((b) => `
      <tr>
        <td>#${b.rank}</td>
        <td><strong>${escapeHtml(b.source)}</strong> &rarr; <strong>${escapeHtml(b.target)}</strong></td>
        <td>${b.transitionCount}</td>
        <td>${b.caseCount}</td>
        <td><strong>${b.medianIntervalHours.toFixed(1)} h</strong></td>
        <td>${b.meanIntervalHours.toFixed(1)} h</td>
        <td>${b.crossDepartment ? '<span class="pill-badge">' + escapeHtml(t.yes) + '</span>' : escapeHtml(t.no)}</td>
      </tr>
    `)
    .join('');

  const variantRows = metrics.variants
    .slice(0, 8)
    .map((v, i) => `
      <tr>
        <td>#${i + 1}</td>
        <td><div class="variant-steps">${v.sequence.map((s) => `<span class="step-badge">${escapeHtml(s)}</span>`).join(' &rarr; ')}</div></td>
        <td><strong>${v.caseCount}</strong> (${v.casePercentage.toFixed(1)}%)</td>
        <td>${v.medianDurationHours.toFixed(1)} h</td>
        <td>${v.hasRework ? '<span class="pill-rework">' + escapeHtml(t.hasReworkBadge) + '</span>' : '<span class="pill-linear">' + escapeHtml(t.normalBadge) + '</span>'}</td>
      </tr>
    `)
    .join('');

  const aiSection = aiReport
    ? `
    <section class="section">
      <div class="section-title">
        <h2>${escapeHtml(t.aiAdvisorTitle)}</h2>
        <span class="pill-ai">Gemini Flash Analysis</span>
      </div>
      <p class="summary-box">${escapeHtml(aiReport.summary)}</p>
      
      <div class="grid-2">
        <div class="ai-box">
          <h4>${escapeHtml(t.aiFindingsTitle)}</h4>
          <ul>
            ${aiReport.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
        </div>
        <div class="ai-box">
          <h4>${escapeHtml(t.aiRecsTitle)}</h4>
          <ul>
            ${aiReport.recommendations.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="limitations-box">
        <strong>${escapeHtml(t.aiLimitationsTitle)}:</strong>
        <ul>
          ${aiReport.limitations.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
        </ul>
      </div>
    </section>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <title>Process Detective - ${escapeHtml(t.appTitle)} Report</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    :root {
      --navy: #0f172a;
      --navy-light: #1e293b;
      --teal: #0d9488;
      --teal-light: #14b8a6;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --border: #e2e8f0;
      --text: #334155;
      --text-dark: #0f172a;
      --alert: #dc2626;
      --warning: #d97706;
      --success: #16a34a;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; padding: 24px; }
    .container { max-width: 1100px; margin: 0 auto; background: var(--card-bg); border-radius: 12px; border: 1px solid var(--border); box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden; }
    .header { background: var(--navy); color: #fff; padding: 32px; border-bottom: 3px solid var(--teal); }
    .header h1 { font-size: 26px; color: #fff; margin-bottom: 6px; }
    .header p { color: #94a3b8; font-size: 14px; }
    .meta-bar { display: flex; justify-content: space-between; font-size: 12px; color: #cbd5e1; margin-top: 16px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; }
    .disclaimer-banner { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; margin: 24px; border-radius: 6px; font-size: 13px; color: #92400e; }
    .section { padding: 24px; border-bottom: 1px solid var(--border); }
    .section-title { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .section-title h2 { font-size: 18px; color: var(--navy); }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 12px; }
    .kpi-card { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 16px; text-align: center; }
    .kpi-value { font-size: 24px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
    .kpi-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; }
    .graph-container { background: #fafafa; border: 1px solid var(--border); border-radius: 8px; padding: 16px; overflow-x: auto; text-align: center; margin-top: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
    th { background: #f1f5f9; color: var(--navy); font-weight: 600; }
    .rule-card { border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 12px; background: #fff; }
    .rule-card.alert { border-left: 4px solid var(--alert); }
    .rule-card.warning { border-left: 4px solid var(--warning); }
    .rule-card.success { border-left: 4px solid var(--success); }
    .rule-card.info { border-left: 4px solid var(--teal); }
    .rule-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 9999px; }
    .badge.alert { background: #fee2e2; color: var(--alert); }
    .badge.warning { background: #fef3c7; color: var(--warning); }
    .badge.success { background: #dcfce7; color: var(--success); }
    .badge.info { background: #ccfbf1; color: var(--teal); }
    .rule-desc { font-size: 13px; color: #475569; margin-bottom: 6px; }
    .rule-rec { font-size: 12px; color: #1e293b; background: var(--bg); padding: 8px; border-radius: 4px; }
    .variant-steps { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
    .step-badge { background: #e2e8f0; color: #1e293b; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 500; }
    .pill-rework { background: #fee2e2; color: #991b1b; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; }
    .pill-linear { background: #f1f5f9; color: #475569; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
    .pill-ai { background: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; }
    .ai-box { background: #f8fafc; border: 1px solid var(--border); border-radius: 8px; padding: 14px; }
    .ai-box h4 { font-size: 13px; color: var(--navy); margin-bottom: 8px; }
    .ai-box ul { padding-left: 18px; font-size: 13px; color: #334155; }
    .summary-box { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; padding: 14px; border-radius: 8px; font-size: 14px; margin-bottom: 12px; }
    .limitations-box { font-size: 12px; color: #64748b; margin-top: 12px; padding: 10px; background: #f1f5f9; border-radius: 6px; }
    .footer { padding: 24px; text-align: center; font-size: 12px; color: #94a3b8; background: #f8fafc; }
    .footer a { color: var(--teal); text-decoration: none; font-weight: 500; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${escapeHtml(t.appTitle)}</h1>
      <p>${escapeHtml(t.appSubtitle)} &bull; Oleg Khutoryansky, Göttingen</p>
      <div class="meta-bar">
        <span>Report Generated: ${escapeHtml(timestamp)}</span>
        <span>${escapeHtml(t.portfolioBadge)}</span>
      </div>
    </div>

    <div class="disclaimer-banner">
      <strong>${escapeHtml(t.elapsedIntervalDisclaimerTitle)}</strong><br>
      ${escapeHtml(t.elapsedIntervalDisclaimer)}
    </div>

    <!-- KPIs -->
    <section class="section">
      <div class="section-title">
        <h2>Key Performance Indicators (KPIs)</h2>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-value">${metrics.totalCases}</div>
          <div class="kpi-label">${escapeHtml(t.kpiCases)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${metrics.totalEvents}</div>
          <div class="kpi-label">${escapeHtml(t.kpiEvents)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${metrics.meanDurationHours.toFixed(1)} h</div>
          <div class="kpi-label">${escapeHtml(t.kpiMeanLeadTime)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${metrics.medianDurationHours.toFixed(1)} h</div>
          <div class="kpi-label">${escapeHtml(t.kpiMedianLeadTime)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${metrics.variantsCount}</div>
          <div class="kpi-label">${escapeHtml(t.kpiVariants)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${metrics.reworkPercentage.toFixed(1)}%</div>
          <div class="kpi-label">${escapeHtml(t.kpiReworkRate)}</div>
        </div>
      </div>
    </section>

    <!-- Deterministic Observations -->
    <section class="section">
      <div class="section-title">
        <h2>${escapeHtml(t.localDiagnosticsTitle)}</h2>
      </div>
      ${formattedObservations}
    </section>

    <!-- Embedded Process Graph if available -->
    ${svgMarkup ? `
    <section class="section">
      <div class="section-title">
        <h2>${escapeHtml(t.tabGraph)}</h2>
      </div>
      <div class="graph-container">
        ${svgMarkup}
      </div>
    </section>
    ` : ''}

    <!-- Top Bottlenecks -->
    <section class="section">
      <div class="section-title">
        <h2>${escapeHtml(t.bottlenecksTitle)}</h2>
      </div>
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(t.rankCol)}</th>
            <th>${escapeHtml(t.transitionCol)}</th>
            <th>${escapeHtml(t.countCol)}</th>
            <th>${escapeHtml(t.casesCol)}</th>
            <th>${escapeHtml(t.medianIntervalCol)}</th>
            <th>${escapeHtml(t.meanIntervalCol)}</th>
            <th>${escapeHtml(t.crossDeptCol)}</th>
          </tr>
        </thead>
        <tbody>
          ${bottleneckRows}
        </tbody>
      </table>
    </section>

    <!-- Top Variants -->
    <section class="section">
      <div class="section-title">
        <h2>${escapeHtml(t.variantsTitle)}</h2>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>${escapeHtml(t.sequenceCol)}</th>
            <th>${escapeHtml(t.shareCol)}</th>
            <th>${escapeHtml(t.medianIntervalCol)}</th>
            <th>${escapeHtml(t.reworkCol)}</th>
          </tr>
        </thead>
        <tbody>
          ${variantRows}
        </tbody>
      </table>
    </section>

    <!-- Gemini AI Section -->
    ${aiSection}

    <div class="footer">
      <p>${escapeHtml(t.footerDisclaimer)}</p>
      <p><a href="https://github.com/programmiererphp" target="_blank" rel="noopener noreferrer">${escapeHtml(t.footerRepoLink)}</a></p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates structured JSON export of all metrics
 */
export function generateJsonExport(
  metrics: ProcessMetrics,
  observations: RuleObservation[],
  aiReport: GeminiStructuredReport | null
): string {
  const exportPayload = {
    metadata: {
      tool: 'Process Detective',
      author: 'Oleg Khutoryansky (Göttingen)',
      github: 'https://github.com/programmiererphp',
      exportedAt: new Date().toISOString(),
      disclaimer:
        'Elapsed intervals represent inter-event duration, not proven waiting time. Synthetic demonstration data.',
    },
    kpis: {
      totalCases: metrics.totalCases,
      totalEvents: metrics.totalEvents,
      meanDurationHours: Number(metrics.meanDurationHours.toFixed(4)),
      medianDurationHours: Number(metrics.medianDurationHours.toFixed(4)),
      minDurationHours: Number(metrics.minDurationHours.toFixed(4)),
      maxDurationHours: Number(metrics.maxDurationHours.toFixed(4)),
      variantsCount: metrics.variantsCount,
      topVariantCoveragePercent: Number(metrics.topVariantCoveragePercent.toFixed(2)),
      casesWithReworkCount: metrics.casesWithReworkCount,
      reworkPercentage: Number(metrics.reworkPercentage.toFixed(2)),
    },
    localDiagnostics: observations,
    bottlenecks: metrics.bottlenecks,
    variants: metrics.variants.map((v) => ({
      sequence: v.sequence,
      caseCount: v.caseCount,
      casePercentage: Number(v.casePercentage.toFixed(2)),
      meanDurationHours: Number(v.meanDurationHours.toFixed(4)),
      medianDurationHours: Number(v.medianDurationHours.toFixed(4)),
      hasRework: v.hasRework,
    })),
    dfg: {
      nodes: metrics.dfg.nodes,
      edges: metrics.dfg.edges.map((e) => ({
        source: e.source,
        target: e.target,
        transitionCount: e.transitionCount,
        caseCount: e.caseCount,
        medianIntervalHours: Number(e.medianIntervalHours.toFixed(4)),
        meanIntervalHours: Number(e.meanIntervalHours.toFixed(4)),
      })),
    },
    casesSummary: metrics.cases.map((c) => ({
      caseId: c.caseId,
      startTime: c.startTime.toISOString(),
      endTime: c.endTime.toISOString(),
      durationHours: Number(c.durationHours.toFixed(4)),
      eventCount: c.eventCount,
      variantKey: c.variantKey,
      hasRework: c.hasRework,
      repeatedActivities: c.repeatedActivities,
      departments: c.departments,
    })),
    geminiInterpretation: aiReport || null,
  };

  return JSON.stringify(exportPayload, null, 2);
}

/**
 * Generates sanitized CSV of per-case metrics with formula-injection neutralization
 */
export function generateCasesCsv(metrics: ProcessMetrics): string {
  const headers = [
    'Case_ID',
    'Start_Time',
    'End_Time',
    'Duration_Hours',
    'Event_Count',
    'Variant',
    'Has_Rework',
    'Repeated_Activities',
    'Departments',
  ];

  const lines = [headers.join(',')];

  for (const c of metrics.cases) {
    const row = [
      `"${neutralizeCsvFormula(c.caseId).replace(/"/g, '""')}"`,
      `"${c.startTime.toISOString()}"`,
      `"${c.endTime.toISOString()}"`,
      c.durationHours.toFixed(2),
      c.eventCount.toString(),
      `"${neutralizeCsvFormula(c.variantKey).replace(/"/g, '""')}"`,
      c.hasRework ? 'true' : 'false',
      `"${neutralizeCsvFormula(c.repeatedActivities.join('; ')).replace(/"/g, '""')}"`,
      `"${neutralizeCsvFormula(c.departments.join('; ')).replace(/"/g, '""')}"`,
    ];
    lines.push(row.join(','));
  }

  return lines.join('\r\n');
}
