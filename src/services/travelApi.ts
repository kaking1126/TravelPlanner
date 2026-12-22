import {
  CountryInfo,
  Destination,
  FlightOption,
  SpotCategory,
  TravelSpot,
  WeatherData,
} from '../types/travel';
import { CURATED_DESTINATIONS, CURATED_SPOTS } from '../data/curatedWorld';

const FETCH_TIMEOUT_MS = 6500;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function haversineDistanceKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function estimateLegTravel(distanceKm: number): {
  mode: 'Walk' | 'Transit' | 'Drive';
  minutes: number;
  label: string;
} {
  if (distanceKm < 1.6) {
    const mins = Math.max(4, Math.round((distanceKm / 4.5) * 60));
    return { mode: 'Walk', minutes: mins, label: `${distanceKm.toFixed(1)} km · ~${mins} min walk` };
  }
  if (distanceKm < 12) {
    const mins = Math.max(10, Math.round((distanceKm / 24) * 60) + 6);
    return { mode: 'Transit', minutes: mins, label: `${distanceKm.toFixed(1)} km · ~${mins} min transit` };
  }
  const mins = Math.max(20, Math.round((distanceKm / 45) * 60) + 8);
  return { mode: 'Drive', minutes: mins, label: `${distanceKm.toFixed(1)} km · ~${mins} min drive` };
}

export function formatDuration(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function getWeatherMeta(code: number): { label: string; emoji: string } {
  if (code === 0) return { label: 'Clear sky', emoji: '☀️' };
  if (code <= 2) return { label: 'Partly cloudy', emoji: '⛅' };
  if (code === 3) return { label: 'Overcast', emoji: '☁️' };
  if (code === 45 || code === 48) return { label: 'Foggy', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', emoji: '🌦️' };
  if (code >= 61 && code <= 67) return { label: 'Rain', emoji: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Snow', emoji: '❄️' };
  if (code >= 80 && code <= 82) return { label: 'Rain showers', emoji: '🌦️' };
  if (code >= 85 && code <= 86) return { label: 'Snow showers', emoji: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorm', emoji: '⛈️' };
  return { label: 'Mild', emoji: '🌤️' };
}

export async function searchGlobalDestinations(query: string): Promise<Destination[]> {
  const q = query.trim().toLowerCase();
  if (!q) return CURATED_DESTINATIONS;

  const curatedMatches = CURATED_DESTINATIONS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.iataCode.toLowerCase().includes(q)
  );

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      query.trim()
    )}&addressdetails=1&limit=6&featuretype=city`;
    const results = await fetchJsonWithTimeout<any[]>(url, 5500);
    const liveCities: Destination[] = results
      .filter((r) => r.lat && r.lon)
      .map((r) => {
        const name =
          r.name ||
          r.address?.city ||
          r.address?.town ||
          r.address?.village ||
          r.display_name?.split(',')[0] ||
          query;
        const country = r.address?.country || 'World';
        const countryCode = (r.address?.country_code || 'XX').toUpperCase();
        const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${countryCode.toLowerCase()}`;
        return {
          id,
          name,
          country,
          countryCode,
          iataCode: name.slice(0, 3).toUpperCase(),
          airportName: `${name} International Airport`,
          position: [parseFloat(r.lat), parseFloat(r.lon)] as [number, number],
          timezone: 'UTC',
          description: r.display_name || `Explore ${name}, ${country}.`,
          imageUrl: '',
          currencyCode: 'USD',
          region: r.address?.state || country,
          source: 'live' as const,
        };
      });

    // Deduplicate curated + live by city name
    const seen = new Set(curatedMatches.map((c) => `${c.name.toLowerCase()}-${c.countryCode}`));
    const merged = [...curatedMatches];
    for (const lc of liveCities) {
      const key = `${lc.name.toLowerCase()}-${lc.countryCode}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(lc);
      }
    }
    return merged.slice(0, 10);
  } catch {
    return curatedMatches;
  }
}

export async function fetchDestinationWeather(lat: number, lng: number): Promise<WeatherData> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&forecast_days=5&timezone=auto`;
    const data = await fetchJsonWithTimeout<any>(url);
    return {
      currentTemp: Math.round(data.current?.temperature_2m ?? 20),
      weatherCode: data.current?.weather_code ?? 0,
      windSpeed: Math.round(data.current?.wind_speed_10m ?? 10),
      humidity: Math.round(data.current?.relative_humidity_2m ?? 55),
      daily: (data.daily?.time || []).map((date: string, i: number) => ({
        date,
        tempMax: Math.round(data.daily.temperature_2m_max?.[i] ?? 22),
        tempMin: Math.round(data.daily.temperature_2m_min?.[i] ?? 14),
        weatherCode: data.daily.weather_code?.[i] ?? 1,
        precipitationProb: Math.round(data.daily.precipitation_probability_max?.[i] ?? 10),
      })),
      updatedAt: new Date().toISOString(),
      isLive: true,
    };
  } catch {
    // Graceful realistic seasonal fallback
    const baseTemp = Math.abs(lat) < 25 ? 27 : Math.abs(lat) < 42 ? 17 : 11;
    const today = new Date();
    return {
      currentTemp: baseTemp,
      weatherCode: 1,
      windSpeed: 12,
      humidity: 58,
      daily: Array.from({ length: 5 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        return {
          date: d.toISOString().slice(0, 10),
          tempMax: baseTemp + ((i % 3) - 1),
          tempMin: baseTemp - 6 + (i % 2),
          weatherCode: i === 3 ? 61 : i % 2 === 0 ? 1 : 2,
          precipitationProb: i === 3 ? 45 : 15,
        };
      }),
      updatedAt: new Date().toISOString(),
      isLive: false,
    };
  }
}

