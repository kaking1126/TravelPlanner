import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Upload,
  MapPin,
  Calendar,
  Trash2,
  ArrowRight,
  Plane,
  Sparkles,
} from 'lucide-react';
import { Destination, TripPlan } from '../types/travel';
import { CURATED_DESTINATIONS, FALLBACK_GRADIENTS } from '../data/curatedWorld';
import { importPlanFromJsonFile } from '../utils/exportImport';
import { useLanguage } from '../i18n/LanguageContext';

interface PlanDashboardProps {
  plans: TripPlan[];
  onCreatePlan: (title: string, destination?: Destination | null) => void;
  onSelectPlan: (plan: TripPlan) => void;
  onDeletePlan: (id: string) => void;
  onImportPlan: (plan: TripPlan) => void;
}

export const PlanDashboard: React.FC<PlanDashboardProps> = ({
  plans,
  onCreatePlan,
  onSelectPlan,
  onDeletePlan,
  onImportPlan,
}) => {
  const { t } = useLanguage();
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreatePlan(newTitle.trim(), null);
    setNewTitle('');
    setShowNewModal(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportError(null);
      const imported = await importPlanFromJsonFile(file);
      onImportPlan(imported);
    } catch (err: any) {
      setImportError(err.message || t.dashboard.importFailed);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Hero */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            {t.dashboard.heroTitleStart}
            <span className="text-ocean-600 dark:text-ocean-400">{t.dashboard.heroTitleAccent}</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg leading-relaxed">
            {t.dashboard.heroDesc}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            id="btn-import-json"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-colors"
          >
            <Upload className="w-4 h-4" />
            {t.dashboard.importJson}
          </button>
          <button
            id="btn-new-trip"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-ocean-600 hover:bg-ocean-700 text-white shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t.dashboard.newTrip}
          </button>
        </div>
      </section>

      {importError && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
          {importError}
        </div>
      )}

      {/* Saved Trips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold text-slate-900 dark:text-white">
            {t.dashboard.yourTrips}
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.savedLocally(plans.length)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const totalActivities = plan.days.reduce((sum, d) => sum + d.activities.length, 0);
            const grad =
              (plan.destination && FALLBACK_GRADIENTS[plan.destination.id]) ||
              'from-ocean-500 via-cyan-500 to-emerald-400';

            return (
              <motion.div
                key={plan.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                onClick={() => onSelectPlan(plan)}
                className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-card transition-all flex flex-col"
              >
                <div className={`h-28 bg-gradient-to-br ${grad} relative p-4 flex flex-col justify-between`}>
                  <div className="flex justify-between items-start">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-slate-800 backdrop-blur-sm">
                      {plan.destination ? plan.destination.country : t.dashboard.openDestination}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePlan(plan.id);
                      }}
                      title={t.dashboard.deleteTrip}
                      className="p-1.5 rounded-lg bg-black/20 hover:bg-rose-500/90 text-white transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-white font-heading font-bold text-lg drop-shadow-sm truncate">
                    {plan.title}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="grid grid-cols-2 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-ocean-500" />
                      <span className="truncate">{plan.destination?.name || t.dashboard.notSet}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-ocean-500" />
                      <span>{t.dashboard.daysCount(plan.days.length)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-ocean-500" />
                      <span>
                        {plan.flights.arrival
                          ? `${plan.flights.arrival.departureAirport} → ${plan.flights.arrival.arrivalAirport}`
                          : t.dashboard.noFlights}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-ocean-500" />
                      <span>{t.dashboard.stopsPlanned(totalActivities)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-ocean-600 dark:text-ocean-400">
                    <span>{t.dashboard.openWorkspace}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Quick Start Destinations */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-semibold text-slate-900 dark:text-white">
            {t.dashboard.quickStartTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.dashboard.quickStartDesc}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {CURATED_DESTINATIONS.slice(0, 8).map((city) => {
            const grad = FALLBACK_GRADIENTS[city.id] || 'from-ocean-500 to-cyan-500';
            return (
              <button
                key={city.id}
                onClick={() => onCreatePlan(t.dashboard.getawaySuffix(city.name), city)}
                className="group text-left rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-ocean-400 dark:hover:border-ocean-500 transition-all shadow-sm"
              >
                <div className={`h-16 bg-gradient-to-br ${grad} p-3 flex items-end justify-between`}>
                  <span className="text-white/90 text-[11px] font-mono font-semibold bg-black/20 px-1.5 py-0.5 rounded">
                    {city.iataCode}
                  </span>
                </div>
                <div className="p-3">
                  <div className="font-heading font-semibold text-sm text-slate-900 dark:text-white group-hover:text-ocean-600 dark:group-hover:text-ocean-400 transition-colors">
                    {city.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {city.country}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* New Trip Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
          >
            <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
              {t.dashboard.modalTitle}
            </h3>
            <form onSubmit={handleSubmitNew} className="space-y-4">
              <div>
                <label
                  htmlFor="input-trip-title"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.dashboard.tripTitleLabel}
                </label>
                <input
                  id="input-trip-title"
                  type="text"
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.dashboard.tripTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ocean-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.dashboard.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-ocean-600 hover:bg-ocean-700 text-white"
                >
                  {t.dashboard.createTrip}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
