import { useWellbeing, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart } from "lucide-react";
import type { HttpNeedSummary } from "@/types/api";

function formatNeedName(id: string): string {
  return id.replace(/([A-Z])/g, " $1").trim();
}

function NeedRow({ need }: { need: HttpNeedSummary }) {
  const pct = need.TotalCount > 0 ? (need.SatisfiedCount / need.TotalCount) * 100 : 0;
  const contrib = need.AvgWellbeingContribution;
  const active = need.Enabled && need.SatisfiedCount > 0;

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`w-36 truncate text-xs ${active ? "text-foreground" : "text-muted-foreground"}`}>
        {formatNeedName(need.Id)}
      </span>
      <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            pct > 80
              ? "bg-emerald-500"
              : pct > 50
              ? "bg-lime-500"
              : pct > 20
              ? "bg-yellow-500"
              : pct > 0
              ? "bg-orange-500"
              : "bg-secondary"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums w-14 text-right">
        {need.SatisfiedCount}/{need.TotalCount}
      </span>
      <span
        className={`text-xs font-medium tabular-nums w-10 text-right ${
          contrib >= 1.0
            ? "text-emerald-400"
            : contrib > 0
            ? "text-lime-400"
            : "text-muted-foreground"
        }`}
      >
        {contrib > 0 ? `+${contrib.toFixed(1)}` : "0.0"}
      </span>
    </div>
  );
}

export function WellbeingCard() {
  const connected = useConnected();
  const { data, isLoading, isError } = useWellbeing();

  if (!connected || isError || isLoading || !data) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Heart className="h-4 w-4" /> Well-being
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            {!connected ? "Game Offline" : isError ? "Rebuild the mod with the new wellbeing endpoint to see this data" : "Loading..."}
          </p>
        </CardContent>
      </Card>
    );
  }

  const activeNeeds = data.Needs.filter((n) => n.Enabled && n.SatisfiedCount > 0);
  const inactiveNeeds = data.Needs.filter((n) => !n.Enabled || n.SatisfiedCount === 0);

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Heart className="h-4 w-4 text-rose-400" /> Population Well-being
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {data.PopulationCount} beavers
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-2">
          <span className="text-muted-foreground text-sm">Average well-being:</span>
          <span className="text-3xl font-bold">{Math.round(data.AverageWellbeing)}</span>
        </div>

        {activeNeeds.length > 0 && (
          <div className="space-y-1.5">
            {activeNeeds.map((need) => (
              <NeedRow key={need.Id} need={need} />
            ))}
          </div>
        )}

        {inactiveNeeds.length > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">
              Not yet active ({inactiveNeeds.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {inactiveNeeds.map((need) => (
                <span
                  key={need.Id}
                  className="text-xs px-2 py-0.5 rounded-md bg-secondary text-muted-foreground"
                >
                  {formatNeedName(need.Id)}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
