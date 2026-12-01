/**
 * Process Detective - Deterministic Process Mining Engine
 * 100% Deterministic TypeScript implementation. Never delegates calculations to AI.
 * Computes: Lead times, mean/median stats, process variants, rework loops, and DFG transitions.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import {
  BottleneckTransition,
  CaseEvent,
  CaseSummary,
  DfgEdge,
  DfgNode,
  DirectlyFollowsGraph,
  ParsedEvent,
  ProcessMetrics,
  ProcessVariant,
} from '../types';

/**
 * Helper to compute median of a numeric array
 */
export function calculateMedian(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

/**
 * Formats duration in hours to a human-readable localized string
 */
export function formatDurationHours(hours: number): string {
  if (hours < 0) hours = 0;
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes} min`;
  }
  if (hours < 24) {
    return `${hours.toFixed(1)} h`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = (hours % 24).toFixed(1);
  return `${days} d ${remainingHours} h`;
}

/**
 * Computes all process mining metrics from parsed events
 */
export function computeProcessMetrics(events: ParsedEvent[]): ProcessMetrics {
  if (!events || events.length === 0) {
    return {
      totalCases: 0,
      totalEvents: 0,
      meanDurationHours: 0,
      medianDurationHours: 0,
      minDurationHours: 0,
      maxDurationHours: 0,
      variantsCount: 0,
      topVariantCoveragePercent: 0,
      casesWithReworkCount: 0,
      reworkPercentage: 0,
      variants: [],
      dfg: { nodes: [], edges: [], totalTransitions: 0, maxEdgeCount: 0, maxMedianIntervalHours: 0 },
      bottlenecks: [],
      cases: [],
      uniqueActivities: [],
      uniqueDepartments: [],
    };
  }

  // 1. Group events by Case ID
  const caseMap = new Map<string, ParsedEvent[]>();
  const allActivitiesSet = new Set<string>();
  const allDepartmentsSet = new Set<string>();

  for (const ev of events) {
    if (!caseMap.has(ev.caseId)) {
      caseMap.set(ev.caseId, []);
    }
    caseMap.get(ev.caseId)!.push(ev);
    allActivitiesSet.add(ev.activity);
    if (ev.department) {
      allDepartmentsSet.add(ev.department);
    }
  }

  // 2. Process each case timeline
  const caseSummaries: CaseSummary[] = [];
  const variantMap = new Map<string, { sequence: string[]; caseSummaries: CaseSummary[] }>();

  // DFG accumulators
  const transitionAccumulator = new Map<
    string,
    {
      source: string;
      target: string;
      intervalsMs: number[];
      caseIds: Set<string>;
    }
  >();

  const nodeStats = new Map<
    string,
    {
      frequency: number;
      caseIds: Set<string>;
      startCount: number;
      endCount: number;
      departments: Set<string>;
    }
  >();

  for (const act of allActivitiesSet) {
    nodeStats.set(act, {
      frequency: 0,
      caseIds: new Set(),
      startCount: 0,
      endCount: 0,
      departments: new Set(),
    });
  }

  let totalCasesWithRework = 0;

  for (const [caseId, caseEvents] of caseMap.entries()) {
    // Sort chronologically with deterministic tie-breaking (by rowId)
    caseEvents.sort((a, b) => {
      if (a.timestampMs !== b.timestampMs) {
        return a.timestampMs - b.timestampMs;
      }
      return a.rowId - b.rowId;
    });

    const startTime = caseEvents[0].timestamp;
    const endTime = caseEvents[caseEvents.length - 1].timestamp;
    const durationMs = endTime.getTime() - startTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    const activityCounts = new Map<string, number>();
    const sequence: string[] = [];
    const enrichedEvents: CaseEvent[] = [];
    const deptsInCase = new Set<string>();

    for (let i = 0; i < caseEvents.length; i++) {
      const current = caseEvents[i];
      sequence.push(current.activity);
      if (current.department) deptsInCase.add(current.department);

      // Node stats update
      const nStat = nodeStats.get(current.activity)!;
      nStat.frequency += 1;
      nStat.caseIds.add(caseId);
      if (current.department) nStat.departments.add(current.department);

      if (i === 0) {
        nStat.startCount += 1;
      }
      if (i === caseEvents.length - 1) {
        nStat.endCount += 1;
      }

      // Elapsed time since previous event
      let elapsedMs = 0;
      if (i > 0) {
        const prev = caseEvents[i - 1];
        elapsedMs = current.timestampMs - prev.timestampMs;

        // DFG edge aggregation
        const edgeKey = `${prev.activity}:::${current.activity}`;
        if (!transitionAccumulator.has(edgeKey)) {
          transitionAccumulator.set(edgeKey, {
            source: prev.activity,
            target: current.activity,
            intervalsMs: [],
            caseIds: new Set(),
          });
        }
        const edgeData = transitionAccumulator.get(edgeKey)!;
        edgeData.intervalsMs.push(elapsedMs);
        edgeData.caseIds.add(caseId);
      }

      enrichedEvents.push({
        activity: current.activity,
        timestamp: current.timestamp,
        timestampMs: current.timestampMs,
        department: current.department,
        elapsedSincePrevMs: elapsedMs,
      });

      activityCounts.set(current.activity, (activityCounts.get(current.activity) || 0) + 1);
    }

    // Check for rework (repeated activity)
    const repeatedActivities: string[] = [];
    for (const [act, count] of activityCounts.entries()) {
      if (count > 1) {
        repeatedActivities.push(act);
      }
    }
    const hasRework = repeatedActivities.length > 0;
    if (hasRework) {
      totalCasesWithRework += 1;
    }

    const variantKey = sequence.join(' → ');

    const summary: CaseSummary = {
      caseId,
      startTime,
      endTime,
      durationMs,
      durationHours,
      eventCount: caseEvents.length,
      events: enrichedEvents,
      variantKey,
      hasRework,
      repeatedActivities,
      departments: Array.from(deptsInCase),
    };

    caseSummaries.push(summary);

    if (!variantMap.has(variantKey)) {
      variantMap.set(variantKey, { sequence, caseSummaries: [] });
    }
    variantMap.get(variantKey)!.caseSummaries.push(summary);
  }

  // 3. Global KPI Calculations
  const totalCases = caseSummaries.length;
  const totalEvents = events.length;

  const caseDurationsHours = caseSummaries.map((c) => c.durationHours);
  const sumDurationHours = caseDurationsHours.reduce((acc, h) => acc + h, 0);
  const meanDurationHours = totalCases > 0 ? sumDurationHours / totalCases : 0;
  const medianDurationHours = calculateMedian(caseDurationsHours);

  const minDurationHours = caseDurationsHours.length > 0 ? Math.min(...caseDurationsHours) : 0;
  const maxDurationHours = caseDurationsHours.length > 0 ? Math.max(...caseDurationsHours) : 0;
  const reworkPercentage = totalCases > 0 ? (totalCasesWithRework / totalCases) * 100 : 0;

  // 4. Variant Calculations
  const variants: ProcessVariant[] = [];
  for (const [key, vData] of variantMap.entries()) {
    const vCases = vData.caseSummaries;
    const vDurations = vCases.map((c) => c.durationHours);
    const vSumDuration = vDurations.reduce((a, b) => a + b, 0);
    const vMean = vCases.length > 0 ? vSumDuration / vCases.length : 0;
    const vMedian = calculateMedian(vDurations);
    const vHasRework = vCases.some((c) => c.hasRework);

    variants.push({
      variantKey: key,
      sequence: vData.sequence,
      caseCount: vCases.length,
      casePercentage: (vCases.length / totalCases) * 100,
      caseIds: vCases.map((c) => c.caseId),
      meanDurationHours: vMean,
      medianDurationHours: vMedian,
      hasRework: vHasRework,
    });
  }

  // Sort variants by frequency descending, then by variantKey
  variants.sort((a, b) => {
    if (b.caseCount !== a.caseCount) {
      return b.caseCount - a.caseCount;
    }
    return a.variantKey.localeCompare(b.variantKey);
  });

  const topVariantCoveragePercent = variants.length > 0 ? variants[0].casePercentage : 0;

  // 5. Directly Follows Graph (DFG)
  const dfgNodes: DfgNode[] = [];
  for (const [id, stats] of nodeStats.entries()) {
    dfgNodes.push({
      id,
      label: id,
      frequency: stats.frequency,
      caseCount: stats.caseIds.size,
      isStart: stats.startCount > 0,
      startCount: stats.startCount,
      isEnd: stats.endCount > 0,
      endCount: stats.endCount,
      departments: Array.from(stats.departments),
    });
  }

  const dfgEdges: DfgEdge[] = [];
  let maxEdgeCount = 0;
  let maxMedianIntervalHours = 0;
  let totalTransitions = 0;

  for (const edgeData of transitionAccumulator.values()) {
    const intervalsHours = edgeData.intervalsMs.map((ms) => ms / (1000 * 60 * 60));
    const transitionCount = edgeData.intervalsMs.length;
    const caseCount = edgeData.caseIds.size;
    const sumHours = intervalsHours.reduce((a, b) => a + b, 0);
    const meanHours = transitionCount > 0 ? sumHours / transitionCount : 0;
    const medianHours = calculateMedian(intervalsHours);
    const minHours = Math.min(...intervalsHours);
    const maxHours = Math.max(...intervalsHours);

    if (transitionCount > maxEdgeCount) maxEdgeCount = transitionCount;
    if (medianHours > maxMedianIntervalHours) maxMedianIntervalHours = medianHours;
    totalTransitions += transitionCount;

    dfgEdges.push({
      source: edgeData.source,
      target: edgeData.target,
      transitionCount,
      caseCount,
      medianIntervalHours: medianHours,
      meanIntervalHours: meanHours,
      minIntervalHours: minHours,
      maxIntervalHours: maxHours,
      intervalsMs: edgeData.intervalsMs,
    });
  }

  // 6. Top Bottlenecks Ranking
  const bottlenecks: BottleneckTransition[] = dfgEdges.map((e) => {
    const sourceNode = dfgNodes.find((n) => n.id === e.source);
    const targetNode = dfgNodes.find((n) => n.id === e.target);
    const crossDepartment =
      Boolean(sourceNode?.departments.length && targetNode?.departments.length) &&
      !sourceNode!.departments.some((d) => targetNode!.departments.includes(d));

    const totalElapsedHours = e.intervalsMs.reduce((a, b) => a + b, 0) / (1000 * 60 * 60);
    const impactScore = e.transitionCount * e.medianIntervalHours;

    return {
      rank: 0, // Assigned after sort
      source: e.source,
      target: e.target,
      transitionCount: e.transitionCount,
      caseCount: e.caseCount,
      medianIntervalHours: e.medianIntervalHours,
      meanIntervalHours: e.meanIntervalHours,
      totalElapsedHours,
      impactScore,
      crossDepartment,
    };
  });

  // Rank bottlenecks by median interval hours descending, then by impact score
  bottlenecks.sort((a, b) => {
    if (b.medianIntervalHours !== a.medianIntervalHours) {
      return b.medianIntervalHours - a.medianIntervalHours;
    }
    return b.impactScore - a.impactScore;
  });

  bottlenecks.forEach((b, idx) => {
    b.rank = idx + 1;
  });

  // Sort case summaries by duration descending by default
  caseSummaries.sort((a, b) => b.durationHours - a.durationHours);

  return {
    totalCases,
    totalEvents,
    meanDurationHours,
    medianDurationHours,
    minDurationHours,
    maxDurationHours,
    variantsCount: variants.length,
    topVariantCoveragePercent,
    casesWithReworkCount: totalCasesWithRework,
    reworkPercentage,
    variants,
    dfg: {
      nodes: dfgNodes,
      edges: dfgEdges,
      totalTransitions,
      maxEdgeCount,
      maxMedianIntervalHours,
    },
    bottlenecks,
    cases: caseSummaries,
    uniqueActivities: Array.from(allActivitiesSet),
    uniqueDepartments: Array.from(allDepartmentsSet),
  };
}
