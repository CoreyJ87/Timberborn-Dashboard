import { useWeather, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CloudRain, Wind, Sun } from "lucide-react";

export function WeatherCard() {
  const connected = useConnected();
  const { data, isLoading } = useWeather();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <CloudRain className="h-4 w-4" /> Weather
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  const cycleProgress = (data.CycleDay / data.TotalCycleDays) * 100;
  const daysUntilHazard = data.HazardousWeatherStartDay - data.CycleDay;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          {data.IsHazardousWeather ? (
            <CloudRain className="h-4 w-4 text-red-400" />
          ) : (
            <Sun className="h-4 w-4 text-amber-400" />
          )}
          Weather
          {data.IsHazardousWeather && (
            <Badge variant="destructive" className="ml-auto text-xs">
              {data.HazardousWeatherType ?? "Hazardous"}
            </Badge>
          )}
          {!data.IsHazardousWeather && daysUntilHazard <= 3 && daysUntilHazard > 0 && (
            <Badge className="ml-auto bg-amber-600 text-xs">
              {daysUntilHazard}d until hazard
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Cycle {data.Cycle} — Day {data.CycleDay}</span>
            <span>{data.TotalCycleDays} days total</span>
          </div>
          <div className="relative">
            <Progress value={cycleProgress} className="h-2" />
            <div
              className="absolute top-0 h-2 w-0.5 bg-red-500"
              style={{ left: `${(data.HazardousWeatherStartDay / data.TotalCycleDays) * 100}%` }}
              title={`Hazard starts day ${data.HazardousWeatherStartDay}`}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span className="text-emerald-400">{data.TemperateWeatherDuration}d temperate</span>
            <span className="text-red-400">{data.HazardousWeatherDuration}d hazardous</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Wind className="h-4 w-4 text-sky-400" />
          <div className="flex-1">
            <Progress value={data.WindStrength * 100} className="h-1.5" />
          </div>
          <span className="text-sm font-medium w-12 text-right">
            {Math.round(data.WindStrength * 100)}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
