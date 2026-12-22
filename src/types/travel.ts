export interface Destination {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  iataCode: string;
  airportName: string;
  position: [number, number]; // [lat, lng]
  timezone: string;
  description: string;
  imageUrl: string;
  currencyCode: string;
  region: string;
  source?: 'curated' | 'live';
}

export type SpotCategory =
  | 'Landmark'
  | 'Museum'
  | 'Nature'
  | 'Culture'
  | 'Food'
  | 'Shopping'
  | 'Neighborhood'
  | 'Other';

export interface TravelSpot {
  id: string;
  name: string;
  cityId: string;
  position: [number, number]; // [lat, lng]
  description: string;
  imageUrl?: string;
  category: SpotCategory;
  suggestedDurationMin: number;
  wikiTitle?: string;
  source?: 'curated' | 'wikipedia' | 'overpass' | 'custom';
}

export interface WeatherForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipitationProb: number;
}

export interface WeatherData {
  currentTemp: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  daily: WeatherForecastDay[];
  updatedAt: string;
  isLive: boolean;
}

export interface CountryInfo {
  name: string;
  capital: string;
  region: string;
  languages: string[];
  currencyCode: string;
  currencyName: string;
  currencySymbol: string;
  exchangeRateToUsd?: number;
  flagUrl?: string;
  flagEmoji?: string;
  population?: number;
  timezone?: string;
  isLive: boolean;
}

export interface FlightDetails {
  flightNumber: string;
  airline: string;
  departureAirport: string; // e.g., HKG
  arrivalAirport: string;   // e.g., HND
  departureCity: string;
  arrivalCity: string;
  departureDate: string;    // YYYY-MM-DD
  departureTime: string;    // HH:mm
  arrivalTime: string;      // HH:mm
  durationMinutes: number;
  priceUsd: number;
  isManual?: boolean;
  distanceKm?: number;
}

export interface FlightOption {
  id: string;
  flightNumber: string;
  airline: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  stops: number;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business';
  priceUsd: number;
  distanceKm: number;
}

export interface ScheduledActivity {
  id: string;
  title: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  durationMin: number;
  location: string;
  category: SpotCategory;
  notes?: string;
  position?: [number, number];
  spotId?: string;
  imageUrl?: string;
}

export interface DayPlan {
  id: string;
  date: string; // YYYY-MM-DD
  label: string; // e.g. Day 1
  activities: ScheduledActivity[];
}

export interface CostItem {
  id: string;
  name: string;
  cost: number;
}

export interface CostSummaryData {
  flights: CostItem[];
  accommodation: CostItem[];
  activities: CostItem[];
  food: CostItem[];
  transportation: CostItem[];
}

export interface TripPlan {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  destination: Destination | null;
  shortlist: TravelSpot[];
  flights: {
    arrival: FlightDetails | null;
    departure: FlightDetails | null;
  };
  days: DayPlan[];
  costs: CostSummaryData;
}

export type WorkspaceStage = 'destination' | 'flights' | 'schedule' | 'costs';
