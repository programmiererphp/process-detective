/**
 * Process Detective - Case Registry & Timeline Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useMemo, useState } from 'react';
import { CaseSummary, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  ArrowUpDown,
  Building2,
  Calendar,
  Clock,
  FileText,
  Repeat,
  Search,
} from 'lucide-react';
import { formatDurationHours } from '../engine/processMining';

interface CaseDetailsTableProps {
  cases: CaseSummary[];
  currentLang: SupportedLanguage;
}

type SortField = 'caseId' | 'duration' | 'eventCount' | 'startTime';
type SortOrder = 'asc' | 'desc';

export const CaseDetailsTable: React.FC<CaseDetailsTableProps> = ({ cases, currentLang }) => {
  const t = getTranslation(currentLang);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('duration');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(cases[0]?.caseId || null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filteredAndSortedCases = useMemo(() => {
    return cases
      .filter((c) =>
        c.caseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.variantKey.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        let valA: any = a.durationHours;
        let valB: any = b.durationHours;

        if (sortField === 'caseId') {
          valA = a.caseId;
          valB = b.caseId;
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        } else if (sortField === 'startTime') {
          valA = a.startTime.getTime();
          valB = b.startTime.getTime();
        } else if (sortField === 'eventCount') {
          valA = a.eventCount;
          valB = b.eventCount;
        }

        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
  }, [cases, searchQuery, sortField, sortOrder]);

  const activeCase = useMemo(() => {
    return cases.find((c) => c.caseId === selectedCaseId) || cases[0];
  }, [cases, selectedCaseId]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <FileText className="w-5 h-5 text-teal-600" />
            <span>{t.casesTitle}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">{t.casesSubtitle}</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t.searchCasePlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 shadow-xs focus:ring-teal-500 focus:border-teal-500 w-52"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Cases Table (Left/Top) */}
        <div className="lg:col-span-7 overflow-x-auto max-h-[500px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold z-10">
              <tr>
                <th
                  onClick={() => handleSort('caseId')}
                  className="py-3 px-3.5 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center space-x-1">
                    <span>{t.caseIdCol}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('duration')}
                  className="py-3 px-3.5 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>{t.durationCol}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('eventCount')}
                  className="py-3 px-3.5 text-center cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>{t.eventCountCol}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3.5 text-center">{t.reworkCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredAndSortedCases.map((c) => {
                const isSelected = selectedCaseId === c.caseId;

                return (
                  <tr
                    key={c.caseId}
                    onClick={() => setSelectedCaseId(c.caseId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-teal-50/70 font-semibold' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <td className="py-2.5 px-3.5 font-mono text-slate-900">
                      <div className="flex items-center space-x-2">
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>}
                        <span>{c.caseId}</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-slate-900">
                      {formatDurationHours(c.durationHours)}
                    </td>

                    <td className="py-2.5 px-3.5 text-center font-mono text-slate-600">
                      {c.eventCount}
                    </td>

                    <td className="py-2.5 px-3.5 text-center">
                      {c.hasRework ? (
                        <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-semibold border border-amber-200">
                          <Repeat className="w-2.5 h-2.5" />
                          <span>{t.hasReworkBadge}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px]">&mdash;</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Case Chronological Timeline (Right/Bottom) */}
        <div className="lg:col-span-5 p-5 bg-slate-50/50 max-h-[500px] overflow-y-auto">
          {activeCase ? (
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 font-mono flex items-center space-x-2">
                    <span>Fall-ID: {activeCase.caseId}</span>
                    {activeCase.hasRework && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                        {t.hasReworkBadge}
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Gesamtdauer: <strong>{formatDurationHours(activeCase.durationHours)}</strong> ({activeCase.eventCount} Schritte)
                  </p>
                </div>
              </div>

              {/* Step Sequence Timeline */}
              <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200 before:z-0">
                {activeCase.events.map((ev, idx) => {
                  const isRepeated =
                    activeCase.repeatedActivities.includes(ev.activity);

                  return (
                    <div key={idx} className="relative z-10 flex items-start space-x-3 text-xs">
                      {/* Step Circle */}
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-[11px] border shadow-xs flex-shrink-0 ${
                          idx === 0
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : idx === activeCase.events.length - 1
                            ? 'bg-indigo-600 text-white border-indigo-700'
                            : isRepeated
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </div>

                      {/* Step Card */}
                      <div className="flex-1 bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{ev.activity}</span>
                          {ev.department && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 flex items-center space-x-1">
                              <Building2 className="w-2.5 h-2.5" />
                              <span>{ev.department}</span>
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex items-center space-x-1.5 text-[11px] text-slate-500 font-mono">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{ev.timestamp.toISOString().replace('T', ' ').slice(0, 19)} UTC</span>
                        </div>

                        {idx > 0 && (
                          <div className="mt-1 text-[11px] text-slate-600 font-medium flex items-center space-x-1 pt-1 border-t border-slate-100">
                            <Clock className="w-3 h-3 text-teal-600" />
                            <span>
                              {t.elapsedSincePrev}{' '}
                              <strong>{formatDurationHours(ev.elapsedSincePrevMs / (1000 * 3600))}</strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Kein Fall ausgewählt.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
