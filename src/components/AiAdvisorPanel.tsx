/**
 * Process Detective - Optional Gemini Process Advisor Component
 * Safeguards: Explicit opt-in, fail-closed zero-cost public policy, session rate limit,
 * privacy-first non-PII aggregate transmission, Zod validation, and copyable debug protocol.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useState, useEffect } from 'react';
import {
  ApiProcessMiningResponse,
  GeminiBudgetStatus,
  GeminiStructuredReport,
  ProcessMetrics,
  SupportedLanguage,
} from '../types';
import { getTranslation } from '../i18n/translations';
import {
  AlertCircle,
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck,
  FileCode,
  HelpCircle,
  Lightbulb,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface AiAdvisorPanelProps {
  metrics: ProcessMetrics;
  currentLang: SupportedLanguage;
  aiReport: GeminiStructuredReport | null;
  onAiReportReceived: (report: GeminiStructuredReport, budgetStatus: GeminiBudgetStatus) => void;
}

export const AiAdvisorPanel: React.FC<AiAdvisorPanelProps> = ({
  metrics,
  currentLang,
  aiReport,
  onAiReportReceived,
}) => {
  const t = getTranslation(currentLang);

  const [optIn, setOptIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<GeminiBudgetStatus | null>(null);
  const [debugLog, setDebugLog] = useState<any | null>(null);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!isLoading) { setElapsed(0); return; }
    const timer = setInterval(() => setElapsed(n => n + 1), 1000);
    return () => clearInterval(timer);
  }, [isLoading]);
  // Generate aggregate-only textual summary payload (strictly NO raw rows, NO customer names)
  const buildAggregateSummary = () => {
    const topBottlenecks = metrics.bottlenecks
      .slice(0, 5)
      .map(
        (b) =>
          `- ${b.source} -> ${b.target}: Median ${b.medianIntervalHours.toFixed(1)}h, Mean ${b.meanIntervalHours.toFixed(1)}h (${b.transitionCount}x in ${b.caseCount} Fällen)`
      )
      .join('\n');

    const topVariants = metrics.variants
      .slice(0, 4)
      .map(
        (v, i) =>
          `- Variante #${i + 1}: [${v.sequence.join(' -> ')}] - ${v.caseCount} Fälle (${v.casePercentage.toFixed(1)}%), Median ${v.medianDurationHours.toFixed(1)}h`
      )
      .join('\n');

    return `PROZESS-KENNZAHLEN (Aggregierte Statistiken):
- Gesamtfälle: ${metrics.totalCases}
- Gesamtereignisse: ${metrics.totalEvents}
- Mittlere Durchlaufzeit (Mean): ${metrics.meanDurationHours.toFixed(2)} Stunden
- Mediane Durchlaufzeit: ${metrics.medianDurationHours.toFixed(2)} Stunden
- Minimale / Maximale Durchlaufzeit: ${metrics.minDurationHours.toFixed(2)}h / ${metrics.maxDurationHours.toFixed(2)}h
- Prozessvarianten gesamt: ${metrics.variantsCount} (Top-Variante deckt ${metrics.topVariantCoveragePercent.toFixed(1)}% ab)
- Fälle mit Nacharbeit / Wiederholten Aktivitäten: ${metrics.casesWithReworkCount} (${metrics.reworkPercentage.toFixed(1)}%)

TOP 5 VERSTRICHENE ZEITINTERVALLE (Engpässe):
${topBottlenecks || 'Keine'}

HÄUFIGSTE PROZESSPFADE:
${topVariants || 'Keine'}`;
  };

  const handleRequestAi = async () => {
    if (!optIn) {
      setErrorMsg('Bitte aktivieren Sie das Kontrollkästchen für das Opt-In.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const summaryPayload = buildAggregateSummary();

      const response = await fetch('/api/gemini/process-mining', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          
          optIn: true,
          aggregateSummaryText: summaryPayload,
          language: currentLang,
        }),
      });

      const json: ApiProcessMiningResponse = await response.json();

      setBudgetStatus(json.budgetStatus);
      if (json.debugLog) {
        setDebugLog(json.debugLog);
      }

      if (json.success && json.data) {
        onAiReportReceived(json.data, json.budgetStatus);
      } else {
        setErrorMsg(json.error || 'Server lehnte die Anfrage ab.');
      }
    } catch (err: any) {
      setErrorMsg(`Verbindungsfehler: ${err?.message || 'Unbekannter Fehler'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyDebug = () => {
    if (!debugLog) return;
    const text = JSON.stringify(
      {
        ...debugLog,
        budgetStatus,
      },
      null,
      2
    );
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="text-base font-bold text-slate-900">{t.aiAdvisorTitle}</h3>
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold border border-indigo-200">
              <Bot className="w-3 h-3 text-indigo-600" />
              <span>Gemini Flash</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{t.aiAdvisorSubtitle}</p>
        </div>

        {/* Debug button */}
        {debugLog && (
          <button
            onClick={() => setShowDebugModal(true)}
            className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <FileCode className="w-3.5 h-3.5 text-slate-500" />
            <span>{t.aiDebugLogBtn}</span>
          </button>
        )}
      </div>

      {/* Privacy Guarantee & Budget Guard Box */}
      <div className="p-6 bg-slate-50/70 border-b border-slate-200 space-y-3">
        {/* GDPR Privacy Notice */}
        <div className="flex items-start space-x-2.5 text-xs text-slate-700 bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900 font-semibold">Übertragung:</strong>{' '}
            {t.aiPrivacyNotice}
          </div>
        </div>

        {/* Budget Policy Notice */}
        <div className="flex items-start space-x-2.5 text-xs text-slate-700 bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
          <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-slate-900 font-semibold">{t.aiBudgetTitle}:</strong>
            <p className="text-slate-600">{t.aiZeroCostModeNotice}</p>
            <p className="text-slate-500 text-[11px] font-mono">{t.aiBudgetCapNotice}</p>
            {budgetStatus && <p>USD {budgetStatus.currentSessionSpendUsd.toFixed(5)} / {budgetStatus.sessionCostLimitUsd.toFixed(2)} · {budgetStatus.callsRemainingInSession} Aufrufe verbleibend · Feature: USD {(budgetStatus.currentFeatureReserveUsd ?? 0).toFixed(5)} / 0.05</p>}
            {debugLog?.actualCostUsd !== undefined && <p>Letzter Aufruf (Tokenpreis): USD {debugLog.actualCostUsd.toFixed(6)}</p>}
          </div>
        </div>

        {/* Opt-In and Trigger Row */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-semibold text-slate-800 select-none">
            <input
              type="checkbox"
              checked={optIn}
              onChange={(e) => setOptIn(e.target.checked)}
              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
            />
            <span>{t.aiOptInLabel}</span>
          </label>

          <div className="flex items-center space-x-3">
            {/* Progress / Loading beside triggering control */}
            {isLoading && (
              <div className="flex items-center space-x-2 text-xs text-teal-700 font-medium animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                <span>{t.aiLoading} {elapsed}s</span><progress max={30} value={Math.min(elapsed,29)} aria-label={t.aiLoading} />
              </div>
            )}

            <button
              onClick={handleRequestAi}
              disabled={isLoading || !optIn || budgetStatus?.callsRemainingInSession === 0}
              className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                optIn && !isLoading
                  ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.aiTriggerButton}</span>
            </button>
          </div>
        </div>

        {/* Error / Fail-Closed Alert with User-Only Retry */}
        {errorMsg && (
          <div className="p-4 rounded-lg bg-amber-50/90 border border-amber-300 text-amber-900 text-xs flex items-start space-x-3 mt-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1.5">
              <strong className="font-semibold">Hinweis zum Server-Status:</strong>
              <p className="text-amber-800 leading-relaxed">{errorMsg}</p>
              <div className="pt-1">
                <button
                  onClick={handleRequestAi}
                  className="px-3 py-1 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-semibold transition-colors"
                >
                  {t.retryButton}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Generated Report Content */}
      {aiReport && (
        <div className="p-6 space-y-6">
          {/* Executive Summary */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4.5">
            <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider mb-1.5">
              {t.aiSummaryTitle}
            </h4>
            <p className="text-sm text-indigo-900 leading-relaxed font-medium">
              {aiReport.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Key Findings */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center space-x-1.5">
                <FileCheck className="w-4 h-4 text-teal-600" />
                <span>{t.aiFindingsTitle}</span>
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {aiReport.findings.map((f, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-teal-600 font-bold">&bull;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center space-x-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{t.aiRecsTitle}</span>
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {aiReport.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-amber-500 font-bold">&bull;</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Limitations */}
          <div className="p-4 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600">
            <h5 className="font-bold text-slate-800 mb-1 flex items-center space-x-1">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>{t.aiLimitationsTitle}:</span>
            </h5>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600 text-[11px]">
              {aiReport.limitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Debug Modal (Strictly Minimal, Zero secrets or raw data) */}
      {showDebugModal && debugLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">{t.aiDebugLogTitle}</h3>
              <button
                onClick={() => setShowDebugModal(false)}
                className="text-slate-400 hover:text-slate-700 text-base font-bold"
              >
                &times;
              </button>
            </div>

            <div className="mt-3 bg-slate-900 text-teal-300 font-mono text-[11px] p-3.5 rounded-lg overflow-x-auto max-h-64 space-y-1">
              <div>// Process Detective - Request Telemetry</div>
              <div>Timestamp: {debugLog.timestamp}</div>
              <div>Target Model: {debugLog.model}</div>
              <div>Input Payload Size: {debugLog.inputChars} characters</div>
              <div>Latency: {debugLog.latencyMs} ms</div>
              <div>Estimated Tokens: {debugLog.tokensUsedEstimated || 'N/A'}</div>
              <div>Zero Cost Guard Enforced: {String(debugLog.zeroCostPolicyEnforced)}</div>
              {budgetStatus && (
                <>
                  <div className="pt-2 text-slate-400">// Budget Guard Status</div>
                  <div>Calls Left in Session: {budgetStatus.callsRemainingInSession}</div>
                  <div>Max Cost Per Call: ≤ USD {budgetStatus.maxCostPerCallUsd}</div>
                  <div>Reserved Cap Session: USD {budgetStatus.sessionCostLimitUsd}</div>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Keine API-Schlüssel oder Rohdaten enthalten.
              </span>
              <button
                onClick={handleCopyDebug}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyDebugLog}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
