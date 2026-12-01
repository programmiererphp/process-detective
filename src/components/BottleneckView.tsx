/**
 * Process Detective - Bottlenecks & Inter-Event Intervals View
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { BottleneckTransition, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { AlertTriangle, ArrowRight, Building2, Clock, Info } from 'lucide-react';
import { formatDurationHours } from '../engine/processMining';

interface BottleneckViewProps {
  bottlenecks: BottleneckTransition[];
  currentLang: SupportedLanguage;
}

export const BottleneckView: React.FC<BottleneckViewProps> = ({
  bottlenecks,
  currentLang,
}) => {
  const t = getTranslation(currentLang);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-teal-600" />
            <span>{t.bottlenecksTitle}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">{t.bottlenecksSubtitle}</p>
        </div>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="bg-amber-50/80 border-b border-amber-200/60 px-6 py-3 text-xs text-amber-900 flex items-start space-x-2">
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <strong>{t.elapsedIntervalDisclaimerTitle}</strong>{' '}
          <span className="text-amber-800">{t.elapsedIntervalDisclaimer}</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 w-12 text-center">{t.rankCol}</th>
              <th className="py-3 px-4">{t.transitionCol}</th>
              <th className="py-3 px-4 text-right">{t.medianIntervalCol}</th>
              <th className="py-3 px-4 text-right">{t.meanIntervalCol}</th>
              <th className="py-3 px-4 text-center">{t.countCol}</th>
              <th className="py-3 px-4 text-center">{t.casesCol}</th>
              <th className="py-3 px-4 text-center">{t.crossDeptCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {bottlenecks.map((b) => (
              <tr key={`${b.source}:::${b.target}`} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-4 text-center">
                  <span
                    className={`inline-block w-6 h-6 leading-6 text-center rounded-full font-bold text-[11px] ${
                      b.rank === 1
                        ? 'bg-red-100 text-red-800'
                        : b.rank <= 3
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    #{b.rank}
                  </span>
                </td>

                <td className="py-3 px-4 font-semibold text-slate-900">
                  <div className="flex items-center space-x-2">
                    <span>{b.source}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-teal-700">{b.target}</span>
                  </div>
                </td>

                <td className="py-3 px-4 text-right font-bold text-slate-900">
                  {formatDurationHours(b.medianIntervalHours)}
                </td>

                <td className="py-3 px-4 text-right text-slate-600 font-mono">
                  {formatDurationHours(b.meanIntervalHours)}
                </td>

                <td className="py-3 px-4 text-center font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {b.transitionCount}x
                  </span>
                </td>

                <td className="py-3 px-4 text-center font-mono text-slate-600">
                  {b.caseCount}
                </td>

                <td className="py-3 px-4 text-center">
                  {b.crossDepartment ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-medium text-[11px]">
                      <Building2 className="w-3 h-3" />
                      <span>{t.yes}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">{t.no}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
