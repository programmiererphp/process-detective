/**
 * Process Detective - KPI Metrics Summary Cards
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { ProcessMetrics, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  Clock,
  Layers,
  Repeat,
  TrendingUp,
  Workflow,
  Zap,
} from 'lucide-react';
import { formatDurationHours } from '../engine/processMining';

interface KpiCardsProps {
  metrics: ProcessMetrics;
  currentLang: SupportedLanguage;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ metrics, currentLang }) => {
  const t = getTranslation(currentLang);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      {/* 1. Total Cases */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiCases}
          </span>
          <Layers className="w-4 h-4 text-slate-400" />
        </div>
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {metrics.totalCases.toLocaleString()}
        </div>
        <div className="text-[11px] text-slate-500 mt-1 flex items-center space-x-1">
          <span>{metrics.totalEvents.toLocaleString()} {t.kpiEvents}</span>
        </div>
      </div>

      {/* 2. Mean Lead Time */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiMeanLeadTime}
          </span>
          <Clock className="w-4 h-4 text-teal-600" />
        </div>
        <div className="text-2xl font-extrabold text-teal-700 tracking-tight">
          {formatDurationHours(metrics.meanDurationHours)}
        </div>
        <div className="text-[11px] text-slate-500 mt-1">
          {metrics.meanDurationHours.toFixed(2)} {t.hoursShort}
        </div>
      </div>

      {/* 3. Median Lead Time */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiMedianLeadTime}
          </span>
          <TrendingUp className="w-4 h-4 text-indigo-600" />
        </div>
        <div className="text-2xl font-extrabold text-indigo-700 tracking-tight">
          {formatDurationHours(metrics.medianDurationHours)}
        </div>
        <div className="text-[11px] text-slate-500 mt-1">
          {metrics.medianDurationHours.toFixed(2)} {t.hoursShort}
        </div>
      </div>

      {/* 4. Process Variants */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiVariants}
          </span>
          <Workflow className="w-4 h-4 text-slate-500" />
        </div>
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {metrics.variantsCount}
        </div>
        <div className="text-[11px] text-slate-500 mt-1">
          Top-Pfad: <span className="font-semibold text-slate-700">{metrics.topVariantCoveragePercent.toFixed(0)}%</span>
        </div>
      </div>

      {/* 5. Rework Rate */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiReworkRate}
          </span>
          <Repeat className={`w-4 h-4 ${metrics.casesWithReworkCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`} />
        </div>
        <div className={`text-2xl font-extrabold tracking-tight ${metrics.casesWithReworkCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
          {metrics.reworkPercentage.toFixed(1)}%
        </div>
        <div className="text-[11px] text-slate-500 mt-1">
          {metrics.casesWithReworkCount} von {metrics.totalCases} Fällen
        </div>
      </div>

      {/* 6. Min / Max Lead Time */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t.kpiMinMaxLeadTime}
          </span>
          <Zap className="w-4 h-4 text-slate-400" />
        </div>
        <div className="text-sm font-bold text-slate-800 leading-tight">
          {formatDurationHours(metrics.minDurationHours)} <span className="text-slate-400">&ndash;</span>
        </div>
        <div className="text-sm font-bold text-slate-900 leading-tight">
          {formatDurationHours(metrics.maxDurationHours)}
        </div>
        <div className="text-[11px] text-slate-400 mt-1 font-mono">
          Spannweite
        </div>
      </div>
    </div>
  );
};
