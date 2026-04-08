import { useWater, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Gauge } from "lucide-react";

export function WaterCard() {
  const connected = useConnected();
  const { data, isLoading } = useWater();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Droplets className="h-4 w-4" /> Water
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  const hasGauges = data.StreamGauges.length > 0;
  const hasSensors = (data.DepthSensors?.length ?? 0) > 0;

  if (!hasGauges && !hasSensors) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Droplets className="h-4 w-4 text-blue-400" /> Water
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No stream gauges or depth sensors placed</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Droplets className="h-4 w-4 text-blue-400" /> Water
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasGauges && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium uppercase tracking-wider">
              <Gauge className="h-3 w-3" />
              Stream Gauges ({data.StreamGauges.length})
            </div>
            {data.StreamGauges.map((gauge) => {
              const pct = gauge.HighestWaterLevel > 0
                ? Math.min((gauge.WaterLevel / gauge.HighestWaterLevel) * 100, 100)
                : 0;
              return (
                <div key={gauge.EntityId} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate mr-2">
                      {gauge.Name ?? "Stream Gauge"}
                    </span>
                    <span className="font-medium tabular-nums">{gauge.WaterLevel.toFixed(2)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0</span>
                    <span>Peak: {gauge.HighestWaterLevel.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {hasSensors && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium uppercase tracking-wider">
              <Droplets className="h-3 w-3" />
              Depth Sensors ({data.DepthSensors.length})
            </div>
            {data.DepthSensors.map((sensor) => (
              <div key={sensor.EntityId} className="flex items-center justify-between text-sm gap-2">
                <span className="text-muted-foreground truncate">
                  {sensor.Name ?? "Depth Sensor"}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {sensor.CurrentDepth != null && (
                    <span className="font-medium tabular-nums">
                      {sensor.CurrentDepth.toFixed(2)}
                    </span>
                  )}
                  {sensor.Threshold != null && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      / {sensor.Threshold.toFixed(1)}
                    </span>
                  )}
                  <Badge variant={sensor.IsActive ? "default" : "secondary"} className="text-xs">
                    {sensor.IsActive ? "ON" : "OFF"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
