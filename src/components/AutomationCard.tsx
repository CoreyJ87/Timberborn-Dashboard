import { useAutomation, useConnected } from "@/hooks/use-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Cog, Waves, Timer, GitBranch, ToggleLeft, Radio, Gauge, Users, Zap,
  Eye, Volume2, Bomb, Cloud, FlaskConical, CircuitBoard, Box, ArrowRight,
} from "lucide-react";
import type { HttpAutomationNode } from "@/types/api";
import { useState } from "react";

const TYPE_META: Record<string, { icon: typeof Cog; label: string; color: string }> = {
  DepthSensor:         { icon: Waves,        label: "Depth Sensor",      color: "text-blue-400" },
  FlowSensor:          { icon: Waves,        label: "Flow Sensor",       color: "text-cyan-400" },
  ContaminationSensor: { icon: FlaskConical, label: "Contamination",     color: "text-yellow-400" },
  WeatherStation:      { icon: Cloud,        label: "Weather Station",   color: "text-gray-400" },
  Chronometer:         { icon: Timer,        label: "Chronometer",       color: "text-orange-400" },
  Timer:               { icon: Timer,        label: "Timer",             color: "text-amber-400" },
  Gate:                { icon: GitBranch,    label: "Gate",              color: "text-purple-400" },
  Memory:              { icon: CircuitBoard, label: "Memory",            color: "text-indigo-400" },
  Relay:               { icon: Radio,        label: "Relay",             color: "text-teal-400" },
  Lever:               { icon: ToggleLeft,   label: "Lever",             color: "text-green-400" },
  HttpLever:           { icon: ToggleLeft,   label: "HTTP Lever",        color: "text-green-400" },
  ResourceCounter:     { icon: Gauge,        label: "Resource Counter",  color: "text-emerald-400" },
  PopulationCounter:   { icon: Users,        label: "Pop Counter",       color: "text-pink-400" },
  ScienceCounter:      { icon: FlaskConical, label: "Science Counter",   color: "text-violet-400" },
  PowerMeter:          { icon: Zap,          label: "Power Meter",       color: "text-yellow-400" },
  Indicator:           { icon: Eye,          label: "Indicator",         color: "text-sky-400" },
  Speaker:             { icon: Volume2,      label: "Speaker",           color: "text-rose-400" },
  Detonator:           { icon: Bomb,         label: "Detonator",         color: "text-red-400" },
  Automatable:         { icon: Box,          label: "Automatable",       color: "text-slate-400" },
};

const INTERESTING_PROPS: Record<string, Set<string>> = {
  DepthSensor: new Set(["Mode", "Depth", "Threshold", "DepthFromFloor", "ThresholdFromFloor"]),
  FlowSensor: new Set(["Mode", "CurrentFlow", "Threshold"]),
  ContaminationSensor: new Set(["IsContaminated"]),
  WeatherStation: new Set(["Mode", "EarlyActivationEnabled", "EarlyActivationHours"]),
  Timer: new Set(["Mode", "IntervalA.Type", "IntervalA.Hours", "IntervalA.Ticks", "IntervalB.Type", "IntervalB.Hours", "IntervalB.Ticks", "InputState"]),
  Chronometer: new Set(["StartHour", "EndHour"]),
  Gate: new Set(["GateMode", "IsInverted"]),
  Memory: new Set(["IsOn"]),
  Relay: new Set(["Mode", "UsesInputB"]),
  Lever: new Set(["IsOn", "IsSpringReturn", "IsPinned"]),
  ResourceCounter: new Set(["GoodId", "Threshold", "CurrentCount"]),
  PopulationCounter: new Set(["Threshold", "CurrentCount"]),
  PowerMeter: new Set(["Threshold", "CurrentPower"]),
  Indicator: new Set(["IsOn"]),
  Automatable: new Set(["State", "IsAutomated"]),
};

const PROP_LABELS: Record<string, string> = {
  "IntervalA.Type": "A Type",
  "IntervalA.Hours": "A Hours",
  "IntervalA.Ticks": "A Ticks",
  "IntervalB.Type": "B Type",
  "IntervalB.Hours": "B Hours",
  "IntervalB.Ticks": "B Ticks",
  "InputState": "Input",
  "EarlyActivationEnabled": "Early Warning",
  "EarlyActivationHours": "Warning Hours",
  "DepthFromFloor": "Depth (floor)",
  "ThresholdFromFloor": "Threshold (floor)",
  "IsContaminated": "Contaminated",
  "IsInverted": "Inverted",
  "IsSpringReturn": "Spring Return",
  "IsPinned": "Pinned",
  "IsAutomated": "Automated",
  "UsesInputB": "Uses Input B",
  "GoodId": "Good",
  "CurrentCount": "Current",
  "CurrentFlow": "Flow",
  "CurrentPower": "Power",
  "GateMode": "Gate Mode",
};

