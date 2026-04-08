import { useResources, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from "lucide-react";

function formatGoodName(id: string): string {
  return id.replace(/([A-Z])/g, " $1").trim();
}

export function ResourcesCard() {
  const connected = useConnected();
  const { data, isLoading } = useResources();

  if (!connected || isLoading || !data) {
    return (
      <Card className="col-span-full lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Package className="h-4 w-4" /> Resources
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
          <Package className="h-4 w-4 text-amber-400" /> Resources
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {data.TotalGoods.length} type{data.TotalGoods.length !== 1 && "s"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.TotalGoods.length === 0 ? (
          <p className="text-muted-foreground text-sm">No goods in storage</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {data.TotalGoods.map((good) => (
              <div
                key={good.GoodId}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2"
              >
                <span className="text-sm text-muted-foreground truncate mr-2">
                  {formatGoodName(good.GoodId)}
                </span>
                <span className="font-semibold tabular-nums text-sm">
                  {good.Amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
