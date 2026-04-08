import { useConnection } from "@/hooks/use-api";
import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff } from "lucide-react";

export function ConnectionStatus() {
  const { data: connected, isLoading } = useConnection();

  if (isLoading) {
    return (
      <Badge variant="outline" className="gap-1.5 text-muted-foreground">
        <Wifi className="h-3.5 w-3.5 animate-pulse" />
        Connecting...
      </Badge>
    );
  }

  if (!connected) {
    return (
      <Badge variant="destructive" className="gap-1.5">
        <WifiOff className="h-3.5 w-3.5" />
        Disconnected
      </Badge>
    );
  }

  return (
    <Badge className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
      <Wifi className="h-3.5 w-3.5" />
      Connected
    </Badge>
  );
}
