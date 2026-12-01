/**
 * Process Detective - Footer Component
 * Author: Oleg Khutoryansky (Göttingen)
 */

import React from 'react';
import { SupportedLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { Github, Shield } from 'lucide-react';

interface FooterProps {
  currentLang: SupportedLanguage;
}

export const Footer: React.FC<FooterProps> = ({ currentLang }) => {
  const t = getTranslation(currentLang);

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-8 text-xs mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Author & Synthetic Notice */}
        <div className="text-center md:text-left space-y-1">
          <p className="text-slate-300 font-medium">{t.footerDisclaimer}</p>
          <p className="text-slate-500 text-[11px] flex items-center justify-center md:justify-start space-x-1.5">
            <Shield className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
            <span>{t.footerNoLegalContactNotice}</span>
          </p>
        </div>

        {/* Public GitHub Repository Link */}
        <div className="flex items-center space-x-3">
          <a
            href="https://github.com/programmiererphp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-white transition-colors border border-slate-700 font-medium"
          >
            <Github className="w-3.5 h-3.5" />
            <span>https://github.com/programmiererphp</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
