import { useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { PlanDashboard } from './components/PlanDashboard';
import { PlanWorkspace } from './components/PlanWorkspace';
import { useTheme } from './hooks/useTheme';
import { createEmptyPlan, useTripStore } from './hooks/useTripStore';
import { Destination, TripPlan } from './types/travel';
import { exportPlanAsJson, triggerPrintItinerary } from './utils/exportImport';

function App() {
  const { isDark, toggleTheme } = useTheme();
  const { plans, addPlan, updatePlan, deletePlan } = useTripStore();
  const [activePlanId, setActivePlanId] = useState<string | null>(null);

  const activePlan = plans.find((p) => p.id === activePlanId) || null;

  const handleCreatePlan = (title: string, destination: Destination | null = null) => {
    const newPlan = createEmptyPlan(title, destination);
    addPlan(newPlan);
    setActivePlanId(newPlan.id);
  };

  const handleImportPlan = (imported: TripPlan) => {
    addPlan(imported);
    setActivePlanId(imported.id);
  };

  const handleDeletePlan = (id: string) => {
    deletePlan(id);
    if (activePlanId === id) setActivePlanId(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <AppHeader
        activePlan={activePlan}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onBackToDashboard={() => setActivePlanId(null)}
        onExportJson={() => {
          if (activePlan) exportPlanAsJson(activePlan);
        }}
        onPrint={triggerPrintItinerary}
      />

      {activePlan ? (
        <PlanWorkspace plan={activePlan} onUpdatePlan={updatePlan} />
      ) : (
        <PlanDashboard
          plans={plans}
          onCreatePlan={handleCreatePlan}
          onSelectPlan={(plan) => setActivePlanId(plan.id)}
          onDeletePlan={handleDeletePlan}
          onImportPlan={handleImportPlan}
        />
      )}
    </div>
  );
}

export default App;