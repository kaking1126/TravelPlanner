import React, { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Plus,
  Check,
  CloudSun,
  Wind,
  Droplets,
  Coins,
  Languages,
  Clock,
  ArrowRight,
  Loader2,
  X,
  Wifi,
  WifiOff,
  Compass,
} from 'lucide-react';
import {
  CountryInfo,
  Destination,
  SpotCategory,
  TravelSpot,
  WeatherData,
} from '../types/travel';
import { CURATED_DESTINATIONS, FALLBACK_GRADIENTS } from '../data/curatedWorld';
import {
  fetchCountryAndCurrency,
  fetchDestinationWeather,
  fetchTouristSpotsForCity,
  getWeatherMeta,
  searchGlobalDestinations,
} from '../services/travelApi';
import { WorldMapSwitcher } from './WorldMapSwitcher';
import { useLanguage } from '../i18n/LanguageContext';

interface DestinationExplorerProps {
  destination: Destination | null;
  shortlist: TravelSpot[];
  onSelectDestination: (dest: Destination) => void;
  onToggleShortlist: (spot: TravelSpot) => void;
  onNextStage: () => void;
}

const CATEGORIES: ('All' | SpotCategory)[] = [
  'All',
  'Landmark',
  'Culture',
  'Museum',
  'Nature',
  'Food',
  'Neighborhood',
  'Shopping',
];

