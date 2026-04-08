import { usePopulation, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

function formatBonusName(id: string): string {
  return id
    .replace(/Bonus$/, "")
    .replace(/([A-Z])/g, " $1")
    .trim();
}

export function PopulationCard() {
  const connected = useConnected();
  const { data, isLoading } = usePopulation();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Users className="h-4 w-4" /> Population
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  const total = data.Adult.length + data.Child.length + data.Bot.length;

  const bonusAgg: Record<string, { sum: number; count: number }> = {};
  for (const a of data.Adult) {
    for (const bonus of a.Bonuses) {
      const name = bonus.Item1;
      const val = bonus.Item2;
      if (!bonusAgg[name]) bonusAgg[name] = { sum: 0, count: 0 };
      bonusAgg[name].sum += val;
      bonusAgg[name].count++;
    }
  }

  const bonuses = Object.entries(bonusAgg)
    .map(([name, s]) => ({
      name,
      avg: s.count > 0 ? s.sum / s.count : 0,
    }))
    .sort((a, b) => b.avg - a.avg);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Users className="h-4 w-4 text-emerald-400" /> Population
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {total} total
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold">{data.Adult.length}</p>
            <p className="text-xs text-muted-foreground">Adults</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{data.Child.length}</p>
            <p className="text-xs text-muted-foreground">Children</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{data.Bot.length}</p>
            <p className="text-xs text-muted-foreground">Bots</p>
          </div>
        </div>

        {bonuses.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-2">Avg Bonus Contributions</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {bonuses.map((b) => (
                <div key={b.name} className="flex justify-between text-xs py-0.5">
                  <span className={b.avg > 0 ? "text-foreground" : "text-muted-foreground"}>
                    {formatBonusName(b.name)}
                  </span>
                  <span
                    className={`font-medium tabular-nums ${
                      b.avg > 0.6
                        ? "text-emerald-400"
                        : b.avg > 0.3
                        ? "text-yellow-400"
                        : b.avg > 0
                        ? "text-red-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    {b.avg > 0 ? `+${b.avg.toFixed(1)}` : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
