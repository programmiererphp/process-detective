/**
 * Process Detective - Deterministic Local Rule Diagnostics
 * 100% deterministic rule-based analysis executed client-side.
 * Identifies bottlenecks, rework loops, standardization rates, and dispersion without external APIs.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import { ProcessMetrics, RuleObservation } from '../types';

export function runRuleDiagnostics(metrics: ProcessMetrics): RuleObservation[] {
  const observations: RuleObservation[] = [];

  if (metrics.totalCases === 0) return observations;

  // Rule 1: Primary Bottleneck Transition
  if (metrics.bottlenecks.length > 0) {
    const top = metrics.bottlenecks[0];
    if (top.medianIntervalHours > 0) {
      const shareOfTotal = metrics.medianDurationHours > 0
        ? Math.min(100, Math.round((top.medianIntervalHours / metrics.medianDurationHours) * 100))
        : 0;

      observations.push({
        id: 'rule-bottleneck-primary',
        severity: top.medianIntervalHours > 4 ? 'alert' : 'warning',
        titleKey: 'ruleBottleneckTitle',
        descriptionKey: 'ruleBottleneckDesc',
        params: {
          source: top.source,
          target: top.target,
          medianHours: top.medianIntervalHours.toFixed(1),
          share: shareOfTotal,
        },
        metricValue: `${top.medianIntervalHours.toFixed(1)} h`,
        recommendationKey: 'ruleBottleneckRec',
      });
    }
  }

  // Rule 2: Rework Loops & Repeated Steps
  if (metrics.casesWithReworkCount > 0) {
    // Collect which activities were repeated most
    const reworkActivityCounts = new Map<string, number>();
    for (const c of metrics.cases) {
      for (const act of c.repeatedActivities) {
        reworkActivityCounts.set(act, (reworkActivityCounts.get(act) || 0) + 1);
      }
    }
    const topRepeated = Array.from(reworkActivityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([act]) => `„${act}“`)
      .slice(0, 3)
      .join(', ');

    observations.push({
      id: 'rule-rework-detected',
      severity: metrics.reworkPercentage > 20 ? 'alert' : 'warning',
      titleKey: 'ruleReworkTitle',
      descriptionKey: 'ruleReworkDesc',
      params: {
        casesCount: metrics.casesWithReworkCount,
        totalCases: metrics.totalCases,
        percentage: metrics.reworkPercentage.toFixed(1),
        activities: topRepeated || 'Mehrfachschritte',
      },
      metricValue: `${metrics.reworkPercentage.toFixed(1)}%`,
      recommendationKey: 'ruleReworkRec',
    });
  } else {
    observations.push({
      id: 'rule-rework-clean',
      severity: 'success',
      titleKey: 'ruleReworkTitle',
      descriptionKey: 'ruleReworkDesc',
      params: {
        casesCount: 0,
        totalCases: metrics.totalCases,
        percentage: '0.0',
        activities: 'Keine Nacharbeit',
      },
      metricValue: '0%',
      recommendationKey: 'ruleReworkRec',
    });
  }

  // Rule 3: Process Standardization (Pareto Variant Distribution)
  const topCoverage = metrics.topVariantCoveragePercent;
  observations.push({
    id: 'rule-standardization',
    severity: topCoverage >= 60 ? 'success' : topCoverage >= 35 ? 'info' : 'warning',
    titleKey: 'ruleStandardizationTitle',
    descriptionKey: 'ruleStandardizationDesc',
    params: {
      topShare: topCoverage.toFixed(1),
      variantCount: metrics.variantsCount,
      totalCases: metrics.totalCases,
    },
    metricValue: `${topCoverage.toFixed(1)}%`,
    recommendationKey: 'ruleStandardizationRec',
  });

  // Rule 4: Lead Time Dispersion & Extreme Outliers
  if (metrics.totalCases > 1 && metrics.minDurationHours >= 0 && metrics.maxDurationHours > 0) {
    const ratio = metrics.minDurationHours > 0
      ? (metrics.maxDurationHours / metrics.minDurationHours).toFixed(1)
      : '> 100';

    observations.push({
      id: 'rule-dispersion',
      severity: Number(ratio) > 5 ? 'warning' : 'info',
      titleKey: 'ruleFastestSlowestTitle',
      descriptionKey: 'ruleFastestSlowestDesc',
      params: {
        minHours: metrics.minDurationHours.toFixed(1),
        maxHours: metrics.maxDurationHours.toFixed(1),
        ratio,
      },
      metricValue: `1 : ${ratio}`,
      recommendationKey: 'ruleFastestSlowestRec',
    });
  }

  return observations;
}
