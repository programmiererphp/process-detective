/**
 * Process Detective - Main Application Component
 * B2B Process Mining & Lead-Time Analytics Portfolio Demonstration
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useEffect, useState } from 'react';
import {
  ColumnMapping,
  GeminiBudgetStatus,
  GeminiStructuredReport,
  ParseError,
  ProcessMetrics,
  RawCsvRow,
  RuleObservation,
  SupportedLanguage,
} from './types';
import { getTranslation } from './i18n/translations';
import { QA_BENCHMARK_CSV, REALISTIC_ORDER_LOG_CSV } from './data/sampleDatasets';
import {
  autoDetectColumnMapping,
  extractAndValidateEvents,
  parseRawCsv,
} from './engine/csvParser';
import { computeProcessMetrics } from './engine/processMining';
import { runRuleDiagnostics } from './engine/ruleDiagnostics';
import { Header } from './components/Header';
import { CsvUploader } from './components/CsvUploader';
import { KpiCards } from './components/KpiCards';
import { SvgProcessGraph } from './components/SvgProcessGraph';
import { BottleneckView } from './components/BottleneckView';
import { VariantView } from './components/VariantView';
import { CaseDetailsTable } from './components/CaseDetailsTable';
import { LocalDiagnosticsPanel } from './components/LocalDiagnosticsPanel';
import { AiAdvisorPanel } from './components/AiAdvisorPanel';
import { ExportToolbar } from './components/ExportToolbar';
import { Footer } from './components/Footer';
import { triggerFileDownload } from './engine/exportGenerator';
import {
  Activity,
  AlertTriangle,
  Bot,
  Clock,
  Cpu,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Workflow,
} from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<SupportedLanguage>('de');
  const t = getTranslation(lang);

  // Ingestion state
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawCsvRow[]>([]);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [mapping, setMapping] = useState<ColumnMapping>({
    caseIdCol: '',
    activityCol: '',
    timestampCol: '',
  });
  const [invalidRows, setInvalidRows] = useState<ParseError[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Computed metrics state
  const [metrics, setMetrics] = useState<ProcessMetrics | null>(null);
  const [observations, setObservations] = useState<RuleObservation[]>([]);
  const [activeTab, setActiveTab] = useState<
    'graph' | 'bottlenecks' | 'variants' | 'cases' | 'diagnostics' | 'ai'
  >('graph');
  const [selectedVariantKey, setSelectedVariantKey] = useState<string | undefined>(undefined);

  // AI Advisor state
  const [aiReport, setAiReport] = useState<GeminiStructuredReport | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<GeminiBudgetStatus | null>(null);

  // Helper to load CSV string
  const loadCsvContent = (csvText: string, datasetName: string) => {
    try {
      setErrorMessage(undefined);
      const parsed = parseRawCsv(csvText);

      if (parsed.headers.length < 3) {
        setErrorMessage(t.errMissingColumns);
        return;
      }

      setRawHeaders(parsed.headers);
      setRawRows(parsed.rows);
      setDelimiter(parsed.delimiter);

      const autoMap = autoDetectColumnMapping(parsed.headers);
      setMapping(autoMap);

      // Extract and analyze immediately
      const extraction = extractAndValidateEvents(parsed.rows, autoMap);
      setInvalidRows(extraction.invalidRows);

      if (extraction.validEvents.length === 0) {
        setErrorMessage(t.errNoValidCases);
        return;
      }

      const calculated = computeProcessMetrics(extraction.validEvents);
      const rules = runRuleDiagnostics(calculated);

      setMetrics(calculated);
      setObservations(rules);
      setAiReport(null);
      setSelectedVariantKey(undefined);
    } catch (err: any) {
      setErrorMessage(err.message || 'CSV Ingestion Error');
    }
  };

  // Initial load: Realistic Order Log on app start
  useEffect(() => {
    loadCsvContent(REALISTIC_ORDER_LOG_CSV, 'realistic');
  }, []);

  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        loadCsvContent(content, file.name);
      }
    };
    reader.onerror = () => {
      setErrorMessage('Fehler beim Lesen der Datei.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleRunAnalysis = () => {
    if (!mapping.caseIdCol || !mapping.activityCol || !mapping.timestampCol) {
      setErrorMessage(t.errMissingColumns);
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(undefined);

    setTimeout(() => {
      try {
        const extraction = extractAndValidateEvents(rawRows, mapping);
        setInvalidRows(extraction.invalidRows);

        if (extraction.validEvents.length === 0) {
          setErrorMessage(t.errNoValidCases);
          setIsAnalyzing(false);
          return;
        }

        const calculated = computeProcessMetrics(extraction.validEvents);
        const rules = runRuleDiagnostics(calculated);

        setMetrics(calculated);
        setObservations(rules);
        setSelectedVariantKey(undefined);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Fehler bei der Berechnung');
      } finally {
        setIsAnalyzing(false);
      }
    }, 50);
  };

  const handleDownloadSampleCsv = () => {
    triggerFileDownload(REALISTIC_ORDER_LOG_CSV, 'process_detective_order_log.csv', 'text/csv;charset=utf-8');
  };

  const handleSelectVariantForGraph = (key: string | undefined) => {
    setSelectedVariantKey(key);
    setActiveTab('graph');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 antialiased font-sans">
      {/* App Header */}
      <Header
        currentLang={lang}
        onLanguageChange={setLang}
        onLoadQaBenchmark={() => loadCsvContent(QA_BENCHMARK_CSV, 'qa')}
        onLoadRealisticLog={() => loadCsvContent(REALISTIC_ORDER_LOG_CSV, 'realistic')}
        onDownloadSampleCsv={handleDownloadSampleCsv}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* CSV Ingestion, Drag-and-Drop, and Column Mapping */}
        <CsvUploader
          currentLang={lang}
          headers={rawHeaders}
          rawRows={rawRows}
          delimiter={delimiter}
          mapping={mapping}
          invalidRows={invalidRows}
          onFileSelect={handleFileSelect}
          onMappingChange={setMapping}
          onAnalyze={handleRunAnalysis}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
        />

        {/* Analytics Section if metrics are available */}
        {metrics && (
          <div>
            {/* Global KPI Metric Cards */}
            <KpiCards metrics={metrics} currentLang={lang} />

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 mb-6 overflow-x-auto space-x-1 sm:space-x-2">
              <button
                onClick={() => setActiveTab('graph')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'graph'
                    ? 'border-teal-600 text-teal-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>{t.tabGraph}</span>
              </button>

              <button
                onClick={() => setActiveTab('bottlenecks')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'bottlenecks'
                    ? 'border-teal-600 text-teal-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{t.tabBottlenecks}</span>
              </button>

              <button
                onClick={() => setActiveTab('variants')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'variants'
                    ? 'border-teal-600 text-teal-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Workflow className="w-4 h-4" />
                <span>{t.tabVariants}</span>
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-mono">
                  {metrics.variantsCount}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('cases')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'cases'
                    ? 'border-teal-600 text-teal-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>{t.tabCases}</span>
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-mono">
                  {metrics.totalCases}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('diagnostics')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'diagnostics'
                    ? 'border-teal-600 text-teal-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>{t.tabDiagnostics}</span>
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-teal-100 text-teal-800 font-mono font-semibold">
                  Lokal
                </span>
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`py-3 px-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'ai'
                    ? 'border-indigo-600 text-indigo-700 bg-white/60 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-indigo-800 hover:border-slate-300'
                }`}
              >
                <Bot className="w-4 h-4 text-indigo-500" />
                <span>{t.tabAiAdvisor}</span>
                {aiReport && (
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                )}
              </button>
            </div>

            {/* Tab Views */}
            {activeTab === 'graph' && (
              <SvgProcessGraph
                dfg={metrics.dfg}
                variants={metrics.variants}
                currentLang={lang}
                selectedVariantKey={selectedVariantKey}
                onSelectVariant={setSelectedVariantKey}
              />
            )}

            {activeTab === 'bottlenecks' && (
              <BottleneckView bottlenecks={metrics.bottlenecks} currentLang={lang} />
            )}

            {activeTab === 'variants' && (
              <VariantView
                variants={metrics.variants}
                currentLang={lang}
                selectedVariantKey={selectedVariantKey}
                onSelectVariant={handleSelectVariantForGraph}
              />
            )}

            {activeTab === 'cases' && (
              <CaseDetailsTable cases={metrics.cases} currentLang={lang} />
            )}

            {activeTab === 'diagnostics' && (
              <LocalDiagnosticsPanel observations={observations} currentLang={lang} />
            )}

            {activeTab === 'ai' && (
              <AiAdvisorPanel
                metrics={metrics}
                currentLang={lang}
                aiReport={aiReport}
                onAiReportReceived={(rep, bud) => {
                  setAiReport(rep);
                  setBudgetStatus(bud);
                }}
              />
            )}

            {/* Export Toolbar (HTML report, JSON, CSV case metrics) */}
            <ExportToolbar
              metrics={metrics}
              observations={observations}
              aiReport={aiReport}
              currentLang={lang}
            />
          </div>
        )}
      </main>

      {/* App Footer */}
      <Footer currentLang={lang} />
    </div>
  );
}
