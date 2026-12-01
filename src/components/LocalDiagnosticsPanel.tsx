/**
 * Process Detective - Local Rule-Based Diagnostics Component
 * 100% Deterministic & Local. Visibly identified as local analysis without AI.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { RuleObservation, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Lightbulb,
} from 'lucide-react';

interface LocalDiagnosticsPanelProps {
  observations: RuleObservation[];
  currentLang: SupportedLanguage;
}

export const LocalDiagnosticsPanel: React.FC<LocalDiagnosticsPanelProps> = ({
  observations,
  currentLang,
}) => {
  const t = getTranslation(currentLang);

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'alert':
        return {
          cardBorder: 'border-l-4 border-l-red-500 border-slate-200',
          badge: 'bg-red-50 text-red-700 border-red-200',
          icon: <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />,
        };
      case 'warning':
        return {
          cardBorder: 'border-l-4 border-l-amber-500 border-slate-200',
          badge: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
        };
      case 'success':
        return {
          cardBorder: 'border-l-4 border-l-emerald-500 border-slate-200',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
        };
      default:
        return {
          cardBorder: 'border-l-4 border-l-teal-500 border-slate-200',
          badge: 'bg-teal-50 text-teal-700 border-teal-200',
          icon: <Info className="w-5 h-5 text-teal-600 flex-shrink-0" />,
        };
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Header with prominent Local Deterministic Badge */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="text-base font-bold text-slate-900">{t.localDiagnosticsTitle}</h3>
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-teal-300 font-mono text-[10px] font-semibold tracking-wide uppercase border border-slate-700">
              <Cpu className="w-3 h-3 text-teal-400" />
              <span>100% Lokal &bull; Deterministisch</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{t.localDiagnosticsSubtitle}</p>
        </div>
      </div>

      {/* Observations Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {observations.map((obs) => {
          const style = getSeverityStyle(obs.severity);

          // Localize title and description
          const title = (t as any)[obs.titleKey] || obs.titleKey;
          let description = (t as any)[obs.descriptionKey] || obs.descriptionKey;
          if (obs.params) {
            for (const [k, v] of Object.entries(obs.params)) {
              description = description.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
            }
          }
          const recommendation = obs.recommendationKey
            ? (t as any)[obs.recommendationKey] || ''
            : '';

          return (
            <div
              key={obs.id}
              className={`rounded-xl border p-4.5 bg-white shadow-2xs flex flex-col justify-between ${style.cardBorder}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center space-x-2">
                    {style.icon}
                    <h4 className="text-xs font-bold text-slate-900">{title}</h4>
                  </div>
                  {obs.metricValue && (
                    <span
                      className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${style.badge}`}
                    >
                      {obs.metricValue}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mt-2">{description}</p>
              </div>

              {recommendation && (
                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-start space-x-2 text-[11px] text-slate-700 bg-slate-50/80 -mx-1 px-2.5 py-2 rounded-lg">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900">Empfehlung:</span>{' '}
                    <span>{recommendation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
