import React, { useState } from 'react';
import {
  GripVertical,
  Plus,
  Trash2,
  Clock,
  MapPin,
  Footprints,
  TrainFront,
  Car,
  CalendarPlus,
  ChevronUp,
  ChevronDown,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DayPlan,
  Destination,
  ScheduledActivity,
  SpotCategory,
  TravelSpot,
} from '../types/travel';
import { DAY_COLORS } from '../data/curatedWorld';
import { estimateLegTravel, haversineDistanceKm } from '../services/travelApi';
import { RouteMinimap } from './RouteMinimap';
import { useLanguage } from '../i18n/LanguageContext';

interface ItineraryWorkspaceProps {
  destination: Destination | null;
  days: DayPlan[];
  shortlist: TravelSpot[];
  onUpdateDays: (days: DayPlan[]) => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 75, 90, 105, 120, 150, 180, 240];

function timeToMinutes(hhmm: string): number {
  const [h, m] = (hhmm || '09:00').split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(total: number): string {
  const clamped = ((total % 1440) + 1440) % 1440;
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export const ItineraryWorkspace: React.FC<ItineraryWorkspaceProps> = ({
  destination,
  days,
  shortlist,
  onUpdateDays,
}) => {
  const { t, getCategoryLabel } = useLanguage();
  const [mapDayFilter, setMapDayFilter] = useState<string>('all');
  const [focusedActivityId, setFocusedActivityId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    dayId: string;
    activityId: string;
  } | null>(null);
  const [dragOverDayId, setDragOverDayId] = useState<string | null>(null);
  const [addModalDayId, setAddModalDayId] = useState<string | null>(null);

  // Custom activity form
  const [customTitle, setCustomTitle] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customStart, setCustomStart] = useState('10:00');
  const [customDuration, setCustomDuration] = useState(60);
  const [customCategory, setCustomCategory] = useState<SpotCategory>('Landmark');
  const [customNotes, setCustomNotes] = useState('');

  const handleAddDay = () => {
    const lastDay = days[days.length - 1];
    const nextDateObj = lastDay
      ? new Date(`${lastDay.date}T12:00:00`)
      : new Date();
    nextDateObj.setDate(nextDateObj.getDate() + 1);
    const nextDay: DayPlan = {
      id: `day-${Date.now()}`,
      date: nextDateObj.toISOString().slice(0, 10),
      label: `Day ${days.length + 1}`,
      activities: [],
    };
    onUpdateDays([...days, nextDay]);
  };

  const handleRemoveDay = (dayId: string) => {
    if (days.length <= 1) return;
    const filtered = days
      .filter((d) => d.id !== dayId)
      .map((d, i) => ({ ...d, label: `Day ${i + 1}` }));
    if (mapDayFilter === dayId) setMapDayFilter('all');
    onUpdateDays(filtered);
  };

  const getNextStartTime = (day: DayPlan): string => {
    if (day.activities.length === 0) return '09:30';
    const last = day.activities[day.activities.length - 1];
    return minutesToTime(timeToMinutes(last.endTime) + 30);
  };

  const handleAddSpotToDay = (dayId: string, spot: TravelSpot) => {
    const updated = days.map((d) => {
      if (d.id !== dayId) return d;
      const startTime = getNextStartTime(d);
      const durationMin = spot.suggestedDurationMin || 90;
      const endTime = minutesToTime(timeToMinutes(startTime) + durationMin);
      const newAct: ScheduledActivity = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: spot.name,
        startTime,
        endTime,
        durationMin,
        location: destination ? `${destination.name}` : spot.name,
        category: spot.category,
        notes: spot.description.slice(0, 120),
        position: spot.position,
        spotId: spot.id,
        imageUrl: spot.imageUrl,
      };
      setFocusedActivityId(newAct.id);
      return { ...d, activities: [...d.activities, newAct] };
    });
    onUpdateDays(updated);
    setAddModalDayId(null);
  };

  const handleAddCustomActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModalDayId || !customTitle.trim()) return;
    const endTime = minutesToTime(timeToMinutes(customStart) + customDuration);
    const newAct: ScheduledActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: customTitle.trim(),
      startTime: customStart,
      endTime,
      durationMin: customDuration,
      location: customLocation.trim() || destination?.name || '',
      category: customCategory,
      notes: customNotes.trim(),
      position: destination?.position,
    };
    onUpdateDays(
      days.map((d) =>
        d.id === addModalDayId ? { ...d, activities: [...d.activities, newAct] } : d
      )
    );
    setCustomTitle('');
    setCustomLocation('');
    setCustomNotes('');
    setAddModalDayId(null);
  };

  const handleUpdateActivity = (
    dayId: string,
    activityId: string,
    patch: Partial<ScheduledActivity>
  ) => {
    onUpdateDays(
      days.map((d) => {
        if (d.id !== dayId) return d;
        return {
          ...d,
          activities: d.activities.map((a) => {
            if (a.id !== activityId) return a;
            const next = { ...a, ...patch };
            // Keep end time synchronized when startTime or durationMin changes
            if (patch.startTime !== undefined && patch.endTime === undefined) {
              next.endTime = minutesToTime(
                timeToMinutes(patch.startTime) + next.durationMin
              );
            } else if (patch.durationMin !== undefined) {
              next.endTime = minutesToTime(
                timeToMinutes(next.startTime) + patch.durationMin
              );
            } else if (patch.endTime !== undefined) {
              const diff = timeToMinutes(patch.endTime) - timeToMinutes(next.startTime);
              if (diff >= 15) next.durationMin = diff;
            }
            return next;
          }),
        };
      })
    );
  };

  const handleDeleteActivity = (dayId: string, activityId: string) => {
    onUpdateDays(
      days.map((d) =>
        d.id === dayId
          ? { ...d, activities: d.activities.filter((a) => a.id !== activityId) }
          : d
      )
    );
    if (focusedActivityId === activityId) setFocusedActivityId(null);
  };

  const handleMoveWithinDay = (
    dayId: string,
    index: number,
    direction: -1 | 1
  ) => {
    onUpdateDays(
      days.map((d) => {
        if (d.id !== dayId) return d;
        const target = index + direction;
        if (target < 0 || target >= d.activities.length) return d;
        const copy = [...d.activities];
        const [item] = copy.splice(index, 1);
        copy.splice(target, 0, item);
        return { ...d, activities: copy };
      })
    );
  };

  const handleMoveToDay = (
    fromDayId: string,
    activityId: string,
    toDayId: string
  ) => {
    if (fromDayId === toDayId) return;
    let movedItem: ScheduledActivity | null = null;
    const withoutSource = days.map((d) => {
      if (d.id !== fromDayId) return d;
      const found = d.activities.find((a) => a.id === activityId);
      if (found) movedItem = found;
      return { ...d, activities: d.activities.filter((a) => a.id !== activityId) };
    });
    if (!movedItem) return;
    const finalDays = withoutSource.map((d) =>
      d.id === toDayId ? { ...d, activities: [...d.activities, movedItem!] } : d
    );
    onUpdateDays(finalDays);
  };

  const handleDropOnDay = (toDayId: string, targetIndex?: number) => {
    setDragOverDayId(null);
    if (!dragState) return;
    const { dayId: fromDayId, activityId } = dragState;
    setDragState(null);

    let moved: ScheduledActivity | null = null;
    const stripped = days.map((d) => {
      if (d.id !== fromDayId) return d;
      const found = d.activities.find((a) => a.id === activityId);
      if (found) moved = found;
      return { ...d, activities: d.activities.filter((a) => a.id !== activityId) };
    });
    if (!moved) return;

    onUpdateDays(
      stripped.map((d) => {
        if (d.id !== toDayId) return d;
        const list = [...d.activities];
        if (targetIndex !== undefined) {
          list.splice(targetIndex, 0, moved!);
        } else {
          list.push(moved!);
        }
        return { ...d, activities: list };
      })
    );
  };

  const handleSelectFromMap = (activityId: string, dayId: string) => {
    setFocusedActivityId(activityId);
    const el = document.getElementById(`timeline-act-${activityId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (mapDayFilter !== 'all' && mapDayFilter !== dayId) {
      setMapDayFilter(dayId);
    }
  };

  const addModalDay = days.find((d) => d.id === addModalDayId) || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Flexible Timeline */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              {t.itinerary.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t.itinerary.subtitle}
            </p>
          </div>
          <button
            id="btn-add-day"
            onClick={handleAddDay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-ocean-500 text-slate-800 dark:text-slate-100 shadow-sm transition-colors"
          >
            <CalendarPlus className="w-4 h-4 text-ocean-500" />
            {t.itinerary.addDay}
          </button>
        </div>

        {/* Day Columns */}
        <div className="space-y-5">
          {days.map((day, dayIdx) => {
            const color = DAY_COLORS[dayIdx % DAY_COLORS.length];
            let pinCounter = 0;

            return (
              <section
                key={day.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverDayId(day.id);
                }}
                onDragLeave={() => setDragOverDayId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropOnDay(day.id);
                }}
                className={`rounded-2xl border bg-white dark:bg-slate-900 shadow-soft overflow-hidden transition-colors ${
                  dragOverDayId === day.id
                    ? 'border-ocean-500 ring-2 ring-ocean-500/20'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {/* Day Header */}
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <div>
                      <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white leading-tight">
                        {day.label}
                      </h3>
                      <input
                        type="date"
                        value={day.date}
                        onChange={(e) =>
                          onUpdateDays(
                            days.map((d) =>
                              d.id === day.id ? { ...d, date: e.target.value } : d
                            )
                          )
                        }
                        className="text-[11px] text-slate-500 dark:text-slate-400 bg-transparent focus:outline-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setCustomStart(getNextStartTime(day));
                        setAddModalDayId(day.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-ocean-50 dark:bg-ocean-950/60 text-ocean-700 dark:text-ocean-300 hover:bg-ocean-100 dark:hover:bg-ocean-900/60 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> {t.itinerary.addSpot}
                    </button>
                    {days.length > 1 && (
                      <button
                        onClick={() => handleRemoveDay(day.id)}
                        title={t.itinerary.removeDay}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Activities */}
                <div className="p-3.5 space-y-2.5">
                  {day.activities.length === 0 ? (
                    <div className="py-7 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                      {t.itinerary.emptyDayBefore}<strong className="text-ocean-600 dark:text-ocean-400">+ {t.itinerary.addSpot}</strong>{t.itinerary.emptyDayAfter(day.label)}
                    </div>
                  ) : (
                    day.activities.map((act, idx) => {
                      const pinNum = act.position ? ++pinCounter : null;
                      const isFocused = focusedActivityId === act.id;
                      const prevAct = idx > 0 ? day.activities[idx - 1] : null;
                      const leg =
                        prevAct?.position && act.position
                          ? estimateLegTravel(
                              haversineDistanceKm(prevAct.position, act.position)
                            )
                          : null;

                      return (
                        <React.Fragment key={act.id}>
                          {/* Travel leg badge between consecutive spots */}
                          {leg && (
                            <div className="flex items-center gap-2 pl-6 py-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">
                                {leg.mode === 'Walk' ? (
                                  <Footprints className="w-3 h-3 text-emerald-500" />
                                ) : leg.mode === 'Transit' ? (
                                  <TrainFront className="w-3 h-3 text-ocean-500" />
                                ) : (
                                  <Car className="w-3 h-3 text-amber-500" />
                                )}
                                {leg.label}
                              </span>
                            </div>
                          )}

                          {/* Activity Timeslot Card */}
                          <div
                            id={`timeline-act-${act.id}`}
                            draggable
                            onDragStart={() =>
                              setDragState({ dayId: day.id, activityId: act.id })
                            }
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleDropOnDay(day.id, idx);
                            }}
                            onClick={() => setFocusedActivityId(act.id)}
                            className={`rounded-xl border p-3 transition-all cursor-pointer ${
                              isFocused
                                ? 'border-ocean-500 bg-ocean-50/40 dark:bg-ocean-950/20 ring-1 ring-ocean-500/30'
                                : 'border-slate-200/90 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {/* Drag handle + pin badge */}
                              <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                                <GripVertical className="w-4 h-4 text-slate-400 cursor-grab active:cursor-grabbing" />
                                {pinNum !== null && (
                                  <span
                                    className="w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-sm"
                                    style={{ backgroundColor: color }}
                                  >
                                    {pinNum}
                                  </span>
                                )}
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="font-heading font-semibold text-sm text-slate-900 dark:text-white truncate">
                                      {act.title}
                                    </div>
                                    {act.location && (
                                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                                        <MapPin className="w-3 h-3 shrink-0" />
                                        {act.location}
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-0.5 shrink-0">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleMoveWithinDay(day.id, idx, -1);
                                      }}
                                      disabled={idx === 0}
                                      title={t.itinerary.moveUp}
                                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                                    >
                                      <ChevronUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleMoveWithinDay(day.id, idx, 1);
                                      }}
                                      disabled={idx === day.activities.length - 1}
                                      title={t.itinerary.moveDown}
                                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                                    >
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteActivity(day.id, act.id);
                                      }}
                                      title={t.itinerary.removeStop}
                                      className="p-1 rounded text-slate-400 hover:text-rose-500"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Flexible Time, Duration & Move-to-Day controls */}
                                <div
                                  className="flex flex-wrap items-center gap-2 text-xs"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1">
                                    <Clock className="w-3 h-3 text-ocean-500" />
                                    <input
                                      type="time"
                                      value={act.startTime}
                                      onChange={(e) =>
                                        handleUpdateActivity(day.id, act.id, {
                                          startTime: e.target.value,
                                        })
                                      }
                                      className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none"
                                    />
                                    <span className="text-slate-400">–</span>
                                    <input
                                      type="time"
                                      value={act.endTime}
                                      onChange={(e) =>
                                        handleUpdateActivity(day.id, act.id, {
                                          endTime: e.target.value,
                                        })
                                      }
                                      className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none"
                                    />
                                  </div>

                                  <select
                                    value={act.durationMin}
                                    onChange={(e) =>
                                      handleUpdateActivity(day.id, act.id, {
                                        durationMin: Number(e.target.value),
                                      })
                                    }
                                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
                                  >
                                    {DURATION_OPTIONS.map((m) => (
                                      <option key={m} value={m}>
                                        {m >= 60 ? `${(m / 60).toFixed(m % 60 === 0 ? 0 : 1)}h` : `${m}m`}
                                      </option>
                                    ))}
                                  </select>

                                  {days.length > 1 && (
                                    <select
                                      value={day.id}
                                      onChange={(e) =>
                                        handleMoveToDay(day.id, act.id, e.target.value)
                                      }
                                      title={t.itinerary.moveToDay}
                                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
                                    >
                                      {days.map((d) => (
                                        <option key={d.id} value={d.id}>
                                          {d.label}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </div>

                                {/* Notes */}
                                <input
                                  type="text"
                                  value={act.notes || ''}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    handleUpdateActivity(day.id, act.id, {
                                      notes: e.target.value,
                                    })
                                  }
                                  placeholder={t.itinerary.notePlaceholder}
                                  className="w-full text-xs text-slate-600 dark:text-slate-300 placeholder:text-slate-400 bg-transparent border-b border-transparent focus:border-ocean-400 focus:outline-none pb-0.5"
                                />
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Right: Persistent Interactive Minimap */}
      <div className="lg:col-span-5">
        <RouteMinimap
          destination={destination}
          days={days}
          selectedDayId={mapDayFilter}
          onSelectDayFilter={setMapDayFilter}
          focusedActivityId={focusedActivityId}
          onSelectActivity={handleSelectFromMap}
        />
      </div>

      {/* Add Spot / Custom Activity Modal */}
      {addModalDay && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddModalDayId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">
                {t.itinerary.addToDay(addModalDay.label)}
              </h3>
              <button
                onClick={() => setAddModalDayId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto thin-scroll">
              {/* Shortlisted Suggestions */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-ocean-500" />
                  {t.itinerary.quickAddShortlist}
                </div>
                {shortlist.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                    {t.itinerary.emptyShortlist}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {shortlist.map((spot) => (
                      <button
                        key={spot.id}
                        onClick={() => handleAddSpotToDay(addModalDay.id, spot)}
                        className="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-ocean-500 hover:bg-ocean-50/40 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div className="font-heading font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {spot.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {getCategoryLabel(spot.category)} · ~{spot.suggestedDurationMin} {t.explorer.minUnit}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Activity Form */}
              <form
                onSubmit={handleAddCustomActivity}
                className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.itinerary.orCustom}
                </div>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={t.itinerary.customTitlePlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-ocean-500"
                />
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="time"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                  <select
                    value={customDuration}
                    onChange={(e) => setCustomDuration(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {DURATION_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m} {t.explorer.minUnit}
                      </option>
                    ))}
                  </select>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as SpotCategory)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="Landmark">{getCategoryLabel('Landmark')}</option>
                    <option value="Food">{getCategoryLabel('Food')}</option>
                    <option value="Culture">{getCategoryLabel('Culture')}</option>
                    <option value="Museum">{getCategoryLabel('Museum')}</option>
                    <option value="Nature">{getCategoryLabel('Nature')}</option>
                    <option value="Shopping">{getCategoryLabel('Shopping')}</option>
                    <option value="Neighborhood">{getCategoryLabel('Neighborhood')}</option>
                    <option value="Other">{getCategoryLabel('Other')}</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder={t.itinerary.locationPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder={t.itinerary.notesPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAddModalDayId(null)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {t.itinerary.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-ocean-600 hover:bg-ocean-700 text-white"
                  >
                    {t.itinerary.addTimeslot}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
