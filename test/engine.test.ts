/**
 * Process Detective - Comprehensive Test Suite
 * Validates:
 * 1. Exact QA Benchmark Dataset (Case A: 6h, Case B: 10h, Mean 8h, Median 8h, 2 cases, 7 events, 1 case repeated step)
 * 2. Robust CSV Parser (delimiters, BOM, quotes, strict dates, invalid rows)
 * 3. Formula Injection Neutralization
 * 4. DFG transitions, single-event cases, and deterministic tie-breaking
 * Author: Oleg Khutoryansky (Göttingen)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  autoDetectColumnMapping,
  detectDelimiter,
  extractAndValidateEvents,
  neutralizeCsvFormula,
  parseRawCsv,
  parseStrictIsoDate,
} from '../src/engine/csvParser';
import { computeProcessMetrics } from '../src/engine/processMining';
import { QA_BENCHMARK_CSV, REALISTIC_ORDER_LOG_CSV } from '../src/data/sampleDatasets';
import { runRuleDiagnostics } from '../src/engine/ruleDiagnostics';

describe('1. Exact QA Benchmark Dataset Specification', () => {
  it('should parse and compute exact expected metrics on the QA dataset', () => {
    // 1. Parse CSV
    const raw = parseRawCsv(QA_BENCHMARK_CSV);
    assert.equal(raw.delimiter, ',');
    assert.equal(raw.rows.length, 7);

    // 2. Mapping
    const mapping = autoDetectColumnMapping(raw.headers);
    assert.equal(mapping.caseIdCol, 'Case_ID');
    assert.equal(mapping.activityCol, 'Activity');
    assert.equal(mapping.timestampCol, 'Timestamp');

    // 3. Extract events
    const extraction = extractAndValidateEvents(raw.rows, mapping);
    assert.equal(extraction.invalidRows.length, 0);
    assert.equal(extraction.validEvents.length, 7);

    // 4. Compute metrics
    const metrics = computeProcessMetrics(extraction.validEvents);

    // Assert exact benchmark specifications
    assert.equal(metrics.totalCases, 2, 'Total cases must be exactly 2');
    assert.equal(metrics.totalEvents, 7, 'Total events must be exactly 7');

    // Case A: 08:00 to 14:00 -> 6.0h
    // Case B: 08:00 to 18:00 -> 10.0h
    const caseA = metrics.cases.find((c) => c.caseId === 'A');
    const caseB = metrics.cases.find((c) => c.caseId === 'B');
    assert.ok(caseA, 'Case A must exist');
    assert.ok(caseB, 'Case B must exist');

    assert.equal(caseA.durationHours, 6.0, 'Case A duration must be exactly 6 hours');
    assert.equal(caseB.durationHours, 10.0, 'Case B duration must be exactly 10 hours');

    // Expected Mean: (6 + 10) / 2 = 8.0h
    assert.equal(metrics.meanDurationHours, 8.0, 'Mean duration must be exactly 8 hours');

    // Expected Median: (6 + 10) / 2 = 8.0h
    assert.equal(metrics.medianDurationHours, 8.0, 'Median duration must be exactly 8 hours');

    // Cases containing repeated steps: exactly 1 (Case B has Approval repeated)
    assert.equal(metrics.casesWithReworkCount, 1, 'Exactly 1 case with repeated steps');
    assert.equal(caseA.hasRework, false, 'Case A has no rework');
    assert.equal(caseB.hasRework, true, 'Case B has rework');
    assert.deepEqual(caseB.repeatedActivities, ['Approval'], 'Case B repeated Approval');

    // Distinct variants: 2 variants
    assert.equal(metrics.variantsCount, 2, 'Must have exactly 2 variants');

    // DFG transitions check
    // Case A: Received -> Approval (2h), Approval -> Done (4h)
    // Case B: Received -> Approval (4h), Approval -> Approval (1h), Approval -> Done (5h)
    // Edge Received -> Approval: count = 2, intervals = [2h, 4h], median = 3h, mean = 3h
    const edgeRecApp = metrics.dfg.edges.find((e) => e.source === 'Received' && e.target === 'Approval');
    assert.ok(edgeRecApp, 'Received -> Approval transition must exist');
    assert.equal(edgeRecApp.transitionCount, 2);
    assert.equal(edgeRecApp.medianIntervalHours, 3.0);
    assert.equal(edgeRecApp.meanIntervalHours, 3.0);

    // Edge Approval -> Approval: count = 1, interval = 1h
    const edgeAppApp = metrics.dfg.edges.find((e) => e.source === 'Approval' && e.target === 'Approval');
    assert.ok(edgeAppApp, 'Approval -> Approval self-loop must exist');
    assert.equal(edgeAppApp.transitionCount, 1);
    assert.equal(edgeAppApp.medianIntervalHours, 1.0);

    // Edge Approval -> Done: count = 2, intervals = [4h, 5h], median = 4.5h, mean = 4.5h
    const edgeAppDone = metrics.dfg.edges.find((e) => e.source === 'Approval' && e.target === 'Done');
    assert.ok(edgeAppDone, 'Approval -> Done transition must exist');
    assert.equal(edgeAppDone.transitionCount, 2);
    assert.equal(edgeAppDone.medianIntervalHours, 4.5);
    assert.equal(edgeAppDone.meanIntervalHours, 4.5);
  });
});

describe('2. Robust CSV Parser & Ingestion', () => {
  it('should auto-detect semicolon delimiter and handle quotes', () => {
    const raw = parseRawCsv(REALISTIC_ORDER_LOG_CSV);
    assert.equal(raw.delimiter, ';');
    assert.ok(raw.rows.length >= 20);

    const mapping = autoDetectColumnMapping(raw.headers);
    assert.equal(mapping.caseIdCol, 'case_id');
    assert.equal(mapping.activityCol, 'activity');
    assert.equal(mapping.timestampCol, 'timestamp');
    assert.equal(mapping.departmentCol, 'department');

    const extraction = extractAndValidateEvents(raw.rows, mapping);
    assert.equal(extraction.invalidRows.length, 0);
    assert.ok(extraction.validEvents.length > 100);
  });

  it('should handle UTF-8 Byte Order Mark (BOM)', () => {
    const bomCsv = '\uFEFFcase_id,activity,timestamp\nC1,Start,2026-01-01T08:00:00Z\nC1,End,2026-01-01T09:00:00Z';
    const raw = parseRawCsv(bomCsv);
    assert.equal(raw.headers[0], 'case_id', 'BOM must be stripped from first header');
    assert.equal(raw.rows.length, 2);
  });

  it('should handle multiline quoted fields and escaped quotes', () => {
    const quotedCsv = `case_id,activity,timestamp
"CASE-01","Line 1\nLine 2","2026-01-01T08:00:00Z"
"CASE-01","Said ""Hello""","2026-01-01T09:00:00Z"`;

    const raw = parseRawCsv(quotedCsv);
    assert.equal(raw.rows.length, 2);
    assert.equal(raw.rows[0].activity, 'Line 1\nLine 2');
    assert.equal(raw.rows[1].activity, 'Said "Hello"');
  });

  it('should strictly reject ambiguous dates (never silently interpret)', () => {
    const ambiguous1 = parseStrictIsoDate('01/02/03');
    assert.equal(ambiguous1.date, null);
    assert.ok(ambiguous1.error?.includes('Ambiguous date'));

    const ambiguous2 = parseStrictIsoDate('12.05.2026');
    assert.equal(ambiguous2.date, null);
    assert.ok(ambiguous2.error?.includes('Ambiguous date'));

    const validIso = parseStrictIsoDate('2026-02-15T14:30:00Z');
    assert.ok(validIso.date instanceof Date);
    assert.equal(validIso.date.getUTCFullYear(), 2026);
    assert.equal(validIso.date.getUTCMonth(), 1); // 0-indexed February
  });

  it('should collect invalid rows with line numbers and reasons', () => {
    const dirtyCsv = `case_id,activity,timestamp
C1,,2026-01-01T08:00:00Z
,Approval,2026-01-01T09:00:00Z
C2,Done,01/02/03
C2,GoodStep,2026-01-01T12:00:00Z`;

    const raw = parseRawCsv(dirtyCsv);
    const mapping = autoDetectColumnMapping(raw.headers);
    const extraction = extractAndValidateEvents(raw.rows, mapping);

    assert.equal(extraction.validEvents.length, 1);
    assert.equal(extraction.invalidRows.length, 3);
    assert.equal(extraction.invalidRows[0].rowNumber, 2); // missing activity
    assert.equal(extraction.invalidRows[1].rowNumber, 3); // missing case id
    assert.equal(extraction.invalidRows[2].rowNumber, 4); // ambiguous date
  });
});

describe('3. CSV Formula Injection Defense', () => {
  it('should neutralize formula prefixes (=, +, -, @, tab, cr)', () => {
    assert.equal(neutralizeCsvFormula('=SUM(A1:A10)'), "'=SUM(A1:A10)");
    assert.equal(neutralizeCsvFormula('+cmd|"/C calc"!A0'), "'+cmd|\"/C calc\"!A0");
    assert.equal(neutralizeCsvFormula('-1+1'), "'-1+1");
    assert.equal(neutralizeCsvFormula('@dangerous'), "'@dangerous");
    assert.equal(neutralizeCsvFormula('\tleadingTab'), "'\tleadingTab");
    assert.equal(neutralizeCsvFormula('Safe Text'), 'Safe Text');
  });
});

describe('4. DFG Edge Cases & Deterministic Tie-Breaking', () => {
  it('should handle single-event cases without crashing', () => {
    const singleEventData = [
      {
        rowId: 0,
        caseId: 'SINGLE-1',
        activity: 'OnlyStep',
        timestamp: new Date('2026-01-01T10:00:00Z'),
        timestampMs: new Date('2026-01-01T10:00:00Z').getTime(),
      },
    ];

    const metrics = computeProcessMetrics(singleEventData);
    assert.equal(metrics.totalCases, 1);
    assert.equal(metrics.totalEvents, 1);
    assert.equal(metrics.meanDurationHours, 0);
    assert.equal(metrics.medianDurationHours, 0);
    assert.equal(metrics.dfg.edges.length, 0);
    assert.equal(metrics.dfg.nodes.length, 1);
    assert.equal(metrics.dfg.nodes[0].isStart, true);
    assert.equal(metrics.dfg.nodes[0].isEnd, true);
  });

  it('should deterministically break ties when timestamps are equal', () => {
    const equalTimeData = [
      {
        rowId: 0,
        caseId: 'TIE-1',
        activity: 'FirstStep',
        timestamp: new Date('2026-01-01T10:00:00Z'),
        timestampMs: new Date('2026-01-01T10:00:00Z').getTime(),
      },
      {
        rowId: 1,
        caseId: 'TIE-1',
        activity: 'SecondStep',
        timestamp: new Date('2026-01-01T10:00:00Z'),
        timestampMs: new Date('2026-01-01T10:00:00Z').getTime(),
      },
    ];

    const metrics = computeProcessMetrics(equalTimeData);
    assert.equal(metrics.variants[0].sequence[0], 'FirstStep');
    assert.equal(metrics.variants[0].sequence[1], 'SecondStep');
    assert.equal(metrics.dfg.edges[0].source, 'FirstStep');
    assert.equal(metrics.dfg.edges[0].target, 'SecondStep');
    assert.equal(metrics.dfg.edges[0].medianIntervalHours, 0);
  });

  it('should generate meaningful rule diagnostics', () => {
    const raw = parseRawCsv(REALISTIC_ORDER_LOG_CSV);
    const mapping = autoDetectColumnMapping(raw.headers);
    const extraction = extractAndValidateEvents(raw.rows, mapping);
    const metrics = computeProcessMetrics(extraction.validEvents);
    const diagnostics = runRuleDiagnostics(metrics);

    assert.ok(diagnostics.length >= 3);
    const hasBottleneck = diagnostics.some((d) => d.id === 'rule-bottleneck-primary');
    const hasRework = diagnostics.some((d) => d.id === 'rule-rework-detected');
    assert.ok(hasBottleneck, 'Must generate primary bottleneck observation');
    assert.ok(hasRework, 'Must generate rework observation for realistic dataset');
  });
});
