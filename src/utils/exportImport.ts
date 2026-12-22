import { TripPlan } from '../types/travel';

export function exportPlanAsJson(plan: TripPlan) {
  const safeName = plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'trip-plan';
  const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importPlanFromJsonFile(file: File): Promise<TripPlan> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.title || !Array.isArray(parsed.days)) {
          reject(new Error('Invalid TravelPlanner JSON file.'));
          return;
        }
        const now = new Date().toISOString();
        const normalized: TripPlan = {
          id: `imported-${Date.now()}`,
          title: String(parsed.title),
          createdAt: parsed.createdAt || now,
          updatedAt: now,
          destination: parsed.destination || null,
          shortlist: Array.isArray(parsed.shortlist) ? parsed.shortlist : [],
          flights: {
            arrival: parsed.flights?.arrival || null,
            departure: parsed.flights?.departure || null,
          },
          days: parsed.days,
          costs: parsed.costs || {
            flights: [],
            accommodation: [],
            activities: [],
            food: [],
            transportation: [],
          },
        };
        resolve(normalized);
      } catch {
        reject(new Error('Could not parse JSON file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}

export function triggerPrintItinerary() {
  window.print();
}
