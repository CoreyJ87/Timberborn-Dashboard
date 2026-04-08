import { usePower, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

export function PowerCard() {
  const connected = useConnected();
  const { data, isLoading } = usePower();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Zap className="h-4 w-4" /> Power
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  const totalSupply = data.Grids.reduce((s, g) => s + g.CurrentPowerSupply, 0);
  const totalDemand = data.Grids.reduce((s, g) => s + g.CurrentPowerDemand, 0);
  const usage = totalSupply > 0 ? (totalDemand / totalSupply) * 100 : 0;
  const surplus = totalSupply - totalDemand;
  const activeNodes = data.Grids.flatMap((g) => g.Nodes).filter((n) => n.IsActive);
  const generators = activeNodes.filter((n) => n.PowerOutput > 0);
  const consumers = activeNodes.filter((n) => n.PowerInput > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Zap className="h-4 w-4 text-yellow-400" /> Power
          {surplus < 0 && (
            <Badge variant="destructive" className="ml-auto text-xs">Deficit</Badge>
          )}
          {surplus >= 0 && totalSupply > 0 && (
            <Badge className="ml-auto bg-emerald-600 text-xs">
              +{surplus} hp surplus
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold tabular-nums">{totalDemand}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-xl text-muted-foreground tabular-nums">{totalSupply} hp</span>
        </div>

        <div>
          <Progress
            value={Math.min(usage, 100)}
            className={`h-2 ${usage > 100 ? "[&>div]:bg-red-500" : "[&>div]:bg-yellow-500"}`}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {Math.round(usage)}% capacity used
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Generators</p>
            <p className="font-medium">{generators.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Consumers</p>
            <p className="font-medium">{consumers.length}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
