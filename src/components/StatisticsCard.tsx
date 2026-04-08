import { useStatistics, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3, Baby, Skull, Bot, Bone, Calendar, Bomb, Paintbrush, TreePine, Droplets,
} from "lucide-react";
import type { ComponentType } from "react";

const STAT_META: Record<string, { icon: ComponentType<{ className?: string }>; label: string }> = {
  BeaversBorn:      { icon: Baby,       label: "Beavers Born" },
  BeaversExploded:  { icon: Skull,      label: "Beavers Exploded" },
  BotsManufactured: { icon: Bot,        label: "Bots Manufactured" },
  ChippedTeeth:     { icon: Bone,       label: "Teeth Chipped" },
  DaysPassed:       { icon: Calendar,   label: "Days Passed" },
  DynamiteDetonated:{ icon: Bomb,       label: "Dynamite Detonated" },
  TailsPainted:     { icon: Paintbrush, label: "Tails Painted" },
  TreesCut:         { icon: TreePine,   label: "Trees Cut" },
  WaterConsumed:    { icon: Droplets,   label: "Water Consumed" },
};

export function StatisticsCard() {
  const connected = useConnected();
  const { data, isLoading } = useStatistics();

  if (!connected || isLoading || !data) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <BarChart3 className="h-4 w-4" /> Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <BarChart3 className="h-4 w-4 text-indigo-400" /> Settlement Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {data.Statistics.map((stat) => {
            const meta = STAT_META[stat.Id];
            const Icon = meta?.icon ?? BarChart3;
            const label = meta?.label ?? stat.Id.replace(/([A-Z])/g, " $1").trim();

            return (
              <div
                key={stat.Id}
                className="flex items-center gap-3 rounded-md border border-border px-3 py-2.5"
              >
                <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground truncate">{label}</p>
                  <p className="text-lg font-bold tabular-nums">{stat.Value.toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