const CURATED_COUNTRY_META: Record<
  string,
  { language: string; currencySymbol: string; currencyName: string; flagEmoji: string }
> = {
  JP: { language: 'Japanese', currencySymbol: '¥', currencyName: 'Japanese yen', flagEmoji: '🇯🇵' },
  FR: { language: 'French', currencySymbol: '€', currencyName: 'Euro', flagEmoji: '🇫🇷' },
  GB: { language: 'English', currencySymbol: '£', currencyName: 'British pound', flagEmoji: '🇬🇧' },
  US: { language: 'English', currencySymbol: '$', currencyName: 'US dollar', flagEmoji: '🇺🇸' },
  HK: { language: 'Cantonese / English', currencySymbol: 'HK$', currencyName: 'Hong Kong dollar', flagEmoji: '🇭🇰' },
  IT: { language: 'Italian', currencySymbol: '€', currencyName: 'Euro', flagEmoji: '🇮🇹' },
  KR: { language: 'Korean', currencySymbol: '₩', currencyName: 'South Korean won', flagEmoji: '🇰🇷' },
  SG: { language: 'English / Mandarin', currencySymbol: 'S$', currencyName: 'Singapore dollar', flagEmoji: '🇸🇬' },
  TH: { language: 'Thai', currencySymbol: '฿', currencyName: 'Thai baht', flagEmoji: '🇹🇭' },
  ES: { language: 'Spanish', currencySymbol: '€', currencyName: 'Euro', flagEmoji: '🇪🇸' },
  NL: { language: 'Dutch', currencySymbol: '€', currencyName: 'Euro', flagEmoji: '🇳🇱' },
  AU: { language: 'English', currencySymbol: 'A$', currencyName: 'Australian dollar', flagEmoji: '🇦🇺' },
};

async function fetchFxRate(currencyCode: string): Promise<number | undefined> {
  if (!currencyCode) return undefined;
  if (currencyCode === 'USD') return 1;
  try {
    const fx = await fetchJsonWithTimeout<any>(
      `https://api.frankfurter.app/latest?from=USD&to=${currencyCode}`,
      4500
    );
    return fx?.rates?.[currencyCode];
  } catch {
    return undefined;
  }
}

