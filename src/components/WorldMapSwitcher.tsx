import React, { useEffect, useMemo, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { Globe2, Map as MapIcon } from 'lucide-react';
import { Destination } from '../types/travel';
import { CURATED_DESTINATIONS } from '../data/curatedWorld';
import { useLanguage } from '../i18n/LanguageContext';

interface WorldMapSwitcherProps {
  selectedDestination: Destination | null;
  onSelectDestination: (dest: Destination) => void;
}

class GlobeErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const MapFlyController: React.FC<{ center: [number, number]; zoom: number }> = ({
  center,
  zoom,
}) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.9 });
  }, [center[0], center[1], zoom, map]);
  return null;
};

export const WorldMapSwitcher: React.FC<WorldMapSwitcherProps> = ({
  selectedDestination,
  onSelectDestination,
}) => {
  const { t } = useLanguage();
  // Default to crisp 2D Leaflet map (always fast, zero WebGL issues), with instant 3D Globe toggle
  const [mode, setMode] = useState<'2d' | '3d'>('2d');
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<any>(null);
  const [size, setSize] = useState({ width: 700, height: 340 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setSize({
          width: Math.max(300, Math.floor(entry.contentRect.width)),
          height: 340,
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (mode === '3d' && globeRef.current) {
      try {
        globeRef.current.controls().autoRotate = !selectedDestination;
        globeRef.current.controls().autoRotateSpeed = 0.45;
        if (selectedDestination) {
          globeRef.current.pointOfView(
            {
              lat: selectedDestination.position[0],
              lng: selectedDestination.position[1],
              altitude: 1.65,
            },
            900
          );
        }
      } catch {
        // ignore WebGL control errors
      }
    }
  }, [mode, selectedDestination]);

  const points = useMemo(() => {
    const base = CURATED_DESTINATIONS.map((d) => ({
      ...d,
      lat: d.position[0],
      lng: d.position[1],
      isSelected: selectedDestination?.id === d.id,
    }));
    if (
      selectedDestination &&
      !base.some((b) => b.id === selectedDestination.id)
    ) {
      base.push({
        ...selectedDestination,
        lat: selectedDestination.position[0],
        lng: selectedDestination.position[1],
        isSelected: true,
      });
    }
    return base;
  }, [selectedDestination]);

  const mapCenter: [number, number] = selectedDestination
    ? selectedDestination.position
    : [22, 18];
  const mapZoom = selectedDestination ? 4 : 2;

  const render2DMap = () => (
    <MapContainer
      center={mapCenter}
      zoom={mapZoom}
      scrollWheelZoom={true}
      className="w-full h-[340px]"
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapFlyController center={mapCenter} zoom={mapZoom} />
      {points.map((pt) => (
        <CircleMarker
          key={pt.id}
          center={pt.position}
          radius={pt.isSelected ? 9 : 6}
          pathOptions={{
            color: pt.isSelected ? '#E11D48' : '#0284C7',
            fillColor: pt.isSelected ? '#F43F5E' : '#38BDF8',
            fillOpacity: pt.isSelected ? 0.95 : 0.8,
            weight: pt.isSelected ? 3 : 2,
          }}
          eventHandlers={{
            click: () => onSelectDestination(pt),
          }}
        >
          <Tooltip direction="top" offset={[0, -6]} opacity={0.95}>
            <span className="font-semibold">{pt.name}</span> ({pt.country})
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-soft"
    >
      {/* Switcher Toggle */}
      <div className="absolute top-3 right-3 z-[400] flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-sm">
        <button
          type="button"
          id="btn-view-2d-map"
          onClick={() => setMode('2d')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            mode === '2d'
              ? 'bg-ocean-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          {t.worldMap.view2d}
        </button>
        <button
          type="button"
          id="btn-view-3d-globe"
          onClick={() => setMode('3d')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            mode === '3d'
              ? 'bg-ocean-600 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Globe2 className="w-3.5 h-3.5" />
          {t.worldMap.view3d}
        </button>
      </div>

      {/* Selected pill */}
      {selectedDestination && (
        <div className="absolute bottom-3 left-3 z-[400] px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-medium text-slate-800 dark:text-slate-100">
          {t.worldMap.selectedPrefix} <span className="font-semibold text-ocean-600 dark:text-ocean-400">{selectedDestination.name}</span>, {selectedDestination.country}
        </div>
      )}

      {mode === '2d' ? (
        render2DMap()
      ) : (
        <GlobeErrorBoundary fallback={render2DMap()}>
          <div className="w-full h-[340px] bg-slate-950 flex items-center justify-center">
            <Globe
              ref={globeRef}
              width={size.width}
              height={340}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              backgroundColor="#020617"
              atmosphereColor="#38BDF8"
              atmosphereAltitude={0.14}
              pointsData={points}
              pointLat="lat"
              pointLng="lng"
              pointColor={(d: any) => (d.isSelected ? '#F43F5E' : '#38BDF8')}
              pointAltitude={(d: any) => (d.isSelected ? 0.12 : 0.05)}
              pointRadius={(d: any) => (d.isSelected ? 0.9 : 0.55)}
              onPointClick={(d: any) => {
                if (d) onSelectDestination(d as Destination);
              }}
              labelsData={points}
              labelLat="lat"
              labelLng="lng"
              labelText="name"
              labelSize={1.3}
              labelDotRadius={0.4}
              labelColor={() => 'rgba(255,255,255,0.92)'}
              onLabelClick={(d: any) => {
                if (d) onSelectDestination(d as Destination);
              }}
            />
          </div>
        </GlobeErrorBoundary>
      )}
    </div>
  );
};
