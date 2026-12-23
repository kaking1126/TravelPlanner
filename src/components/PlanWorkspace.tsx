import React, { useEffect, useState } from 'react';
import { Globe2, Plane, CalendarClock, Wallet, ArrowRight } from 'lucide-react';
import {
  Destination,
  FlightDetails,
  TravelSpot,
  TripPlan,
  WorkspaceStage,
} from '../types/travel';
import { DestinationExplorer } from './DestinationExplorer';
import { FlightPlanner } from './FlightPlanner';
import { ItineraryWorkspace } from './ItineraryWorkspace';
import { CostSummary } from './CostSummary';
import { PrintableSummary } from './PrintableSummary';
import { useLanguage } from '../i18n/LanguageContext';

interface PlanWorkspaceProps {
  plan: TripPlan;
  onUpdatePlan: (updated: TripPlan) => void;
}

const STAGES: {
  id: WorkspaceStage;
  step: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'destination', step: '1', icon: Globe2 },
  { id: 'flights', step: '2', icon: Plane },
  { id: 'schedule', step: '3', icon: CalendarClock },
  { id: 'costs', step: '4', icon: Wallet },
];

export const PlanWorkspace: React.FC<PlanWorkspaceProps> = ({
  plan,
  onUpdatePlan,
}) => {
  const { t } = useLanguage();
  const [stage, setStage] = useState<WorkspaceStage>('destination');
  const [showNextButton, setShowNextButton] = useState(false);

  const currentStageIdx = STAGES.findIndex((s) => s.id === stage);
  const nextStage = currentStageIdx >= 0 && currentStageIdx < STAGES.length - 1
    ? STAGES[currentStageIdx + 1]
    : null;

  const goToStage = (next: WorkspaceStage) => {
    setStage(next);
    setShowNextButton(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const hasOverflow = docHeight > winHeight + 60;
      const nearBottom = scrollTop + winHeight >= docHeight - 240;
      setShowNextButton(hasOverflow && nearBottom);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [stage, plan.days.length, plan.shortlist.length]);

  const handleSelectDestination = (dest: Destination) => {
    const isSameCity = plan.destination?.id === dest.id;
    onUpdatePlan({
      ...plan,
      destination: dest,
      shortlist: isSameCity ? plan.shortlist : [],
    });
  };

  const handleToggleShortlist = (spot: TravelSpot) => {
    const exists = plan.shortlist.some((s) => s.id === spot.id);
    const nextShortlist = exists
      ? plan.shortlist.filter((s) => s.id !== spot.id)
      : [...plan.shortlist, spot];
    onUpdatePlan({ ...plan, shortlist: nextShortlist });
  };

  const handleUpdateFlights = (flights: {
    arrival: FlightDetails | null;
    departure: FlightDetails | null;
  }) => {
    onUpdatePlan({ ...plan, flights });
  };

  const handleSyncDates = (arrivalDate: string, departureDate: string) => {
    const start = new Date(`${arrivalDate}T12:00:00`);
    const end = new Date(`${departureDate}T12:00:00`);
    const diffDays = Math.max(
      1,
      Math.min(14, Math.round((end.getTime() - start.getTime()) / 86400000) + 1)
    );
    const syncedDays = Array.from({ length: diffDays }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const existing = plan.days[i];
      return existing
        ? { ...existing, date: iso, label: `Day ${i + 1}` }
        : {
            id: `day-${Date.now()}-${i}`,
            date: iso,
            label: `Day ${i + 1}`,
            activities: [],
          };
    });
    onUpdatePlan({ ...plan, days: syncedDays });
  };

  return (
    <>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-20 pt-2 space-y-5 print:hidden">
        {/* Sticky Stage Stepper Bar */}
        <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-[#F8FAFC]/90 dark:bg-slate-950/90 backdrop-blur-md">
          <nav
            aria-label={t.workspace.stageAria}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft"
          >
            {STAGES.map(({ id, step, icon: Icon }) => {
              const active = stage === id;
              return (
                <button
                  key={id}
                  id={`tab-stage-${id}`}
                  onClick={() => goToStage(id)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-ocean-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {step}
                  </span>
                  <Icon className="w-4 h-4 hidden sm:block" />
                  <span>{t.workspace[id]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Stage Content */}
        <main>
          {stage === 'destination' && (
            <DestinationExplorer
              destination={plan.destination}
              shortlist={plan.shortlist}
              onSelectDestination={handleSelectDestination}
              onToggleShortlist={handleToggleShortlist}
              onNextStage={() => goToStage('flights')}
            />
          )}

          {stage === 'flights' && (
            <FlightPlanner
              destination={plan.destination}
              flights={plan.flights}
              onUpdateFlights={handleUpdateFlights}
              onSyncDatesFromFlights={handleSyncDates}
              onNextStage={() => goToStage('schedule')}
            />
          )}

          {stage === 'schedule' && (
            <ItineraryWorkspace
              destination={plan.destination}
              days={plan.days}
              shortlist={plan.shortlist}
              onUpdateDays={(days) => onUpdatePlan({ ...plan, days })}
            />
          )}

          {stage === 'costs' && <CostSummary costs={plan.costs} />}
        </main>
      </div>

      {/* Floating Bottom-Right Next Step Button (shown when scrolled to bottom) */}
      {nextStage && (
        <button
          id="btn-next-step-floating"
          onClick={() => goToStage(nextStage.id)}
          className={`fixed bottom-6 right-6 z-30 print:hidden inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-ocean-600 hover:bg-ocean-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 ${
            showNextButton
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <span>{t.workspace.nextStep(t.workspace[nextStage.id])}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      {/* Print-only formatted itinerary booklet */}
      <PrintableSummary plan={plan} />
    </>
  );
};