function formatVal(key: string, val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (typeof val === "number") {
    if (key.includes("Hours") && val > 0) return `${val.toFixed(1)}h`;
    if (key.includes("Ticks")) return `${val}t`;
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }
  return String(val);
}

function groupByType(nodes: HttpAutomationNode[]) {
  const groups: Record<string, HttpAutomationNode[]> = {};
  for (const node of nodes) {
    if (!groups[node.ComponentType]) groups[node.ComponentType] = [];
    groups[node.ComponentType].push(node);
  }
  return groups;
}

function PropertyDisplay({ node }: { node: HttpAutomationNode }) {
  const allowed = INTERESTING_PROPS[node.ComponentType];
  const entries = Object.entries(node.Properties).filter(([k]) =>
    allowed ? allowed.has(k) : !k.startsWith("_")
  );
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
      {entries.map(([key, val]) => (
        <span key={key}>
          <span className="opacity-50">{PROP_LABELS[key] ?? key}:</span>{" "}
          <span className="font-medium text-foreground/70">{formatVal(key, val)}</span>
        </span>
      ))}
    </div>
  );
}

function NodeRow({ node }: { node: HttpAutomationNode }) {
  const meta = TYPE_META[node.ComponentType] ?? { icon: Cog, label: node.ComponentType, color: "text-muted-foreground" };
  const Icon = meta.icon;

  return (
    <div className="flex items-start gap-2 py-1.5 border-b border-border/50 last:border-0">
      <Icon className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${meta.color}`} />
      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm truncate">{node.Name ?? meta.label}</span>
          <Badge
            variant={node.IsOutputActive ? "default" : "secondary"}
            className="text-[10px] px-1.5 py-0 shrink-0"
          >
            {node.IsOutputActive ? "ON" : "OFF"}
          </Badge>
        </div>
        <PropertyDisplay node={node} />
      </div>
    </div>
  );
}

export function AutomationCard({ onOpenFlow }: { onOpenFlow: () => void }) {
  const connected = useConnected();
  const { data, isLoading } = useAutomation();
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());

  if (!connected || isLoading || !data) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Cog className="h-4 w-4" /> Automation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">{connected ? "Loading..." : "Game Offline"}</p>
        </CardContent>
      </Card>
    );
  }

  if (data.Nodes.length === 0) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Cog className="h-4 w-4 text-orange-400" /> Automation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No automation buildings placed</p>
        </CardContent>
      </Card>
    );
  }

  const groups = groupByType(data.Nodes);
  const activeCount = data.Nodes.filter(n => n.IsOutputActive).length;

  function toggleType(type: string) {
    setExpandedTypes(prev => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Cog className="h-4 w-4 text-orange-400" /> Automation
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {activeCount}/{data.Nodes.length} active
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <button
          onClick={onOpenFlow}
          className="w-full flex items-center justify-between rounded-md border border-border/60 bg-card/50 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:border-orange-700/50 transition-colors group"
        >
          <span>View Flow Diagram</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:text-orange-400 transition-colors" />
        </button>

        {Object.entries(groups).map(([type, nodes]) => {
          const meta = TYPE_META[type] ?? { icon: Cog, label: type, color: "text-muted-foreground" };
          const Icon = meta.icon;
          const typeActive = nodes.filter(n => n.IsOutputActive).length;
          const isExpanded = expandedTypes.has(type);

          return (
            <div key={type}>
              <button
                onClick={() => toggleType(type)}
                className="flex items-center gap-1.5 w-full text-left group"
              >
                <Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
                  {meta.label} ({nodes.length})
                </span>
                <span className="ml-auto text-[10px] text-muted-foreground tabular-nums">
                  {typeActive} on
                </span>
                <span className="text-xs text-muted-foreground">
                  {isExpanded ? "▾" : "▸"}
                </span>
              </button>

              {isExpanded && (
                <div className="mt-1 ml-1 pl-3 border-l border-border/50">
                  {nodes.map((node) => (
                    <NodeRow key={`${node.EntityId}-${node.ComponentType}`} node={node} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
