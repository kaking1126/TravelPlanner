import React from 'react';
import { TripPlan } from '../types/travel';
import { formatDuration } from '../services/travelApi';
import { useLanguage } from '../i18n/LanguageContext';

interface PrintableSummaryProps {
  plan: TripPlan;
}

export const PrintableSummary: React.FC<PrintableSummaryProps> = ({ plan }) => {
  const { t, dateLocale } = useLanguage();
  const totalCost = [
    ...plan.costs.flights,
    ...plan.costs.accommodation,
    ...plan.costs.activities,
    ...plan.costs.food,
    ...plan.costs.transportation,
  ].reduce((s, item) => s + (item.cost || 0), 0);

  return (
    <div className="hidden print:block p-6 text-slate-900 bg-white space-y-6">
      <div className="border-b-2 border-slate-900 pb-4">
        <h1 className="font-heading text-3xl font-bold">{plan.title}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {plan.destination
            ? `${plan.destination.name}, ${plan.destination.country} (${plan.destination.iataCode})`
            : t.print.destTbd}{' '}
          · {t.print.days(plan.days.length)} · {t.print.estimatedBudget}: ${totalCost.toLocaleString()}
        </p>
      </div>

      {/* Flights */}
      {(plan.flights.arrival || plan.flights.departure) && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold uppercase tracking-wider text-slate-700">
            {t.print.flights}
          </h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {plan.flights.arrival && (
              <div className="border border-slate-300 rounded-lg p-3">
                <div className="font-semibold">
                  {t.print.inbound} · {plan.flights.arrival.flightNumber} ({plan.flights.arrival.airline})
                </div>
                <div>
                  {plan.flights.arrival.departureAirport} {plan.flights.arrival.departureTime} →{' '}
                  {plan.flights.arrival.arrivalAirport} {plan.flights.arrival.arrivalTime}
                </div>
                <div className="text-slate-500 text-xs">
                  {plan.flights.arrival.departureDate} · {formatDuration(plan.flights.arrival.durationMinutes)}
                </div>
              </div>
            )}
            {plan.flights.departure && (
              <div className="border border-slate-300 rounded-lg p-3">
                <div className="font-semibold">
                  {t.print.outbound} · {plan.flights.departure.flightNumber} ({plan.flights.departure.airline})
                </div>
                <div>
                  {plan.flights.departure.departureAirport} {plan.flights.departure.departureTime} →{' '}
                  {plan.flights.departure.arrivalAirport} {plan.flights.departure.arrivalTime}
                </div>
                <div className="text-slate-500 text-xs">
                  {plan.flights.departure.departureDate} · {formatDuration(plan.flights.departure.durationMinutes)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Day-by-Day Itinerary */}
      <section className="space-y-4">
        <h2 className="font-heading text-lg font-bold uppercase tracking-wider text-slate-700">
          {t.print.schedule}
        </h2>
        {plan.days.map((day) => (
          <div key={day.id} className="break-inside-avoid border border-slate-300 rounded-lg p-4">
            <div className="flex justify-between border-b border-slate-200 pb-2 mb-3">
              <h3 className="font-heading font-bold text-base">{day.label}</h3>
              <span className="text-sm text-slate-600">{day.date}</span>
            </div>
            {day.activities.length === 0 ? (
              <p className="text-sm text-slate-500 italic">{t.print.noActivities}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {day.activities.map((act) => (
                  <li key={act.id} className="flex gap-4">
                    <span className="font-mono font-semibold w-28 shrink-0">
                      {act.startTime} – {act.endTime}
                    </span>
                    <div>
                      <div className="font-semibold">{act.title}</div>
                      {act.location && (
                        <div className="text-xs text-slate-600">{act.location}</div>
                      )}
                      {act.notes && (
                        <div className="text-xs text-slate-500 italic">{act.notes}</div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <footer className="text-xs text-slate-400 border-t border-slate-200 pt-3">
        {t.print.footer(new Date().toLocaleDateString(dateLocale))}
      </footer>
    </div>
  );
};
