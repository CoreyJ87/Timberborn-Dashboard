import { ConnectionStatus } from "./ConnectionStatus";
import { TimeCard } from "./TimeCard";
import { WeatherCard } from "./WeatherCard";
import { WaterCard } from "./WaterCard";
import { ResourcesCard } from "./ResourcesCard";
import { PowerCard } from "./PowerCard";
import { DistrictsCard } from "./DistrictsCard";
import { PopulationCard } from "./PopulationCard";
import { WellbeingCard } from "./WellbeingCard";
import { LeversCard } from "./LeversCard";
import { AutomationCard } from "./AutomationCard";
import { StatisticsCard } from "./StatisticsCard";
import { useMisc } from "@/hooks/use-api";

export function Dashboard({ onOpenAutomation }: { onOpenAutomation: () => void }) {
  const { data: misc } = useMisc();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold tracking-tight">Timberborn Dashboard</h1>
            {misc && (
              <span className="text-xs text-muted-foreground">
                v{misc.GameVersion.Full}
              </span>
            )}
          </div>
          <ConnectionStatus />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TimeCard />
          <WeatherCard />
          <PowerCard />
          <WaterCard />
          <DistrictsCard />
          <PopulationCard />
          <WellbeingCard />
          <LeversCard />
          <AutomationCard onOpenFlow={onOpenAutomation} />
          <StatisticsCard />
          <ResourcesCard />
        </div>
      </main>
    </div>
  );
}
