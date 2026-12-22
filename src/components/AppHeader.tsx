import React from 'react';
import {
  Compass,
  Moon,
  Sun,
  Download,
  Printer,
  ChevronLeft,
  Languages,
} from 'lucide-react';
import { TripPlan } from '../types/travel';
import { useLanguage } from '../i18n/LanguageContext';

interface AppHeaderProps {
  activePlan: TripPlan | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToDashboard: () => void;
  onExportJson: () => void;
  onPrint: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activePlan,
  isDark,
  onToggleTheme,
  onBackToDashboard,
  onExportJson,
  onPrint,
}) => {
  const { toggleLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md print:hidden">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {activePlan ? (
            <button
              onClick={onBackToDashboard}
              id="btn-back-dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-ocean-600 dark:hover:text-ocean-400 transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t.header.allTrips}</span>
            </button>
          ) : null}

          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-2.5 group focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ocean-500 to-cyan-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <div className="text-left leading-tight">
              <span className="font-heading font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white block">
                {t.appName}
              </span>
              {!activePlan && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  {t.appTagline}
                </span>
              )}
            </div>
          </button>

          {activePlan && (
            <>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate hidden sm:inline">
                {activePlan.title}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activePlan && (
            <>
              <button
                onClick={onExportJson}
                id="btn-export-json"
                title={t.header.exportJsonTitle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="hidden md:inline">{t.header.exportJson}</span>
              </button>
              <button
                onClick={onPrint}
                id="btn-print-itinerary"
                title={t.header.printTitle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden md:inline">{t.header.print}</span>
              </button>
            </>
          )}

          <button
            onClick={toggleLanguage}
            id="btn-toggle-language"
            aria-label={t.langSwitchAria}
            title={t.langSwitchAria}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-ocean-400 transition-colors"
          >
            <Languages className="w-4 h-4 text-ocean-500" />
            <span>{t.langSwitchLabel}</span>
          </button>

          <button
            onClick={onToggleTheme}
            id="btn-toggle-theme"
            aria-label={t.header.toggleThemeAria}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
