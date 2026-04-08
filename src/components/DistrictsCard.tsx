import { useDistricts, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Baby, Bot } from "lucide-react";

export function DistrictsCard() {
  const connected = useConnected();
  const { data, isLoading } = useDistricts();

  if (!connected || isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="h-4 w-4" /> Districts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  const totalAdults = data.Districts.reduce((s, d) => s + d.Adults, 0);
  const totalChildren = data.Districts.reduce((s, d) => s + d.Children, 0);
  const totalBots = data.Districts.reduce((s, d) => s + d.Bots, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <MapPin className="h-4 w-4 text-violet-400" /> Districts
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {data.Districts.length} district{data.Districts.length !== 1 && "s"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <Users className="h-3.5 w-3.5" />
              <span className="text-xs">Adults</span>
            </div>
            <p className="text-2xl font-bold">{totalAdults}</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <Baby className="h-3.5 w-3.5" />
              <span className="text-xs">Children</span>
            </div>
            <p className="text-2xl font-bold">{totalChildren}</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <Bot className="h-3.5 w-3.5" />
              <span className="text-xs">Bots</span>
            </div>
            <p className="text-2xl font-bold">{totalBots}</p>
          </div>
        </div>

        {data.Districts.length > 0 && (
          <div className="space-y-2 pt-1">
            {data.Districts.map((d) => (
              <div
                key={d.EntityId}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
              >
                <span className="font-medium truncate mr-3">{d.Name}</span>
                <div className="flex gap-3 text-muted-foreground tabular-nums">
                  <span title="Adults">{d.Adults}A</span>
                  <span title="Children">{d.Children}C</span>
                  <span title="Bots">{d.Bots}B</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
