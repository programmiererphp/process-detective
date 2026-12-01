/**
 * Process Detective - Core Type Definitions
 * Author: Oleg Khutoryansky (Göttingen)
 */

export type SupportedLanguage = 'de' | 'en' | 'ru';

export interface RawCsvRow {
  [columnName: string]: string;
}

export interface ColumnMapping {
  caseIdCol: string;
  activityCol: string;
  timestampCol: string;
  departmentCol?: string;
}

export interface ParseError {
  rowNumber: number;
  rawLine?: string;
  reason: string;
}

export interface ParsedEvent {
  rowId: number;
  caseId: string;
  activity: string;
  timestamp: Date;
  timestampMs: number;
  department?: string;
}

export interface CaseEvent {
  activity: string;
  timestamp: Date;
  timestampMs: number;
  department?: string;
  elapsedSincePrevMs: number; // 0 for first event
}

export interface CaseSummary {
  caseId: string;
  startTime: Date;
  endTime: Date;
  durationMs: number;
  durationHours: number;
  eventCount: number;
  events: CaseEvent[];
  variantKey: string;
  hasRework: boolean;
  repeatedActivities: string[];
  departments: string[];
}

export interface ProcessVariant {
  variantKey: string;
  sequence: string[];
  caseCount: number;
  casePercentage: number;
  caseIds: string[];
  meanDurationHours: number;
  medianDurationHours: number;
  hasRework: boolean;
}

export interface DfgEdge {
  source: string;
  target: string;
  transitionCount: number; // number of times A -> B occurred
  caseCount: number;       // number of cases having A -> B
  medianIntervalHours: number;
  meanIntervalHours: number;
  minIntervalHours: number;
  maxIntervalHours: number;
  intervalsMs: number[];
}

export interface DfgNode {
  id: string;
  label: string;
  frequency: number; // total times activity occurred
  caseCount: number; // distinct cases containing activity
  isStart: boolean;
  startCount: number;
  isEnd: boolean;
  endCount: number;
  departments: string[];
}

export interface DirectlyFollowsGraph {
  nodes: DfgNode[];
  edges: DfgEdge[];
  totalTransitions: number;
  maxEdgeCount: number;
  maxMedianIntervalHours: number;
}

export interface BottleneckTransition {
  rank: number;
  source: string;
  target: string;
  transitionCount: number;
  caseCount: number;
  medianIntervalHours: number;
  meanIntervalHours: number;
  totalElapsedHours: number;
  impactScore: number; // frequency * medianIntervalHours
  crossDepartment: boolean;
}

export interface ProcessMetrics {
  totalCases: number;
  totalEvents: number;
  meanDurationHours: number;
  medianDurationHours: number;
  minDurationHours: number;
  maxDurationHours: number;
  variantsCount: number;
  topVariantCoveragePercent: number;
  casesWithReworkCount: number;
  reworkPercentage: number;
  variants: ProcessVariant[];
  dfg: DirectlyFollowsGraph;
  bottlenecks: BottleneckTransition[];
  cases: CaseSummary[];
  uniqueActivities: string[];
  uniqueDepartments: string[];
}

export type ObservationSeverity = 'info' | 'warning' | 'alert' | 'success';

export interface RuleObservation {
  id: string;
  severity: ObservationSeverity;
  titleKey: string;
  descriptionKey: string;
  params?: Record<string, string | number>;
  metricValue?: string;
  recommendationKey?: string;
}

export interface GeminiStructuredReport {
  summary: string;
  findings: string[];
  recommendations: string[];
  limitations: string[];
}

export interface GeminiBudgetStatus {
  enabled: boolean;
  zeroCostDemo: boolean;
  maxCostPerCallUsd: number;
  sessionCostLimitUsd: number;
  callsRemainingInSession: number;
  currentSessionSpendUsd: number;
  featureCostLimitUsd?: number;
  currentFeatureReserveUsd?: number;
  message?: string;
}

export interface ApiProcessMiningResponse {
  success: boolean;
  data?: GeminiStructuredReport;
  budgetStatus: GeminiBudgetStatus;
  error?: string;
  debugLog?: {
    timestamp: string;
    model: string;
    inputChars: number;
    latencyMs: number;
    tokensUsedEstimated?: number;
    actualCostUsd?: number;
    zeroCostPolicyEnforced: boolean;
  };
}