export const DestinationExplorer: React.FC<DestinationExplorerProps> = ({
  destination,
  shortlist,
  onSelectDestination,
  onToggleShortlist,
  onNextStage,
}) => {
  const { t, dateLocale, getCategoryLabel } = useLanguage();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Destination[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [countryInfo, setCountryInfo] = useState<CountryInfo | null>(null);
  const [spots, setSpots] = useState<TravelSpot[]>([]);
  const [spotsLive, setSpotsLive] = useState(false);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'All' | SpotCategory>('All');

  // Debounced global search (Nominatim + Curated)
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      const res = await searchGlobalDestinations(trimmed);
      setSearchResults(res);
      setSearching(false);
    }, 320);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch live weather, country/FX, and popular tourist spots whenever destination changes
  useEffect(() => {
    if (!destination) {
      setWeather(null);
      setCountryInfo(null);
      setSpots([]);
      return;
    }
    let cancelled = false;
    setLoadingInfo(true);
    setActiveCategory('All');

    Promise.all([
      fetchDestinationWeather(destination.position[0], destination.position[1]),
      fetchCountryAndCurrency(destination),
      fetchTouristSpotsForCity(destination),
    ]).then(([w, c, s]) => {
      if (cancelled) return;
      setWeather(w);
      setCountryInfo(c);
      setSpots(s.spots);
      setSpotsLive(s.isLive);
      setLoadingInfo(false);
    });

    return () => {
      cancelled = true;
    };
  }, [destination?.id]);

  const filteredSpots =
    activeCategory === 'All'
      ? spots
      : spots.filter((s) => s.category === activeCategory);

  const shortlistIds = new Set(shortlist.map((s) => s.id));
  const weatherMeta = weather ? getWeatherMeta(weather.weatherCode) : null;

  const handlePickCity = (city: Destination) => {
    onSelectDestination(city);
    setQuery('');
    setShowResults(false);
  };

  return (
    <div className="space-y-6">
      {/* Search + Map Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Global Search */}
          <div className="relative">
            <label htmlFor="input-destination-search" className="sr-only">
              {t.explorer.searchAria}
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                id="input-destination-search"
                type="text"
                value={query}
                onFocus={() => setShowResults(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowResults(true);
                }}
                placeholder={t.explorer.searchPlaceholder}
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-ocean-500"
              />
              {searching ? (
                <Loader2 className="w-4 h-4 text-ocean-500 animate-spin absolute right-3.5" />
              ) : query ? (
                <button
                  onClick={() => {
                    setQuery('');
                    setShowResults(false);
                  }}
                  className="absolute right-3 p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>

            {showResults && query.trim().length > 0 && (
              <div className="absolute z-[500] mt-2 w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden max-h-72 overflow-y-auto thin-scroll">
                {searchResults.length === 0 && !searching ? (
                  <div className="p-4 text-sm text-slate-500 text-center">
                    {t.explorer.noResults}
                  </div>
                ) : (
                  searchResults.map((city) => (
                    <button
                      key={city.id}
                      onClick={() => handlePickCity(city)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-ocean-50 dark:hover:bg-slate-800 transition-colors border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-ocean-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {city.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {city.country} {city.source === 'live' ? `· ${t.explorer.liveSearch}` : `· ${city.iataCode}`}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                        {city.iataCode}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Popular Hub Chips */}
          <div className="flex flex-wrap gap-1.5">
            {CURATED_DESTINATIONS.map((hub) => {
              const active = destination?.id === hub.id;
              return (
                <button
                  key={hub.id}
                  onClick={() => handlePickCity(hub)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                    active
                      ? 'bg-ocean-600 text-white border-ocean-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-ocean-400'
                  }`}
                >
                  {hub.name}
                </button>
              );
            })}
          </div>

          {/* Destination Live Info Card */}
          {destination ? (
            <div className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
                      {destination.name}
                    </h2>
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-ocean-50 dark:bg-ocean-900/40 text-ocean-700 dark:text-ocean-300">
                      {destination.iataCode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                    {countryInfo?.flagEmoji && <span>{countryInfo.flagEmoji}</span>}
                    <span>{countryInfo?.name || destination.country}</span>
                    <span>•</span>
                    <span>{countryInfo?.region || destination.region}</span>
                  </p>
                </div>

                {weather && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      weather.isLive
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {weather.isLive ? (
                      <>
                        <Wifi className="w-3 h-3" /> {t.explorer.live}
                      </>
                    ) : (
                      <>
                        <WifiOff className="w-3 h-3" /> {t.explorer.estimate}
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                {destination.description}
              </p>

              {/* Weather & Forecast */}
              {weather && weatherMeta && (
                <div className="rounded-xl bg-ocean-50/70 dark:bg-slate-800/70 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{weatherMeta.emoji}</span>
                      <div>
                        <div className="font-heading font-bold text-lg text-slate-900 dark:text-white leading-none">
                          {weather.currentTemp}°C
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {weatherMeta.label}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5 text-ocean-500" />
                        {weather.windSpeed} km/h
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-ocean-500" />
                        {weather.humidity}%
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-ocean-200/60 dark:border-slate-700">
                    {weather.daily.slice(0, 5).map((day) => {
                      const m = getWeatherMeta(day.weatherCode);
                      const label = new Date(`${day.date}T12:00:00`).toLocaleDateString(dateLocale, {
                        weekday: 'short',
                      });
                      return (
                        <div key={day.date} className="text-center">
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {label}
                          </div>
                          <div className="text-base leading-tight my-0.5">{m.emoji}</div>
                          <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                            {day.tempMax}°{' '}
                            <span className="text-slate-400 font-normal">{day.tempMin}°</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Country Facts & Exchange Rate */}
              {countryInfo && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Coins className="w-3 h-3 text-ocean-500" /> {t.explorer.currency}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                      {countryInfo.currencyCode} ({countryInfo.currencySymbol})
                    </div>
                    {countryInfo.exchangeRateToUsd && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        1 USD ≈ {countryInfo.exchangeRateToUsd.toFixed(2)} {countryInfo.currencyCode}
                      </div>
                    )}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Languages className="w-3 h-3 text-ocean-500" /> {t.explorer.language}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                      {countryInfo.languages[0] || t.explorer.local}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock className="w-3 h-3 text-ocean-500" /> {t.explorer.timezone}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                      {countryInfo.timezone?.replace(/^[^/]+\//, '') || destination.timezone}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-6 flex flex-col items-center justify-center text-center gap-2">
              <Compass className="w-8 h-8 text-ocean-400" />
              <div className="font-heading font-semibold text-slate-800 dark:text-slate-200">
                {t.explorer.chooseDestTitle}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                {t.explorer.chooseDestDesc}
              </p>
            </div>
          )}
        </div>

        {/* Interactive 2D/3D Map Switcher */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <WorldMapSwitcher
            selectedDestination={destination}
            onSelectDestination={handlePickCity}
          />
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span className="inline-flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-ocean-500" />
              {t.explorer.poweredBy}
            </span>
            <button
              onClick={onNextStage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-ocean-600 hover:bg-ocean-700 text-white shadow-sm transition-colors"
            >
              {t.explorer.continueToFlights}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Popular Tourist Spot Suggestions */}
      {destination && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {t.explorer.popularSpotsIn(destination.name)}
                {spotsLive && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-ocean-50 dark:bg-ocean-900/40 text-ocean-700 dark:text-ocean-300">
                    {t.explorer.enrichedWiki}
                  </span>
                )}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.explorer.shortlistHint}
              </p>
            </div>

            <div className="text-xs font-semibold text-ocean-700 dark:text-ocean-300 bg-ocean-50 dark:bg-ocean-950/60 border border-ocean-200/70 dark:border-ocean-800 px-3 py-1.5 rounded-full self-start sm:self-auto">
              {t.explorer.shortlistedCount(shortlist.length)}
            </div>
          </div>

          {/* Category filter pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 thin-scroll">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          {loadingInfo ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-60 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse"
                />
              ))}
            </div>
          ) : filteredSpots.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.explorer.noSpotsInCategory}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredSpots.map((spot) => {
                const isAdded = shortlistIds.has(spot.id);
                const grad =
                  FALLBACK_GRADIENTS[destination.id] || 'from-ocean-500 to-cyan-500';
                return (
                  <div
                    key={spot.id}
                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-soft flex flex-col group"
                  >
                    <div className={`h-32 relative bg-gradient-to-br ${grad} overflow-hidden`}>
                      {spot.imageUrl ? (
                        <img
                          src={spot.imageUrl}
                          alt={spot.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/80 font-heading text-sm px-3 text-center">
                          {spot.name}
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 text-slate-800 backdrop-blur-sm">
                        {getCategoryLabel(spot.category)}
                      </span>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="font-heading font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                          {spot.name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {spot.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-[11px] text-slate-400">
                          ~{spot.suggestedDurationMin} {t.explorer.minUnit}
                        </span>
                        <button
                          onClick={() => onToggleShortlist(spot)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            isAdded
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-ocean-50 dark:bg-ocean-950/60 text-ocean-700 dark:text-ocean-300 hover:bg-ocean-100 dark:hover:bg-ocean-900/60'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> {t.explorer.added}
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" /> {t.explorer.add}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