export async function fetchCountryAndCurrency(destination: Destination): Promise<CountryInfo> {
  const meta = CURATED_COUNTRY_META[destination.countryCode];
  const baseCurrency = destination.currencyCode || 'USD';

  const fallback: CountryInfo = {
    name: destination.country,
    capital: destination.name,
    region: destination.region,
    languages: [meta?.language || 'Local language'],
    currencyCode: baseCurrency,
    currencyName: meta?.currencyName || baseCurrency,
    currencySymbol: meta?.currencySymbol || '$',
    exchangeRateToUsd: undefined,
    flagEmoji: meta?.flagEmoji,
    timezone: destination.timezone,
    isLive: false,
  };

  try {
    let countryData: any | null = null;
    if (destination.countryCode && destination.countryCode !== 'XX') {
      const res = await fetchJsonWithTimeout<any[]>(
        `https://restcountries.com/v3.1/alpha/${destination.countryCode}?fields=name,capital,region,languages,currencies,flags,flag,population,timezones`,
        4500
      );
      countryData = Array.isArray(res) ? res[0] : res;
    } else {
      const res = await fetchJsonWithTimeout<any[]>(
        `https://restcountries.com/v3.1/name/${encodeURIComponent(destination.country)}?fields=name,capital,region,languages,currencies,flags,flag,population,timezones`,
        4500
      );
      countryData = Array.isArray(res) ? res[0] : null;
    }

    if (!countryData) {
      const rate = await fetchFxRate(baseCurrency);
      return { ...fallback, exchangeRateToUsd: rate, isLive: rate !== undefined };
    }

    const currencyEntries = Object.entries(countryData.currencies || {}) as [
      string,
      { name?: string; symbol?: string }
    ][];
    const [currencyCode, currencyObj] = currencyEntries[0] || [
      baseCurrency,
      { name: fallback.currencyName, symbol: fallback.currencySymbol },
    ];

    const exchangeRateToUsd = await fetchFxRate(currencyCode);

    return {
      name: countryData.name?.common || destination.country,
      capital: countryData.capital?.[0] || destination.name,
      region: countryData.region || destination.region,
      languages: Object.values(countryData.languages || {}) as string[],
      currencyCode,
      currencyName: currencyObj.name || currencyCode,
      currencySymbol: currencyObj.symbol || fallback.currencySymbol,
      exchangeRateToUsd,
      flagUrl: countryData.flags?.svg || countryData.flags?.png,
      flagEmoji: countryData.flag || fallback.flagEmoji,
      population: countryData.population,
      timezone: countryData.timezones?.[0] || destination.timezone,
      isLive: true,
    };
  } catch {
    const rate = await fetchFxRate(baseCurrency);
    return { ...fallback, exchangeRateToUsd: rate, isLive: rate !== undefined };
  }
}

function inferCategory(title: string, desc: string): SpotCategory {
  const t = `${title} ${desc}`.toLowerCase();
  if (/(museum|gallery|art |louvre|palace of fine)/.test(t)) return 'Museum';
  if (/(park|garden|beach|mountain|lake|forest|nature|island|peak|botanic)/.test(t)) return 'Nature';
  if (/(market|food|restaurant|street|bazaar|café|cafe|ramen|sushi)/.test(t)) return 'Food';
  if (/(temple|shrine|cathedral|church|mosque|abbey|basilica|monastery|palace|castle)/.test(t))
    return 'Culture';
  if (/(shop|mall|arcade|avenue|boutique|district)/.test(t)) return 'Shopping';
  if (/(square|quarter|village|crossing|promenade|street|harbour|harbor)/.test(t))
    return 'Neighborhood';
  return 'Landmark';
}

export async function fetchWikiThumbnail(title: string): Promise<string | undefined> {
  try {
    const data = await fetchJsonWithTimeout<any>(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      4500
    );
    return data?.thumbnail?.source || data?.originalimage?.source;
  } catch {
    return undefined;
  }
}

export async function fetchTouristSpotsForCity(destination: Destination): Promise<{
  spots: TravelSpot[];
  isLive: boolean;
}> {
  const curated = CURATED_SPOTS.filter((s) => s.cityId === destination.id);
  const [lat, lng] = destination.position;

  try {
    // Use Wikipedia Geosearch + page extracts & thumbnails (fast, CORS-friendly, no key)
    const geoUrl =
      `https://en.wikipedia.org/w/api.php?action=query&list=geosearch` +
      `&gscoord=${lat}|${lng}&gsradius=10000&gslimit=16&format=json&origin=*`;
    const geoData = await fetchJsonWithTimeout<any>(geoUrl, 6000);
    const items: any[] = geoData?.query?.geosearch || [];

    const pageIds = items.map((i) => i.pageid).slice(0, 14);
    let pagesMap: Record<string, any> = {};
    if (pageIds.length > 0) {
      const detailUrl =
        `https://en.wikipedia.org/w/api.php?action=query&pageids=${pageIds.join('|')}` +
        `&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=480&exintro=1&explaintext=1&exsentences=2` +
        `&format=json&origin=*`;
      const detailData = await fetchJsonWithTimeout<any>(detailUrl, 6000);
      pagesMap = detailData?.query?.pages || {};
    }

    const liveSpots: TravelSpot[] = items
      .map((item) => {
        const page = pagesMap[String(item.pageid)];
        const title: string = item.title;
        if (
          /station|list of|constituency|election|school|college|university|hospital|district of|ward|expressway|interchange|post office|embassy|company|corporation/i.test(
            title
          ) ||
          !page?.thumbnail?.source
        ) {
          return null;
        }
        const description =
          page?.extract?.trim() || `Notable landmark located near central ${destination.name}.`;
        const imageUrl = page?.thumbnail?.source as string | undefined;
        return {
          id: `wiki-${item.pageid}`,
          cityId: destination.id,
          name: title,
          position: [item.lat, item.lon] as [number, number],
          description,
          imageUrl,
          category: inferCategory(title, description),
          suggestedDurationMin: 75,
          wikiTitle: title,
          source: 'wikipedia' as const,
        };
      })
      .filter(Boolean) as TravelSpot[];

    // Enrich curated spots with Wikipedia thumbnails in background/parallel
    const enrichedCurated = await Promise.all(
      curated.map(async (spot) => {
        if (spot.imageUrl || !spot.wikiTitle) return spot;
        const thumb = await fetchWikiThumbnail(spot.wikiTitle);
        return thumb ? { ...spot, imageUrl: thumb } : spot;
      })
    );

    const existingNames = new Set(enrichedCurated.map((s) => s.name.toLowerCase()));
    const combined = [...enrichedCurated];
    for (const ls of liveSpots) {
      if (!existingNames.has(ls.name.toLowerCase()) && combined.length < 16) {
        existingNames.add(ls.name.toLowerCase());
        combined.push(ls);
      }
    }

    return {
      spots: combined.length > 0 ? combined : curated,
      isLive: liveSpots.length > 0,
    };
  } catch {
    return { spots: curated, isLive: false };
  }
}

