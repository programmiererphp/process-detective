/**
 * Process Detective - Export Toolbar Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useState } from 'react';
import { GeminiStructuredReport, ProcessMetrics, RuleObservation, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { Check, Download, FileCode, FileSpreadsheet, FileText } from 'lucide-react';
import {
  generateCasesCsv,
  generateHtmlReport,
  generateJsonExport,
  triggerFileDownload,
} from '../engine/exportGenerator';

interface ExportToolbarProps {
  metrics: ProcessMetrics;
  observations: RuleObservation[];
  aiReport: GeminiStructuredReport | null;
  currentLang: SupportedLanguage;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({
  metrics,
  observations,
  aiReport,
  currentLang,
}) => {
  const t = getTranslation(currentLang);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setDownloadSuccess(msg);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleDownloadHtml = () => {
    // Attempt to clone SVG markup from the page
    const svgElem = document.getElementById('process-graph-svg');
    const svgMarkup = svgElem ? svgElem.outerHTML : undefined;

    const html = generateHtmlReport(metrics, observations, aiReport, currentLang, svgMarkup);
    triggerFileDownload(html, `process_detective_report_${Date.now()}.html`, 'text/html;charset=utf-8');
    showToast(t.exportHtmlSuccess);
  };

  const handleDownloadJson = () => {
    const json = generateJsonExport(metrics, observations, aiReport);
    triggerFileDownload(json, `process_detective_metrics_${Date.now()}.json`, 'application/json;charset=utf-8');
    showToast(t.exportJsonSuccess);
  };

  const handleDownloadCsv = () => {
    const csv = generateCasesCsv(metrics);
    triggerFileDownload(csv, `process_detective_cases_${Date.now()}.csv`, 'text/csv;charset=utf-8');
    showToast(t.exportCsvSuccess);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <Download className="w-4 h-4 text-teal-600" />
          <span>{t.exportTitle}</span>
        </h4>
        <p className="text-xs text-slate-500 mt-0.5">
          Vollständige Analysen, Rohdaten-Metriken und Standalone-Berichte offline sichern.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* HTML Report */}
        <button
          onClick={handleDownloadHtml}
          className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors"
          title="HTML Standalone"
        >
          <FileText className="w-3.5 h-3.5 text-teal-600" />
          <span>{t.exportHtml}</span>
        </button>

        {/* JSON Export */}
        <button
          onClick={handleDownloadJson}
          className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors"
          title="JSON Data"
        >
          <FileCode className="w-3.5 h-3.5 text-indigo-600" />
          <span>{t.exportJson}</span>
        </button>

        {/* CSV Export */}
        <button
          onClick={handleDownloadCsv}
          className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors"
          title="CSV Case Metrics"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t.exportCsv}</span>
        </button>
      </div>

      {downloadSuccess && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-xl flex items-center space-x-2 z-50 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{downloadSuccess}</span>
        </div>
      )}
    </div>
  );
};
