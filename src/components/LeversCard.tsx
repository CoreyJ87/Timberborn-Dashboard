import { useLevers, useConnected } from "@/hooks/use-api";
import { toggleLever } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToggleLeft, ToggleRight, Pin, RotateCcw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function LeversCard() {
  const connected = useConnected();
  const { data, isLoading, isError } = useLevers();
  const queryClient = useQueryClient();
  const [toggling, setToggling] = useState<string | null>(null);

  if (!connected || isError || isLoading || !data) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <ToggleLeft className="h-4 w-4" /> Levers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            {!connected ? "Game Offline" : isError ? "Rebuild the mod with the levers endpoint to see this data" : "Loading..."}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (data.Levers.length === 0) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <ToggleLeft className="h-4 w-4 text-sky-400" /> Levers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No levers placed</p>
        </CardContent>
      </Card>
    );
  }

  async function handleToggle(entityId: string) {
    setToggling(entityId);
    try {
      await toggleLever(entityId);
      queryClient.invalidateQueries({ queryKey: ["levers"] });
    } catch {
    } finally {
      setToggling(null);
    }
  }

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <ToggleLeft className="h-4 w-4 text-sky-400" /> Levers
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {data.Levers.filter((l) => l.IsOn).length}/{data.Levers.length} on
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {data.Levers.map((lever) => (
            <div
              key={lever.EntityId}
              className="flex items-center gap-3 rounded-md border border-border px-3 py-2"
            >
              <button
                onClick={() => handleToggle(lever.EntityId)}
                disabled={toggling === lever.EntityId}
                className="shrink-0 transition-colors hover:opacity-80 disabled:opacity-50"
                title={lever.IsOn ? "Turn off" : "Turn on"}
              >
                {lever.IsOn ? (
                  <ToggleRight className="h-6 w-6 text-emerald-400" />
                ) : (
                  <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                )}
              </button>

              <span className="flex-1 text-sm font-medium truncate">
                {lever.Name ?? "Lever"}
              </span>

              <div className="flex items-center gap-1.5">
                {lever.IsPinned && (
                  <Pin className="h-3.5 w-3.5 text-muted-foreground" title="Pinned" />
                )}
                {lever.IsSpringReturn && (
                  <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" title="Spring return" />
                )}
                <Badge
                  className={`text-xs ${
                    lever.IsOn
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {lever.IsOn ? "ON" : "OFF"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
