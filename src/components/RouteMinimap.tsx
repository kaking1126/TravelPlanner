import React, { useEffect, useMemo } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  useMap,
} from 'react-leaflet';
import { Navigation, Layers } from 'lucide-react';
import { DayPlan, Destination } from '../types/travel';
import { DAY_COLORS } from '../data/curatedWorld';
import { haversineDistanceKm } from '../services/travelApi';
import { useLanguage } from '../i18n/LanguageContext';

interface RouteMinimapProps {
  destination: Destination | null;
  days: DayPlan[];
  selectedDayId: string; // 'all' or specific day id
  onSelectDayFilter: (dayId: string) => void;
  focusedActivityId: string | null;
  onSelectActivity: (activityId: string, dayId: string) => void;
}

function createNumberedPin(num: number, color: string, isFocused: boolean) {
  const size = isFocused ? 34 : 26;
  const ring = isFocused ? `box-shadow: 0 0 0 4px ${color}40, 0 6px 14px rgba(15,23,42,0.35);` : 'box-shadow: 0 3px 10px rgba(15,23,42,0.28);';
  return L.divIcon({
    className: 'custom-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      color:#ffffff;
      font-weight:700;
      font-size:${isFocused ? 13 : 11}px;
      display:flex;
      align-items:center;
      justify-content:center;
      border:2.5px solid #ffffff;
      ${ring}
      transition:transform 0.15s ease;
    ">${num}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const MapAutoFit: React.FC<{
  positions: [number, number][];
  focusedPos: [number, number] | null;
  fallbackCenter: [number, number];
}> = ({ positions, focusedPos, fallbackCenter }) => {
  const map = useMap();

  useEffect(() => {
    if (focusedPos) {
      map.flyTo(focusedPos, Math.max(map.getZoom(), 14), { duration: 0.7 });
      return;
    }
    if (positions.length === 1) {
      map.flyTo(positions[0], 13, { duration: 0.7 });
    } else if (positions.length > 1) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
    } else {
      map.flyTo(fallbackCenter, 12, { duration: 0.7 });
    }
  }, [
    focusedPos?.[0],
    focusedPos?.[1],
    positions.length,
    fallbackCenter[0],
    fallbackCenter[1],
    map,
  ]);

  return null;
};

export const RouteMinimap: React.FC<RouteMinimapProps> = ({
  destination,
  days,
  selectedDayId,
  onSelectDayFilter,
  focusedActivityId,
  onSelectActivity,
}) => {
  const { t, getCategoryLabel } = useLanguage();
  const fallbackCenter: [number, number] = destination?.position || [35.6762, 139.6503];

  const visibleDays = useMemo(
    () =>
      selectedDayId === 'all'
        ? days
        : days.filter((d) => d.id === selectedDayId),
    [days, selectedDayId]
  );

  const mappedData = useMemo(() => {
    const markers: {
      activityId: string;
      dayId: string;
      dayLabel: string;
      order: number;
      title: string;
      time: string;
      category: string;
      position: [number, number];
      color: string;
    }[] = [];

    const polylines: {
      dayId: string;
      color: string;
      positions: [number, number][];
    }[] = [];

    let totalDistanceKm = 0;

    visibleDays.forEach((day) => {
      const dayIdx = days.findIndex((d) => d.id === day.id);
      const color = DAY_COLORS[(dayIdx >= 0 ? dayIdx : 0) % DAY_COLORS.length];
      const coords: [number, number][] = [];

      let order = 1;
      day.activities.forEach((act) => {
        if (act.position) {
          coords.push(act.position);
          markers.push({
            activityId: act.id,
            dayId: day.id,
            dayLabel: day.label,
            order: order++,
            title: act.title,
            time: `${act.startTime} – ${act.endTime}`,
            category: act.category,
            position: act.position,
            color,
          });
        }
      });

      for (let i = 1; i < coords.length; i++) {
        totalDistanceKm += haversineDistanceKm(coords[i - 1], coords[i]);
      }

      if (coords.length > 1) {
        polylines.push({ dayId: day.id, color, positions: coords });
      }
    });

    return { markers, polylines, totalDistanceKm };
  }, [visibleDays, days]);

  const focusedPos = useMemo(() => {
    if (!focusedActivityId) return null;
    const hit = mappedData.markers.find((m) => m.activityId === focusedActivityId);
    return hit ? hit.position : null;
  }, [focusedActivityId, mappedData.markers]);

  const allPositions = useMemo(
    () => mappedData.markers.map((m) => m.position),
    [mappedData.markers]
  );

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft overflow-hidden flex flex-col h-[520px] lg:h-[calc(100vh-205px)] lg:min-h-[540px] lg:sticky lg:top-24">
      {/* Minimap Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-ocean-500" />
            <h3 className="font-heading font-semibold text-sm text-slate-900 dark:text-white">
              {t.minimap.title}
            </h3>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.minimap.stopsCount(mappedData.markers.length)}
            {mappedData.totalDistanceKm > 0
              ? ` · ${mappedData.totalDistanceKm.toFixed(1)} km`
              : ''}
          </span>
        </div>

        {/* Day Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-0.5">
          <button
            onClick={() => onSelectDayFilter('all')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
              selectedDayId === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3 h-3" /> {t.minimap.allDays}
          </button>
          {days.map((day, idx) => {
            const color = DAY_COLORS[idx % DAY_COLORS.length];
            const active = selectedDayId === day.id;
            return (
              <button
                key={day.id}
                onClick={() => onSelectDayFilter(day.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all border ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                style={active ? { backgroundColor: color } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? '#fff' : color }}
                />
                {day.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Leaflet Canvas */}
      <div className="flex-1 relative">
        <MapContainer
          center={fallbackCenter}
          zoom={12}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapAutoFit
            positions={allPositions}
            focusedPos={focusedPos}
            fallbackCenter={fallbackCenter}
          />

          {mappedData.polylines.map((line) => (
            <Polyline
              key={line.dayId}
              positions={line.positions}
              pathOptions={{
                color: line.color,
                weight: 3.5,
                opacity: 0.78,
                dashArray: '6, 8',
              }}
            />
          ))}

          {mappedData.markers.map((marker) => {
            const isFocused = marker.activityId === focusedActivityId;
            return (
              <Marker
                key={marker.activityId}
                position={marker.position}
                icon={createNumberedPin(marker.order, marker.color, isFocused)}
                eventHandlers={{
                  click: () => onSelectActivity(marker.activityId, marker.dayId),
                }}
              >
                <Popup>
                  <div className="p-3 bg-white text-slate-900">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded text-white"
                        style={{ backgroundColor: marker.color }}
                      >
                        {marker.dayLabel} · #{marker.order}
                      </span>
                      <span className="text-[10px] text-slate-500">{getCategoryLabel(marker.category)}</span>
                    </div>
                    <div className="font-heading font-bold text-sm text-slate-900">
                      {marker.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{marker.time}</div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {mappedData.markers.length === 0 && (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[400] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 shadow-sm text-center">
            {t.minimap.emptyHint}
          </div>
        )}
      </div>
    </div>
  );
};
