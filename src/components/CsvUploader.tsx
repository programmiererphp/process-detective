/**
 * Process Detective - CSV Uploader & Column Mapping Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React, { useRef, useState } from 'react';
import { ColumnMapping, ParseError, RawCsvRow, SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  UploadCloud,
} from 'lucide-react';
import { MAX_FILE_SIZE_BYTES } from '../engine/csvParser';

interface CsvUploaderProps {
  currentLang: SupportedLanguage;
  headers: string[];
  rawRows: RawCsvRow[];
  delimiter: string;
  mapping: ColumnMapping;
  invalidRows: ParseError[];
  onFileSelect: (file: File) => void;
  onMappingChange: (newMapping: ColumnMapping) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  errorMessage?: string;
}

export const CsvUploader: React.FC<CsvUploaderProps> = ({
  currentLang,
  headers,
  rawRows,
  delimiter,
  mapping,
  invalidRows,
  onFileSelect,
  onMappingChange,
  onAnalyze,
  isAnalyzing,
  errorMessage,
}) => {
  const t = getTranslation(currentLang);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showInvalidDetails, setShowInvalidDetails] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const isMappingValid = Boolean(
    mapping.caseIdCol &&
      mapping.activityCol &&
      mapping.timestampCol &&
      mapping.caseIdCol !== mapping.activityCol
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* Upload Dropzone */}
      <div className="p-6 border-b border-slate-100">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-teal-500 bg-teal-50/50 scale-[0.99]'
              : 'border-slate-300 hover:border-teal-500 hover:bg-slate-50/60'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInput}
            accept=".csv,text/csv,text/plain"
            className="hidden"
          />
          <div className="mx-auto w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800 mb-1">{t.uploadCsv}</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">{t.dropCsvHere}</p>
          <div className="mt-3 flex items-center justify-center space-x-2 text-[11px] text-slate-400">
            <span>UTF-8 / BOM</span>
            <span>&bull;</span>
            <span>Comma (,) & Semicolon (;)</span>
            <span>&bull;</span>
            <span>Strict ISO-8601</span>
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start space-x-2.5 text-xs">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Fehler / Error:</strong> {errorMessage}
            </div>
          </div>
        )}
      </div>

      {/* Column Mapping Section if headers exist */}
      {headers.length > 0 && (
        <div className="p-6 bg-slate-50/70 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <span>{t.mappingTitle}</span>
                <span className="text-[11px] font-normal px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {t.detectedDelimiter} „{delimiter}“
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{t.mappingSubtitle}</p>
            </div>

            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">{rawRows.length}</span> {t.totalRowsDetected}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Case ID */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.colCaseId} <span className="text-red-500">*</span>
              </label>
              <select
                value={mapping.caseIdCol}
                onChange={(e) => onMappingChange({ ...mapping, caseIdCol: e.target.value })}
                className="w-full text-xs rounded-lg border-slate-300 bg-white shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2 px-2.5 font-medium text-slate-800"
              >
                <option value="">{t.selectColPlaceholder}</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Activity */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.colActivity} <span className="text-red-500">*</span>
              </label>
              <select
                value={mapping.activityCol}
                onChange={(e) => onMappingChange({ ...mapping, activityCol: e.target.value })}
                className="w-full text-xs rounded-lg border-slate-300 bg-white shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2 px-2.5 font-medium text-slate-800"
              >
                <option value="">{t.selectColPlaceholder}</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Timestamp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.colTimestamp} <span className="text-red-500">*</span>
              </label>
              <select
                value={mapping.timestampCol}
                onChange={(e) => onMappingChange({ ...mapping, timestampCol: e.target.value })}
                className="w-full text-xs rounded-lg border-slate-300 bg-white shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2 px-2.5 font-medium text-slate-800"
              >
                <option value="">{t.selectColPlaceholder}</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Department (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.colDepartment}
              </label>
              <select
                value={mapping.departmentCol || ''}
                onChange={(e) =>
                  onMappingChange({
                    ...mapping,
                    departmentCol: e.target.value ? e.target.value : undefined,
                  })
                }
                className="w-full text-xs rounded-lg border-slate-300 bg-white shadow-sm focus:border-teal-500 focus:ring-teal-500 py-2 px-2.5 font-medium text-slate-800"
              >
                <option value="">{t.noneOptional}</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Invalid Rows Warning notice if any */}
          {invalidRows.length > 0 && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    <strong>{t.invalidRowsFound}</strong> {invalidRows.length} Zeilen werden
                    übersprungen (Fehlerhafte Case-ID oder ungültiges Datum).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInvalidDetails(!showInvalidDetails)}
                  className="text-amber-800 font-semibold underline hover:text-amber-950 ml-2"
                >
                  {showInvalidDetails ? 'Details schließen' : t.viewInvalidRows}
                </button>
              </div>

              {showInvalidDetails && (
                <div className="mt-3 pt-2 border-t border-amber-200 max-h-40 overflow-y-auto space-y-1 font-mono text-[11px]">
                  {invalidRows.slice(0, 50).map((err, i) => (
                    <div key={i} className="text-amber-800">
                      Zeile {err.rowNumber}: {err.reason} {err.rawLine ? `(${err.rawLine})` : ''}
                    </div>
                  ))}
                  {invalidRows.length > 50 && (
                    <div className="text-amber-700 font-sans italic">
                      ...weitere {invalidRows.length - 50} fehlerhafte Zeilen ausgeblendet.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Strict Date and ISO Rule Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-[11px] text-slate-500 flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
              <span>{t.dateStrictNotice}</span>
            </p>

            {/* Analyze Button */}
            <button
              onClick={onAnalyze}
              disabled={!isMappingValid || isAnalyzing}
              className={`inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                isMappingValid && !isAnalyzing
                  ? 'bg-teal-600 hover:bg-teal-500 text-white shadow-teal-700/20'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{isAnalyzing ? 'Wird berechnet...' : t.analyzeButton}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Raw Data Preview Table (First 4 rows) */}
      {rawRows.length > 0 && (
        <div className="p-6">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-semibold text-slate-700 flex items-center space-x-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.rowsPreview}</span>
            </h4>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2 px-3 w-10 text-center">#</th>
                  {headers.map((h) => (
                    <th key={h} className="py-2 px-3 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {rawRows.slice(0, 4).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-1.5 px-3 text-center text-slate-400 text-[11px] font-mono">
                      {idx + 1}
                    </td>
                    {headers.map((h) => (
                      <td key={h} className="py-1.5 px-3 whitespace-nowrap font-mono text-[11px]">
                        {row[h] || <span className="text-slate-300 italic">null</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
