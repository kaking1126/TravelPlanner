import React from 'react';
import {
  Plane,
  Hotel,
  Ticket,
  Utensils,
  TrainFront,
  Wallet,
} from 'lucide-react';
import { CostSummaryData } from '../types/travel';

interface CostSummaryProps {
  costs: CostSummaryData;
}

const SECTIONS: {
  key: keyof CostSummaryData;
  title: string;
  icon: React.FC<{ className?: string }>;
  colorClass: string;
}[] = [
  { key: 'flights', title: 'Flights', icon: Plane, colorClass: 'text-ocean-500' },
  { key: 'accommodation', title: 'Accommodation', icon: Hotel, colorClass: 'text-indigo-500' },
  { key: 'activities', title: 'Activities & Tickets', icon: Ticket, colorClass: 'text-rose-500' },
  { key: 'food', title: 'Food & Dining', icon: Utensils, colorClass: 'text-amber-500' },
  { key: 'transportation', title: 'Local Transportation', icon: TrainFront, colorClass: 'text-emerald-500' },
];

export const CostSummary: React.FC<CostSummaryProps> = ({ costs }) => {
  const grandTotal = SECTIONS.reduce(
    (sum, sec) =>
      sum + costs[sec.key].reduce((s, item) => s + (item.cost || 0), 0),
    0
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-ocean-500" />
            Cost Summary
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Simple estimated trip budget overview (USD, static reference summary).
          </p>
        </div>

        <div className="rounded-2xl bg-ocean-600 text-white px-5 py-3 shadow-sm">
          <div className="text-[11px] uppercase tracking-wider text-ocean-100 font-semibold">
            Estimated Total
          </div>
          <div className="font-heading text-2xl font-bold">
            ${grandTotal.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SECTIONS.map(({ key, title, icon: Icon, colorClass }) => {
          const items = costs[key];
          const subtotal = items.reduce((s, i) => s + (i.cost || 0), 0);

          return (
            <div
              key={key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-soft flex flex-col justify-start gap-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-5 h-5 ${colorClass}`} />
                  <h3 className="font-heading font-semibold text-base text-slate-900 dark:text-white">
                    {title}
                  </h3>
                </div>
                <span className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  ${subtotal.toLocaleString()}
                </span>
              </div>

              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300"
                  >
                    <span>{item.name}</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      ${item.cost.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
