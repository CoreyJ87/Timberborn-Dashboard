import { useTime, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Sun, Moon } from "lucide-react";

export function TimeCard() {
  const connected = useConnected();
  const { data, isLoading } = useTime();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Clock className="h-4 w-4" /> Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          {data.IsDaytime ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-300" />}
          Time
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-3xl font-bold tracking-tight">{data.FormattedTime}</div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Day</p>
            <p className="font-medium">{data.TotalDayNumber}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Cycle</p>
            <p className="font-medium">{data.Cycle}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Cycle Day</p>
            <p className="font-medium">{data.CycleDay} / {Math.round(data.DaytimeLengthInHours + data.NighttimeLengthInHours)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phase</p>
            <p className="font-medium">{data.IsDaytime ? "Daytime" : "Nighttime"}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
