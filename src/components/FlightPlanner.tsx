import React, { useState } from 'react';
import {
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  ArrowRight,
  Search,
  Edit3,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';
import { Destination, FlightDetails, FlightOption } from '../types/travel';
import { formatDuration, generateSmartFlights } from '../services/travelApi';
import { useLanguage } from '../i18n/LanguageContext';

interface FlightPlannerProps {
  destination: Destination | null;
  flights: { arrival: FlightDetails | null; departure: FlightDetails | null };
  onUpdateFlights: (flights: {
    arrival: FlightDetails | null;
    departure: FlightDetails | null;
  }) => void;
  onSyncDatesFromFlights: (arrivalDate: string, departureDate: string) => void;
  onNextStage: () => void;
}

const DEFAULT_ORIGIN = 'Hong Kong';

function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const FlightPlanner: React.FC<FlightPlannerProps> = ({
  destination,
  flights,
  onUpdateFlights,
  onSyncDatesFromFlights,
  onNextStage,
}) => {
  const { t } = useLanguage();
  const destLabel = destination?.name || 'Tokyo';

  const [inboundFrom, setInboundFrom] = useState(
    flights.arrival?.departureCity || DEFAULT_ORIGIN
  );
  const [inboundTo, setInboundTo] = useState(
    flights.arrival?.arrivalCity || destLabel
  );
  const [inboundDate, setInboundDate] = useState(
    flights.arrival?.departureDate || todayPlus(14)
  );

  const [outboundFrom, setOutboundFrom] = useState(
    flights.departure?.departureCity || destLabel
  );
  const [outboundTo, setOutboundTo] = useState(
    flights.departure?.arrivalCity || DEFAULT_ORIGIN
  );
  const [outboundDate, setOutboundDate] = useState(
    flights.departure?.departureDate || todayPlus(17)
  );

  const [mode, setMode] = useState<'smart' | 'manual'>('smart');
  const [pickerType, setPickerType] = useState<'arrival' | 'departure' | null>(null);
  const [options, setOptions] = useState<FlightOption[]>([]);

  const handleOpenSmartSearch = (type: 'arrival' | 'departure') => {
    const from = type === 'arrival' ? inboundFrom : outboundFrom;
    const to = type === 'arrival' ? inboundTo : outboundTo;
    const date = type === 'arrival' ? inboundDate : outboundDate;
    setOptions(generateSmartFlights(from, to, date));
    setPickerType(type);
  };

  const handleSelectOption = (opt: FlightOption) => {
    if (!pickerType) return;
    const detail: FlightDetails = {
      flightNumber: opt.flightNumber,
      airline: opt.airline,
      departureAirport: opt.departureAirport,
      arrivalAirport: opt.arrivalAirport,
      departureCity: pickerType === 'arrival' ? inboundFrom : outboundFrom,
      arrivalCity: pickerType === 'arrival' ? inboundTo : outboundTo,
      departureDate: pickerType === 'arrival' ? inboundDate : outboundDate,
      departureTime: opt.departureTime,
      arrivalTime: opt.arrivalTime,
      durationMinutes: opt.durationMinutes,
      priceUsd: opt.priceUsd,
      distanceKm: opt.distanceKm,
      isManual: false,
    };
    onUpdateFlights({ ...flights, [pickerType]: detail });
    setPickerType(null);
  };

  const handleManualField = (
    type: 'arrival' | 'departure',
    field: keyof FlightDetails,
    value: string | number
  ) => {
    const existing: FlightDetails = flights[type] || {
      flightNumber: '',
      airline: '',
      departureAirport: type === 'arrival' ? 'HKG' : destination?.iataCode || 'HND',
      arrivalAirport: type === 'arrival' ? destination?.iataCode || 'HND' : 'HKG',
      departureCity: type === 'arrival' ? inboundFrom : outboundFrom,
      arrivalCity: type === 'arrival' ? inboundTo : outboundTo,
      departureDate: type === 'arrival' ? inboundDate : outboundDate,
      departureTime: '09:00',
      arrivalTime: '13:30',
      durationMinutes: 270,
      priceUsd: 0,
      isManual: true,
    };
    onUpdateFlights({
      ...flights,
      [type]: { ...existing, [field]: value, isManual: true },
    });
  };

  const totalFlightPrice =
    (flights.arrival?.priceUsd || 0) + (flights.departure?.priceUsd || 0);

  const renderCard = (type: 'arrival' | 'departure') => {
    const isInbound = type === 'arrival';
    const current = flights[type];
    const fromVal = isInbound ? inboundFrom : outboundFrom;
    const toVal = isInbound ? inboundTo : outboundTo;
    const dateVal = isInbound ? inboundDate : outboundDate;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden flex flex-col">
        <div
          className={`px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between ${
            isInbound
              ? 'bg-ocean-50/60 dark:bg-ocean-950/30'
              : 'bg-rose-50/50 dark:bg-rose-950/20'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isInbound
                  ? 'bg-ocean-100 dark:bg-ocean-900/60 text-ocean-700 dark:text-ocean-300'
                  : 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300'
              }`}
            >
              {isInbound ? (
                <PlaneLanding className="w-5 h-5" />
              ) : (
                <PlaneTakeoff className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-heading font-semibold text-base text-slate-900 dark:text-white">
                {isInbound ? t.flights.inboundFlight : t.flights.outboundFlight}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isInbound ? t.flights.inboundSub : t.flights.outboundSub}
              </p>
            </div>
          </div>

          {current && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {current.flightNumber || t.flights.saved}
            </span>
          )}
        </div>

        <div className="p-5 space-y-4 flex-1 flex flex-col">
          {mode === 'smart' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.fromLabel}
                  </label>
                  <input
                    type="text"
                    value={fromVal}
                    onChange={(e) =>
                      isInbound
                        ? setInboundFrom(e.target.value)
                        : setOutboundFrom(e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ocean-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.toLabel}
                  </label>
                  <input
                    type="text"
                    value={toVal}
                    onChange={(e) =>
                      isInbound
                        ? setInboundTo(e.target.value)
                        : setOutboundTo(e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ocean-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.flights.travelDate}
                </label>
                <input
                  type="date"
                  value={dateVal}
                  onChange={(e) =>
                    isInbound
                      ? setInboundDate(e.target.value)
                      : setOutboundDate(e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ocean-500"
                />
              </div>

              <button
                type="button"
                onClick={() => handleOpenSmartSearch(type)}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors ${
                  isInbound
                    ? 'bg-ocean-600 hover:bg-ocean-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                <Search className="w-4 h-4" />
                {t.flights.findSmart}
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.airline}
                  </label>
                  <input
                    type="text"
                    placeholder={t.flights.airlinePlaceholder}
                    value={current?.airline || ''}
                    onChange={(e) => handleManualField(type, 'airline', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.flightNumber}
                  </label>
                  <input
                    type="text"
                    placeholder={t.flights.flightNumberPlaceholder}
                    value={current?.flightNumber || ''}
                    onChange={(e) => handleManualField(type, 'flightNumber', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.fromIata}
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="HKG"
                    value={current?.departureAirport || ''}
                    onChange={(e) =>
                      handleManualField(type, 'departureAirport', e.target.value.toUpperCase())
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.toIata}
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="HND"
                    value={current?.arrivalAirport || ''}
                    onChange={(e) =>
                      handleManualField(type, 'arrivalAirport', e.target.value.toUpperCase())
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.priceUsd}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={current?.priceUsd ?? ''}
                    onChange={(e) =>
                      handleManualField(type, 'priceUsd', Number(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.date}
                  </label>
                  <input
                    type="date"
                    value={current?.departureDate || dateVal}
                    onChange={(e) => handleManualField(type, 'departureDate', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.depTime}
                  </label>
                  <input
                    type="time"
                    value={current?.departureTime || '09:00'}
                    onChange={(e) => handleManualField(type, 'departureTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.flights.arrTime}
                  </label>
                  <input
                    type="time"
                    value={current?.arrivalTime || '13:30'}
                    onChange={(e) => handleManualField(type, 'arrivalTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Selected Flight Summary */}
          {current && (
            <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                      {current.flightNumber || t.flights.flightFallback}
                    </span>
                    <span>•</span>
                    <span>{current.airline || t.flights.airlineFallback}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    <span>{current.departureAirport} {current.departureTime}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span>{current.arrivalAirport} {current.arrivalTime}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span>{current.departureDate}</span>
                    {current.durationMinutes > 0 && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {formatDuration(current.durationMinutes)}
                        </span>
                      </>
                    )}
                    {current.distanceKm ? (
                      <>
                        <span>•</span>
                        <span>{current.distanceKm.toLocaleString()} km</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-heading font-bold text-lg text-ocean-600 dark:text-ocean-400">
                    ${current.priceUsd}
                  </div>
                  <button
                    onClick={() => onUpdateFlights({ ...flights, [type]: null })}
                    className="text-[11px] text-slate-400 hover:text-rose-500"
                  >
                    {t.flights.clear}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Plane className="w-6 h-6 text-ocean-500" />
            {t.flights.title}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.flights.subtitle}
          </p>
        </div>

        {/* Mode Switch */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
          <button
            id="btn-flight-smart"
            onClick={() => setMode('smart')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'smart'
                ? 'bg-white dark:bg-slate-900 text-ocean-600 dark:text-ocean-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t.flights.smartEstimates}
          </button>
          <button
            id="btn-flight-manual"
            onClick={() => setMode('manual')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'manual'
                ? 'bg-white dark:bg-slate-900 text-ocean-600 dark:text-ocean-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {t.flights.manualEntry}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderCard('arrival')}
        {renderCard('departure')}
      </div>

      {/* Bottom Action Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div>
            <span className="text-slate-500 dark:text-slate-400">{t.flights.totalAirfare} </span>
            <span className="font-heading font-bold text-lg text-slate-900 dark:text-white">
              ${totalFlightPrice.toLocaleString()}
            </span>
          </div>
          {flights.arrival && flights.departure && (
            <button
              onClick={() =>
                onSyncDatesFromFlights(
                  flights.arrival!.departureDate,
                  flights.departure!.departureDate
                )
              }
              className="text-xs font-semibold text-ocean-600 dark:text-ocean-400 hover:underline"
            >
              {t.flights.syncDates}
            </button>
          )}
        </div>

        <button
          onClick={onNextStage}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-ocean-600 hover:bg-ocean-700 text-white shadow-sm transition-colors"
        >
          {t.flights.openSchedule}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Smart Flight Picker Modal */}
      {pickerType && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPickerType(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">
                  {t.flights.modalTitle(pickerType === 'arrival')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.flights.modalSub}
                </p>
              </div>
              <button
                onClick={() => setPickerType(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto thin-scroll">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectOption(opt)}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-ocean-500 dark:hover:border-ocean-500 hover:bg-ocean-50/40 dark:hover:bg-slate-800/70 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                        {opt.flightNumber}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {opt.airline}
                      </span>
                      <span className="text-[11px] text-slate-400">{opt.cabinClass}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                      <span>{opt.departureAirport} {opt.departureTime}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span>{opt.arrivalAirport} {opt.arrivalTime}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDuration(opt.durationMinutes)} · {opt.stops === 0 ? t.flights.nonstop : t.flights.stops(opt.stops)} · {opt.distanceKm.toLocaleString()} km
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-heading font-bold text-xl text-ocean-600 dark:text-ocean-400">
                      ${opt.priceUsd}
                    </div>
                    <div className="text-[11px] font-medium text-ocean-600 dark:text-ocean-400">
                      {t.flights.select}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
