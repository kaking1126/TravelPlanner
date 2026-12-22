import { useCallback, useEffect, useState } from 'react';
import { CURATED_DESTINATIONS, CURATED_SPOTS, DEFAULT_STATIC_COSTS } from '../data/curatedWorld';
import { Destination, TripPlan } from '../types/travel';

const STORAGE_KEY = 'travelplanner_v2_plans';

function makeStarterPlan(): TripPlan {
  const tokyo = CURATED_DESTINATIONS.find((c) => c.id === 'tokyo')!;
  const spots = CURATED_SPOTS.filter((s) => s.cityId === 'tokyo');
  const today = new Date();
  const addDays = (n: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const d1 = addDays(14);
  const d2 = addDays(15);
  const d3 = addDays(16);

  return {
    id: 'starter-tokyo-trip',
    title: 'Tokyo Spring Escape',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    destination: tokyo,
    shortlist: spots.slice(0, 6),
    flights: {
      arrival: {
        flightNumber: 'CX548',
        airline: 'Cathay Pacific',
        departureAirport: 'HKG',
        arrivalAirport: 'HND',
        departureCity: 'Hong Kong',
        arrivalCity: 'Tokyo',
        departureDate: d1,
        departureTime: '08:45',
        arrivalTime: '13:40',
        durationMinutes: 235,
        priceUsd: 340,
        distanceKm: 2905,
      },
      departure: {
        flightNumber: 'CX549',
        airline: 'Cathay Pacific',
        departureAirport: 'HND',
        arrivalAirport: 'HKG',
        departureCity: 'Tokyo',
        arrivalCity: 'Hong Kong',
        departureDate: d3,
        departureTime: '16:25',
        arrivalTime: '20:30',
        durationMinutes: 285,
        priceUsd: 340,
        distanceKm: 2905,
      },
    },
    days: [
      {
        id: 'day-1',
        date: d1,
        label: 'Day 1',
        activities: [
          {
            id: 'act-1',
            title: 'Sensō-ji Temple',
            startTime: '15:30',
            endTime: '17:00',
            durationMin: 90,
            location: 'Asakusa, Tokyo',
            category: 'Culture',
            notes: 'Walk Nakamise Street for freshly baked melonpan.',
            position: [35.7148, 139.7967],
            spotId: 'tokyo-sensoji',
          },
          {
            id: 'act-2',
            title: 'Tokyo Skytree',
            startTime: '17:30',
            endTime: '19:15',
            durationMin: 105,
            location: 'Sumida, Tokyo',
            category: 'Landmark',
            notes: 'Catch sunset and city lights from the Tembo Deck.',
            position: [35.7101, 139.8107],
            spotId: 'tokyo-skytree',
          },
        ],
      },
      {
        id: 'day-2',
        date: d2,
        label: 'Day 2',
        activities: [
          {
            id: 'act-3',
            title: 'Tsukiji Outer Market',
            startTime: '09:00',
            endTime: '10:30',
            durationMin: 90,
            location: 'Chuo, Tokyo',
            category: 'Food',
            notes: 'Morning sushi breakfast & matcha tasting.',
            position: [35.6655, 139.7708],
            spotId: 'tokyo-tsukiji',
          },
          {
            id: 'act-4',
            title: 'Shinjuku Gyoen Garden',
            startTime: '11:30',
            endTime: '13:00',
            durationMin: 90,
            location: 'Shinjuku, Tokyo',
            category: 'Nature',
            notes: 'Relaxing stroll through the Japanese landscape garden.',
            position: [35.6852, 139.7101],
            spotId: 'tokyo-teamlab',
          },
          {
            id: 'act-5',
            title: 'Meiji Jingu Shrine',
            startTime: '14:00',
            endTime: '15:15',
            durationMin: 75,
            location: 'Shibuya, Tokyo',
            category: 'Culture',
            notes: 'Enter through the giant cypress torii gate.',
            position: [35.6764, 139.6993],
            spotId: 'tokyo-meiji',
          },
          {
            id: 'act-6',
            title: 'Shibuya Crossing',
            startTime: '16:00',
            endTime: '17:30',
            durationMin: 90,
            location: 'Shibuya, Tokyo',
            category: 'Neighborhood',
            notes: 'Sunset views over the world’s busiest crossing.',
            position: [35.6595, 139.7005],
            spotId: 'tokyo-shibuya',
          },
        ],
      },
      {
        id: 'day-3',
        date: d3,
        label: 'Day 3',
        activities: [
          {
            id: 'act-7',
            title: 'Last-minute Souvenirs & Coffee',
            startTime: '10:00',
            endTime: '12:00',
            durationMin: 120,
            location: 'Ginza / Tokyo Station',
            category: 'Shopping',
            notes: 'Pick up gifts before heading to Haneda Airport.',
            position: [35.6812, 139.7671],
          },
        ],
      },
    ],
    costs: DEFAULT_STATIC_COSTS,
  };
}

export function createEmptyPlan(title: string, destination: Destination | null = null): TripPlan {
  const today = new Date();
  const addDays = (n: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const now = new Date().toISOString();
  return {
    id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim() || (destination ? `${destination.name} Trip` : 'New Trip Plan'),
    createdAt: now,
    updatedAt: now,
    destination,
    shortlist: destination ? CURATED_SPOTS.filter((s) => s.cityId === destination.id).slice(0, 4) : [],
    flights: { arrival: null, departure: null },
    days: [
      { id: `day-${Date.now()}-1`, date: addDays(14), label: 'Day 1', activities: [] },
      { id: `day-${Date.now()}-2`, date: addDays(15), label: 'Day 2', activities: [] },
      { id: `day-${Date.now()}-3`, date: addDays(16), label: 'Day 3', activities: [] },
    ],
    costs: {
      flights: DEFAULT_STATIC_COSTS.flights.map((i) => ({ ...i })),
      accommodation: DEFAULT_STATIC_COSTS.accommodation.map((i) => ({ ...i })),
      activities: DEFAULT_STATIC_COSTS.activities.map((i) => ({ ...i })),
      food: DEFAULT_STATIC_COSTS.food.map((i) => ({ ...i })),
      transportation: DEFAULT_STATIC_COSTS.transportation.map((i) => ({ ...i })),
    },
  };
}

export function useTripStore() {
  const [plans, setPlans] = useState<TripPlan[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fall through to starter
    }
    return [makeStarterPlan()];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    } catch {
      // ignore storage quota errors
    }
  }, [plans]);

  const addPlan = useCallback((plan: TripPlan) => {
    setPlans((prev) => [plan, ...prev]);
  }, []);

  const updatePlan = useCallback((updated: TripPlan) => {
    const withTimestamp = { ...updated, updatedAt: new Date().toISOString() };
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? withTimestamp : p)));
  }, []);

  const deletePlan = useCallback((id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { plans, addPlan, updatePlan, deletePlan };
}