export async function fetchCityHeroImage(destination: Destination): Promise<string | undefined> {
  if (destination.imageUrl) return destination.imageUrl;
  return fetchWikiThumbnail(destination.name);
}

// Airport lookup helper for smart route-based flight estimates
export function resolveAirport(query: string): { iata: string; city: string; position: [number, number] } {
  const q = query.trim().toLowerCase();
  const match = CURATED_DESTINATIONS.find(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.iataCode.toLowerCase() === q ||
      d.country.toLowerCase() === q
  );
  if (match) {
    return { iata: match.iataCode, city: match.name, position: match.position };
  }
  const cleanCode = query.trim().replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'HKG';
  return { iata: cleanCode, city: query.trim() || 'Origin', position: [22.3193, 114.1694] };
}

function addMinutesToTime(hhmm: string, minsToAdd: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (((h * 60 + m + minsToAdd) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function generateSmartFlights(
  fromQuery: string,
  toQuery: string,
  date: string
): FlightOption[] {
  const origin = resolveAirport(fromQuery);
  const dest = resolveAirport(toQuery);
  const rawDist = haversineDistanceKm(origin.position, dest.position);
  const distanceKm = Math.max(320, Math.round(rawDist));

  // Realistic cruise speed ~820 km/h + 35m taxi/climb
  const baseDuration = Math.round((distanceKm / 820) * 60 + 35);
  const basePrice = Math.round(Math.max(95, 75 + distanceKm * 0.082));

  const airlines = [
    { name: 'Cathay Pacific', code: 'CX' },
    { name: 'Singapore Airlines', code: 'SQ' },
    { name: 'ANA', code: 'NH' },
    { name: 'British Airways', code: 'BA' },
    { name: 'Air France', code: 'AF' },
    { name: 'United Airlines', code: 'UA' },
  ];

  // Deterministic seed from route + date so results feel stable
  const seed = (origin.iata + dest.iata + date)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const slots = [
    { dep: '08:15', stops: 0, mult: 1.0, extraMin: 0, cabin: 'Economy' as const },
    { dep: '11:40', stops: 0, mult: 1.14, extraMin: 10, cabin: 'Economy' as const },
    { dep: '14:25', stops: distanceKm > 3500 ? 1 : 0, mult: 0.86, extraMin: distanceKm > 3500 ? 135 : 20, cabin: 'Economy' as const },
    { dep: '19:50', stops: 0, mult: 1.65, extraMin: 5, cabin: 'Premium Economy' as const },
  ];

  return slots.map((slot, idx) => {
    const carrier = airlines[(seed + idx * 2) % airlines.length];
    const flightNum = `${carrier.code}${100 + ((seed * 7 + idx * 43) % 880)}`;
    const durationMinutes = baseDuration + slot.extraMin;
    const priceUsd = Math.round((basePrice * slot.mult) / 5) * 5;
    return {
      id: `${origin.iata}-${dest.iata}-${date}-${idx}`,
      flightNumber: flightNum,
      airline: carrier.name,
      departureAirport: origin.iata,
      arrivalAirport: dest.iata,
      departureTime: slot.dep,
      arrivalTime: addMinutesToTime(slot.dep, durationMinutes),
      durationMinutes,
      stops: slot.stops,
      cabinClass: slot.cabin,
      priceUsd,
      distanceKm,
    };
  });
}
