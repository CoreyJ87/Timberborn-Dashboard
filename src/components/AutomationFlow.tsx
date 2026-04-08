import { useMemo, memo, useCallback } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import { useAutomation } from "@/hooks/use-api";
import type { HttpAutomationNode } from "@/types/api";
import {
  Waves, Timer, GitBranch, ToggleLeft, Radio, Gauge, Users, Zap,
  Eye, Volume2, Bomb, Cloud, FlaskConical, CircuitBoard, Box, Cog,
  ArrowLeft, Loader2,
} from "lucide-react";

const TYPE_CONFIG: Record<string, { icon: typeof Cog; color: string; bg: string; border: string }> = {
  DepthSensor:          { icon: Waves,         color: "text-blue-300",    bg: "bg-blue-950",    border: "border-blue-700" },
  FlowSensor:           { icon: Waves,         color: "text-cyan-300",    bg: "bg-cyan-950",    border: "border-cyan-700" },
  ContaminationSensor:  { icon: FlaskConical,  color: "text-yellow-300",  bg: "bg-yellow-950",  border: "border-yellow-700" },
  WeatherStation:       { icon: Cloud,         color: "text-gray-300",    bg: "bg-gray-900",    border: "border-gray-600" },
  Chronometer:          { icon: Timer,         color: "text-orange-300",  bg: "bg-orange-950",  border: "border-orange-700" },
  Timer:                { icon: Timer,         color: "text-amber-300",   bg: "bg-amber-950",   border: "border-amber-700" },
  Gate:                 { icon: GitBranch,     color: "text-purple-300",  bg: "bg-purple-950",  border: "border-purple-700" },
  Memory:               { icon: CircuitBoard,  color: "text-indigo-300",  bg: "bg-indigo-950",  border: "border-indigo-700" },
  Relay:                { icon: Radio,         color: "text-teal-300",    bg: "bg-teal-950",    border: "border-teal-700" },
  Lever:                { icon: ToggleLeft,    color: "text-green-300",   bg: "bg-green-950",   border: "border-green-700" },
  HttpLever:            { icon: ToggleLeft,    color: "text-green-300",   bg: "bg-green-950",   border: "border-green-700" },
  ResourceCounter:      { icon: Gauge,         color: "text-emerald-300", bg: "bg-emerald-950", border: "border-emerald-700" },
  PopulationCounter:    { icon: Users,         color: "text-pink-300",    bg: "bg-pink-950",    border: "border-pink-700" },
  ScienceCounter:       { icon: FlaskConical,  color: "text-violet-300",  bg: "bg-violet-950",  border: "border-violet-700" },
  PowerMeter:           { icon: Zap,           color: "text-yellow-300",  bg: "bg-yellow-950",  border: "border-yellow-700" },
  Indicator:            { icon: Eye,           color: "text-sky-300",     bg: "bg-sky-950",     border: "border-sky-700" },
  Speaker:              { icon: Volume2,       color: "text-rose-300",    bg: "bg-rose-950",    border: "border-rose-700" },
  Detonator:            { icon: Bomb,          color: "text-red-300",     bg: "bg-red-950",     border: "border-red-700" },
  Automatable:          { icon: Box,           color: "text-slate-300",   bg: "bg-slate-900",   border: "border-slate-600" },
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

const TYPE_PRIORITY = [
  "DepthSensor", "FlowSensor", "ContaminationSensor", "WeatherStation",
  "Chronometer", "Timer", "Gate", "Memory", "Relay", "Lever",
  "ResourceCounter", "PopulationCounter", "ScienceCounter", "PowerMeter",
  "Indicator", "Speaker", "Detonator",
];

interface MergedEntity {
  entityId: string;
  name: string;
  types: string[];
  primaryType: string;
  isOutputActive: boolean;
  properties: Record<string, unknown>;
  incomingEdges: { sourceId: string; label: string }[];
}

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

type AutomationNodeData = {
  entity: MergedEntity;
  collapsed?: { count: number; displayType: string };
};

const AutomationNode = memo(({ data }: NodeProps<Node<AutomationNodeData>>) => {
  const { entity, collapsed } = data;

  if (collapsed) {
    const cfg = TYPE_CONFIG["Automatable"];
    const Icon = cfg.icon;
    return (
      <div className={`rounded-lg border ${cfg.border} ${cfg.bg} px-4 py-3 min-w-[160px] shadow-lg`}>
        <Handle type="target" position={Position.Top} className="!bg-slate-500 !w-2 !h-2" />
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${cfg.color}`} />
          <span className="text-sm font-semibold text-slate-200">
            {collapsed.count}× {collapsed.displayType}
          </span>
        </div>
        <Handle type="source" position={Position.Bottom} className="!bg-slate-500 !w-2 !h-2" />
      </div>
    );
  }

  const cfg = TYPE_CONFIG[entity.primaryType] ?? TYPE_CONFIG["Automatable"];
  const Icon = cfg.icon;
  const displayType = entity.primaryType === "Automatable" ? entity.name : entity.primaryType;
  const displayName = entity.primaryType === "Automatable" ? undefined : entity.name;

  const allowed = INTERESTING_PROPS[entity.primaryType];
  const props = allowed
    ? Object.entries(entity.properties).filter(([k]) => allowed.has(k))
    : [];

  return (
    <div className={`rounded-lg border ${cfg.border} ${cfg.bg} min-w-[180px] max-w-[260px] shadow-lg overflow-hidden`}>
      <Handle type="target" position={Position.Top} className="!bg-slate-500 !w-2 !h-2" />

      <div className={`px-3 py-2 border-b ${cfg.border} flex items-center gap-2`}>
        <Icon className={`h-4 w-4 shrink-0 ${cfg.color}`} />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {displayType}
          </div>
          {displayName && displayName !== displayType && (
            <div className="text-sm font-medium text-foreground truncate">{displayName}</div>
          )}
        </div>
        <div
          className={`w-2 h-2 rounded-full shrink-0 ${
            entity.isOutputActive ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]" : "bg-slate-600"
          }`}
          title={entity.isOutputActive ? "Active" : "Inactive"}
        />
      </div>

      {props.length > 0 && (
        <div className="px-3 py-1.5 space-y-0.5">
          {props.map(([key, val]) => (
            <div key={key} className="flex justify-between text-[11px] gap-3">
              <span className="text-muted-foreground/70">{PROP_LABELS[key] ?? key}</span>
              <span className="text-foreground/80 font-medium tabular-nums">{formatVal(key, val)}</span>
            </div>
          ))}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="!bg-slate-500 !w-2 !h-2" />
    </div>
  );
});
AutomationNode.displayName = "AutomationNode";

const nodeTypes = { automation: AutomationNode };

const NODE_WIDTH = 220;
const NODE_BASE_HEIGHT = 50;
const PROP_ROW_HEIGHT = 16;

function estimateNodeHeight(entity: MergedEntity): number {
  const allowed = INTERESTING_PROPS[entity.primaryType];
  const propCount = allowed
    ? Object.keys(entity.properties).filter(k => allowed.has(k)).length
    : 0;
  return NODE_BASE_HEIGHT + propCount * PROP_ROW_HEIGHT + 16;
}

function buildFlowGraph(apiNodes: HttpAutomationNode[]): { nodes: Node[]; edges: Edge[] } {
  const entityMap = new Map<string, MergedEntity>();

  for (const node of apiNodes) {
    if (!entityMap.has(node.EntityId)) {
      entityMap.set(node.EntityId, {
        entityId: node.EntityId,
        name: node.Name ?? node.ComponentType,
        types: [],
        primaryType: node.ComponentType,
        isOutputActive: node.IsOutputActive,
        properties: {},
        incomingEdges: [],
      });
    }
    const entity = entityMap.get(node.EntityId)!;
    entity.types.push(node.ComponentType);
    if (node.IsOutputActive) entity.isOutputActive = true;

    for (const [key, value] of Object.entries(node.Properties)) {
      if (key.startsWith("_conn_") && value && typeof value === "string") {
        entity.incomingEdges.push({ sourceId: value, label: key.replace("_conn_", "") });
      } else {
        entity.properties[key] = value;
      }
    }
  }

  for (const entity of entityMap.values()) {
    const specific = entity.types.find(t => TYPE_PRIORITY.includes(t));
    entity.primaryType = specific ?? entity.types[0] ?? "Unknown";
  }

  const flowEdges: { fromId: string; toId: string; label: string }[] = [];
  const outgoingMap = new Map<string, { toId: string; label: string }[]>();

  for (const entity of entityMap.values()) {
    for (const conn of entity.incomingEdges) {
      if (!entityMap.has(conn.sourceId)) continue;
      flowEdges.push({ fromId: conn.sourceId, toId: entity.entityId, label: conn.label });
      if (!outgoingMap.has(conn.sourceId)) outgoingMap.set(conn.sourceId, []);
      outgoingMap.get(conn.sourceId)!.push({ toId: entity.entityId, label: conn.label });
    }
  }

  // Collapse leaf groups: multiple identical-type leaves from the same source
  const collapsedNodes = new Map<string, { count: number; displayType: string; sourceId: string; label: string }>();
  const removedIds = new Set<string>();

  for (const [sourceId, targets] of outgoingMap) {
    const leafTargets = targets.filter(t => {
      const out = outgoingMap.get(t.toId);
      return !out || out.length === 0;
    });

    const byType = new Map<string, string[]>();
    for (const t of leafTargets) {
      const target = entityMap.get(t.toId)!;
      const displayType = target.primaryType === "Automatable" ? target.name : target.primaryType;
      const key = `${displayType}::${t.label}`;
      if (!byType.has(key)) byType.set(key, []);
      byType.get(key)!.push(t.toId);
    }

    for (const [key, ids] of byType) {
      if (ids.length > 1) {
        const displayType = key.split("::")[0];
        const label = key.split("::")[1];
        const groupId = `group-${sourceId}-${key}`;
        collapsedNodes.set(groupId, { count: ids.length, displayType, sourceId, label });
        for (const id of ids) removedIds.add(id);
      }
    }
  }

  // Build dagre graph
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "TB", nodesep: 60, ranksep: 80, marginx: 40, marginy: 40 });
  g.setDefaultEdgeLabel(() => ({}));

  for (const entity of entityMap.values()) {
    if (removedIds.has(entity.entityId)) continue;
    const h = estimateNodeHeight(entity);
    g.setNode(entity.entityId, { width: NODE_WIDTH, height: h });
  }

  for (const [groupId, group] of collapsedNodes) {
    g.setNode(groupId, { width: NODE_WIDTH, height: 50 });
  }

  for (const edge of flowEdges) {
    if (removedIds.has(edge.toId)) continue;
    g.setEdge(edge.fromId, edge.toId);
  }

  for (const [groupId, group] of collapsedNodes) {
    g.setEdge(group.sourceId, groupId);
  }

  dagre.layout(g);

  // Convert to React Flow
  const rfNodes: Node[] = [];

  for (const entity of entityMap.values()) {
    if (removedIds.has(entity.entityId)) continue;
    const pos = g.node(entity.entityId);
    if (!pos) continue;

    rfNodes.push({
      id: entity.entityId,
      type: "automation",
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - pos.height / 2 },
      data: { entity },
    });
  }

  for (const [groupId, group] of collapsedNodes) {
    const pos = g.node(groupId);
    if (!pos) continue;

    const fakeEntity: MergedEntity = {
      entityId: groupId,
      name: `${group.count}× ${group.displayType}`,
      types: ["Automatable"],
      primaryType: "Automatable",
      isOutputActive: false,
      properties: {},
      incomingEdges: [],
    };

    rfNodes.push({
      id: groupId,
      type: "automation",
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - 25 },
      data: { entity: fakeEntity, collapsed: { count: group.count, displayType: group.displayType } },
    });
  }

  const rfEdges: Edge[] = [];

  for (const edge of flowEdges) {
    if (removedIds.has(edge.toId)) continue;
    rfEdges.push({
      id: `${edge.fromId}-${edge.toId}-${edge.label}`,
      source: edge.fromId,
      target: edge.toId,
      label: edge.label !== "inputConnection" ? edge.label : undefined,
      animated: true,
      style: { stroke: "#475569", strokeWidth: 2 },
      labelStyle: { fill: "#94a3b8", fontSize: 10, fontWeight: 500 },
      labelBgStyle: { fill: "#0f172a", fillOpacity: 0.8 },
      labelBgPadding: [4, 2] as [number, number],
    });
  }

  for (const [groupId, group] of collapsedNodes) {
    rfEdges.push({
      id: `${group.sourceId}-${groupId}`,
      source: group.sourceId,
      target: groupId,
      animated: true,
      style: { stroke: "#475569", strokeWidth: 2 },
    });
  }

  return { nodes: rfNodes, edges: rfEdges };
}

export function AutomationFlow({ onBack }: { onBack: () => void }) {
  const { data, isLoading } = useAutomation();

  const { initialNodes, initialEdges } = useMemo(() => {
    if (!data) return { initialNodes: [], initialEdges: [] };
    const { nodes, edges } = buildFlowGraph(data.Nodes);
    return { initialNodes: nodes, initialEdges: edges };
  }, [data]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const handleBack = useCallback(() => onBack(), [onBack]);

  if (isLoading) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col">
      <header className="border-b border-border shrink-0">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
          <div className="h-4 w-px bg-border" />
          <h1 className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Cog className="h-4 w-4 text-orange-400" />
            Automation
          </h1>
          {data && (
            <span className="text-xs text-muted-foreground">
              {nodes.length} nodes · {edges.length} connections
            </span>
          )}
        </div>
      </header>

      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          colorMode="dark"
        >
          <Controls className="!bg-slate-900 !border-slate-700 !shadow-lg" />
          <MiniMap
            className="!bg-slate-900 !border-slate-700"
            nodeColor="#334155"
            maskColor="rgba(0,0,0,0.6)"
          />
          <Background color="#1e293b" gap={20} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}
