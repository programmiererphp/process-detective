/**
 * Process Detective - Process Variants View Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { ProcessVariant, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { ArrowRight, Eye, Repeat, Workflow } from 'lucide-react';
import { formatDurationHours } from '../engine/processMining';

interface VariantViewProps {
  variants: ProcessVariant[];
  currentLang: SupportedLanguage;
  selectedVariantKey?: string;
  onSelectVariant: (variantKey: string | undefined) => void;
}

export const VariantView: React.FC<VariantViewProps> = ({
  variants,
  currentLang,
  selectedVariantKey,
  onSelectVariant,
}) => {
  const t = getTranslation(currentLang);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Workflow className="w-5 h-5 text-teal-600" />
            <span>{t.variantsTitle}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">{t.variantsSubtitle}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4">{t.sequenceCol}</th>
              <th className="py-3 px-4 text-center">{t.casesCol}</th>
              <th className="py-3 px-4 text-center">{t.shareCol}</th>
              <th className="py-3 px-4 text-right">{t.medianIntervalCol}</th>
              <th className="py-3 px-4 text-center">{t.reworkCol}</th>
              <th className="py-3 px-4 text-center w-28">Aktion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {variants.map((v, idx) => {
              const isSelected = selectedVariantKey === v.variantKey;

              return (
                <tr
                  key={v.variantKey}
                  className={`transition-colors ${
                    isSelected ? 'bg-teal-50/60 font-semibold' : 'hover:bg-slate-50/60'
                  }`}
                >
                  <td className="py-3 px-4 text-center font-mono font-bold text-slate-500">
                    #{idx + 1}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-1.5 max-w-xl">
                      {v.sequence.map((step, stepIdx) => (
                        <React.Fragment key={stepIdx}>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium text-[11px] border border-slate-200">
                            {step}
                          </span>
                          {stepIdx < v.sequence.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                    {v.caseCount}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono text-[11px]">
                      {v.casePercentage.toFixed(1)}%
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">
                    {formatDurationHours(v.medianDurationHours)}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {v.hasRework ? (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold text-[11px] border border-amber-200">
                        <Repeat className="w-3 h-3 text-amber-600" />
                        <span>{t.hasReworkBadge}</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[11px]">
                        {t.normalBadge}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => onSelectVariant(isSelected ? undefined : v.variantKey)}
                      className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? 'bg-teal-700 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title={t.isolateInGraph}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{isSelected ? 'Aktiv' : 'Filtern'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
