/**
 * Process Detective - Header Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { Activity, Download, FileSpreadsheet, Github, Globe, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentLang: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onLoadQaBenchmark: () => void;
  onLoadRealisticLog: () => void;
  onDownloadSampleCsv: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  onLoadQaBenchmark,
  onLoadRealisticLog,
  onDownloadSampleCsv,
}) => {
  const t = getTranslation(currentLang);

  return (
    <header className="bg-slate-900 border-b-2 border-teal-600 text-white shadow-md">
      {/* Top utility bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between border-b border-slate-800 text-xs">
        <div className="flex items-center space-x-2 text-slate-300">
          <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
          <span className="font-medium text-slate-200">{t.portfolioBadge}</span>
        </div>

        <div className="flex items-center space-x-4 mt-1 sm:mt-0">
          {/* GitHub link */}
          <a
            href="https://github.com/programmiererphp"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 text-slate-300 hover:text-teal-400 transition-colors"
            title="GitHub Oleg Khutoryansky"
          >
            <Github className="w-3.5 h-3.5" />
            <span>{t.githubRepo}</span>
          </a>

          {/* Language selector */}
          <div className="flex items-center space-x-1.5 pl-3 border-l border-slate-700">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={() => onLanguageChange('de')}
              className={`px-1.5 py-0.5 rounded font-mono font-semibold transition-colors ${
                currentLang === 'de' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Deutsch (Standard)"
            >
              DE
            </button>
            <span className="text-slate-600">|</span>
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-1.5 py-0.5 rounded font-mono font-semibold transition-colors ${
                currentLang === 'en' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="English"
            >
              EN
            </button>
            <span className="text-slate-600">|</span>
            <button
              onClick={() => onLanguageChange('ru')}
              className={`px-1.5 py-0.5 rounded font-mono font-semibold transition-colors ${
                currentLang === 'ru' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Русский"
            >
              RU
            </button>
          </div>
        </div>
      </div>

      {/* Main branding & action bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* App title and badge */}
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-lg shadow-teal-900/40">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-white">{t.appTitle}</h1>
                <span className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-teal-900/80 text-teal-300 border border-teal-700/60">
                  Deterministic Mining
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">{t.appSubtitle}</p>
            </div>
          </div>

          {/* Quick preset trigger buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onLoadRealisticLog}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <FileSpreadsheet className="w-4 h-4 text-teal-100" />
              <span>{t.loadSampleRealistic}</span>
            </button>

            <button
              onClick={onLoadQaBenchmark}
              className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              title="Case A: 6h, Case B: 10h -> 8h mean/median"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.loadSampleQa}</span>
            </button>

            <button
              onClick={onDownloadSampleCsv}
              className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              title="Download realistic Order-to-Cash CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.downloadSampleCsv}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
