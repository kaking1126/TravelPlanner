import React, { useState } from 'react';
import { Globe2, Plane, CalendarClock, Wallet } from 'lucide-react';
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

interface PlanWorkspaceProps {
  plan: TripPlan;
  onUpdatePlan: (updated: TripPlan) => void;
}

const STAGES: {
  id: WorkspaceStage;
  label: string;
  step: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'destination', label: 'Destination', step: '1', icon: Globe2 },
  { id: 'flights', label: 'Flights', step: '2', icon: Plane },
  { id: 'schedule', label: 'Schedule & Map', step: '3', icon: CalendarClock },
  { id: 'costs', label: 'Costs', step: '4', icon: Wallet },
];

export const PlanWorkspace: React.FC<PlanWorkspaceProps> = ({
  plan,
  onUpdatePlan,
}) => {
  const [stage, setStage] = useState<WorkspaceStage>('destination');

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
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6 print:hidden">
        {/* Stage Stepper Bar */}
        <nav
          aria-label="Trip planning steps"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft"
        >
          {STAGES.map(({ id, label, step, icon: Icon }) => {
            const active = stage === id;
            return (
              <button
                key={id}
                id={`tab-stage-${id}`}
                onClick={() => setStage(id)}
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
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Stage Content */}
        <main>
          {stage === 'destination' && (
            <DestinationExplorer
              destination={plan.destination}
              shortlist={plan.shortlist}
              onSelectDestination={handleSelectDestination}
              onToggleShortlist={handleToggleShortlist}
              onNextStage={() => setStage('flights')}
            />
          )}

          {stage === 'flights' && (
            <FlightPlanner
              destination={plan.destination}
              flights={plan.flights}
              onUpdateFlights={handleUpdateFlights}
              onSyncDatesFromFlights={handleSyncDates}
              onNextStage={() => setStage('schedule')}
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

      {/* Print-only formatted itinerary booklet */}
      <PrintableSummary plan={plan} />
    </>
  );
};
