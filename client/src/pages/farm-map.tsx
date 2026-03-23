import { useState, useCallback } from "react";
import { useFlocks, useFeedStockSummary, useEggProduction, useSales, useAlerts } from "@/hooks/use-farm-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Bird, Wheat, AlertTriangle, TrendingUp, X, MapPin, Activity, Egg, ChevronRight, Info } from "lucide-react";
import { format } from "date-fns";
import { parseLocalDate } from "@/lib/date-utils";
import type { Flock } from "@shared/schema";

// --- Static farm layout zones ---
const ZONES: Zone[] = [
  { id: "broiler-a",  label: "House A",   type: "broiler",  x: 60,   y: 80,   w: 160, h: 100, capacity: 3000 },
  { id: "broiler-b",  label: "House B",   type: "broiler",  x: 260,  y: 80,   w: 160, h: 100, capacity: 3000 },
  { id: "layer-a",   label: "Layer Barn", type: "layer",   x: 60,   y: 230,  w: 200, h: 120, capacity: 5000 },
  { id: "layer-b",   label: "Layer Pen",  type: "layer",   x: 300,  y: 230,  w: 150, h: 120, capacity: 4000 },
  { id: "feedstore", label: "Feed Store", type: "feed",    x: 460,  y: 80,   w: 140, h: 100, capacity: 0 },
  { id: "hatchery",  label: "Hatchery",   type: "hatchery",x: 460,  y: 230,  w: 140, h: 120, capacity: 1000 },
  { id: "water",     label: "Water Tank", type: "water",   x: 170,  y: 400,  w: 100, h: 70,  capacity: 0 },
  { id: "office",    label: "Office",     type: "office",  x: 340,  y: 400,  w: 120, h: 70,  capacity: 0 },
];

type ZoneType = "broiler" | "layer" | "feed" | "hatchery" | "water" | "office";

interface Zone {
  id: string;
  label: string;
  type: ZoneType;
  x: number;
  y: number;
  w: number;
  h: number;
  capacity: number;
}

const ZONE_COLORS: Record<ZoneType, { fill: string; stroke: string; text: string; badge: string }> = {
  broiler:  { fill: "#fef3c7", stroke: "#d97706", text: "#92400e", badge: "bg-amber-100 text-amber-800" },
  layer:    { fill: "#dcfce7", stroke: "#16a34a", text: "#14532d", badge: "bg-green-100 text-green-800" },
  feed:     { fill: "#dbeafe", stroke: "#2563eb", text: "#1e3a8a", badge: "bg-blue-100 text-blue-800" },
  hatchery: { fill: "#fce7f3", stroke: "#db2777", text: "#831843", badge: "bg-pink-100 text-pink-800" },
  water:    { fill: "#e0f2fe", stroke: "#0284c7", text: "#0c4a6e", badge: "bg-sky-100 text-sky-800" },
  office:   { fill: "#f3f4f6", stroke: "#6b7280", text: "#374151", badge: "bg-gray-100 text-gray-800" },
};

const ZONE_ICONS: Record<ZoneType, React.ComponentType<any>> = {
  broiler:  Bird,
  layer:    Egg,
  feed:     Wheat,
  hatchery: Activity,
  water:    MapPin,
  office:   Info,
};

// Assign flocks to zones based on keywords in name/breed, falling back to type
function assignFlockToZone(flock: Flock): string {
  const name = (flock.name + " " + (flock.breed || "")).toLowerCase();
  if (name.includes("broiler") || name.includes("house a")) return "broiler-a";
  if (name.includes("house b")) return "broiler-b";
  if (name.includes("layer") || name.includes("barn")) return "layer-a";
  if (name.includes("pen") || name.includes("chick")) return "layer-b";
  if (name.includes("hatch")) return "hatchery";
  // Round-robin for any remaining flocks
  return ["broiler-a", "broiler-b", "layer-a", "layer-b"][flock.id % 4];
}

export default function FarmMapPage() {
  const { data: flocks } = useFlocks();
  const { data: stockSummary } = useFeedStockSummary();
  const { data: eggProduction } = useEggProduction();
  const { data: sales } = useSales();
  const { data: alerts } = useAlerts();

  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const unreadAlerts = alerts?.filter(a => !a.isRead).length || 0;
  const lowStockItems = stockSummary?.filter((s: any) => s.isLowStock) || [];

  // Build zone→flocks map
  const zoneFlocks: Record<string, Flock[]> = {};
  flocks?.forEach(f => {
    const zid = assignFlockToZone(f);
    if (!zoneFlocks[zid]) zoneFlocks[zid] = [];
    zoneFlocks[zid].push(f);
  });

  const getZoneBirdCount = (zoneId: string) =>
    (zoneFlocks[zoneId] || []).reduce((sum, f) => sum + f.birdCount, 0);

  const getZoneAlertCount = (zoneId: string) => {
    const zone = ZONES.find(z => z.id === zoneId);
    if (!zone) return 0;
    if (zone.type === "feed") return lowStockItems.length;
    return 0;
  };

  const handleZoneClick = useCallback((zone: Zone) => {
    setSelectedZone(zone);
    setSheetOpen(true);
  }, []);

  // Compute stats for selected zone
  const selectedFlocks = selectedZone ? (zoneFlocks[selectedZone.id] || []) : [];
  const totalBirdsInZone = selectedFlocks.reduce((sum, f) => sum + f.birdCount, 0);
  const occupancyPct = selectedZone?.capacity ? Math.min(100, Math.round((totalBirdsInZone / selectedZone.capacity) * 100)) : 0;

  const recentEggsForZone = eggProduction
    ?.filter(ep => selectedFlocks.some(f => f.id === ep.flockId))
    .slice(0, 5) || [];

  const recentSalesForZone = sales
    ?.filter(s => selectedFlocks.some(f => f.id === s.flockId))
    .slice(0, 5) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-display font-bold">Farm Map</h1>
          <p className="text-muted-foreground">Visual overview of your farm layout — click any zone to drill down.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {unreadAlerts > 0 && (
            <Badge variant="destructive" className="gap-1 px-3 py-1.5 text-sm">
              <AlertTriangle className="w-3.5 h-3.5" /> {unreadAlerts} Alert{unreadAlerts > 1 ? "s" : ""}
            </Badge>
          )}
          {lowStockItems.length > 0 && (
            <Badge className="gap-1 px-3 py-1.5 text-sm bg-amber-500 hover:bg-amber-500">
              <Wheat className="w-3.5 h-3.5" /> {lowStockItems.length} Low Stock
            </Badge>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {(Object.keys(ZONE_COLORS) as ZoneType[]).map(type => (
          <div key={type} className="flex items-center gap-1.5 text-xs font-medium">
            <span className="w-3 h-3 rounded-sm border" style={{ background: ZONE_COLORS[type].fill, borderColor: ZONE_COLORS[type].stroke }} />
            <span className="capitalize text-muted-foreground">{type}</span>
          </div>
        ))}
      </div>

      {/* Map SVG */}
      <Card className="shadow-lg overflow-hidden border border-border">
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 660 510"
              className="w-full min-w-[500px]"
              style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%)" }}
            >
              {/* Farm boundary */}
              <rect x="30" y="30" width="610" height="460" rx="12" ry="12"
                fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="8 4" />

              {/* Farm label */}
              <text x="50" y="55" className="font-bold" fontSize="13" fill="#64748b" fontWeight="600">
                Sunny Side Up Farm
              </text>

              {/* Path roads */}
              <line x1="240" y1="30" x2="240" y2="490" stroke="#e2e8f0" strokeWidth="8" />
              <line x1="30" y1="370" x2="640" y2="370" stroke="#e2e8f0" strokeWidth="8" />

              {/* Zones */}
              {ZONES.map(zone => {
                const colors = ZONE_COLORS[zone.type];
                const birds = getZoneBirdCount(zone.id);
                const alertCount = getZoneAlertCount(zone.id);
                const isHovered = hoveredZone === zone.id;
                const isSelected = selectedZone?.id === zone.id;
                const flockList = zoneFlocks[zone.id] || [];
                const Icon = ZONE_ICONS[zone.type];

                return (
                  <g key={zone.id}
                    onClick={() => handleZoneClick(zone)}
                    onMouseEnter={() => setHoveredZone(zone.id)}
                    onMouseLeave={() => setHoveredZone(null)}
                    style={{ cursor: "pointer" }}
                  >
                    {/* Zone shadow */}
                    <rect
                      x={zone.x + 3} y={zone.y + 3}
                      width={zone.w} height={zone.h}
                      rx="8" ry="8"
                      fill="rgba(0,0,0,0.08)"
                    />
                    {/* Zone body */}
                    <rect
                      x={zone.x} y={zone.y}
                      width={zone.w} height={zone.h}
                      rx="8" ry="8"
                      fill={colors.fill}
                      stroke={isSelected ? "#0f172a" : isHovered ? colors.stroke : colors.stroke}
                      strokeWidth={isSelected ? 3 : isHovered ? 2.5 : 1.5}
                      opacity={isHovered || isSelected ? 1 : 0.9}
                      style={{ transition: "all 0.15s ease" }}
                    />

                    {/* Zone label */}
                    <text
                      x={zone.x + zone.w / 2}
                      y={zone.y + 24}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={colors.text}
                    >
                      {zone.label}
                    </text>

                    {/* Bird / stock count */}
                    {birds > 0 && (
                      <text
                        x={zone.x + zone.w / 2}
                        y={zone.y + 44}
                        textAnchor="middle"
                        fontSize="10"
                        fill={colors.text}
                        opacity="0.8"
                      >
                        {birds.toLocaleString()} birds
                      </text>
                    )}

                    {zone.type === "feed" && stockSummary && (
                      <text
                        x={zone.x + zone.w / 2}
                        y={zone.y + 44}
                        textAnchor="middle"
                        fontSize="10"
                        fill={colors.text}
                        opacity="0.8"
                      >
                        {stockSummary.length} feed types
                      </text>
                    )}

                    {/* Flock count badge */}
                    {flockList.length > 0 && (
                      <g>
                        <circle cx={zone.x + zone.w - 14} cy={zone.y + 14} r="11" fill={colors.stroke} />
                        <text x={zone.x + zone.w - 14} y={zone.y + 18} textAnchor="middle" fontSize="9" fontWeight="700" fill="white">
                          {flockList.length}
                        </text>
                      </g>
                    )}

                    {/* Alert badge */}
                    {alertCount > 0 && (
                      <g>
                        <circle cx={zone.x + 14} cy={zone.y + 14} r="11" fill="#ef4444" />
                        <text x={zone.x + 14} y={zone.y + 18} textAnchor="middle" fontSize="9" fontWeight="700" fill="white">
                          !
                        </text>
                      </g>
                    )}

                    {/* Capacity bar (for bird houses) */}
                    {zone.capacity > 0 && birds > 0 && (
                      <g>
                        <rect x={zone.x + 10} y={zone.y + zone.h - 18} width={zone.w - 20} height="6" rx="3" fill="white" opacity="0.6" />
                        <rect
                          x={zone.x + 10}
                          y={zone.y + zone.h - 18}
                          width={Math.min((zone.w - 20) * (birds / zone.capacity), zone.w - 20)}
                          height="6"
                          rx="3"
                          fill={birds / zone.capacity > 0.9 ? "#ef4444" : birds / zone.capacity > 0.7 ? "#f59e0b" : colors.stroke}
                        />
                        <text
                          x={zone.x + zone.w / 2}
                          y={zone.y + zone.h - 22}
                          textAnchor="middle"
                          fontSize="8"
                          fill={colors.text}
                          opacity="0.7"
                        >
                          {Math.min(100, Math.round((birds / zone.capacity) * 100))}% capacity
                        </text>
                      </g>
                    )}

                    {/* Hover chevron */}
                    {isHovered && (
                      <text
                        x={zone.x + zone.w / 2}
                        y={zone.y + zone.h / 2 + 5}
                        textAnchor="middle"
                        fontSize="10"
                        fill={colors.text}
                        opacity="0.6"
                      >
                        Click for details
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Compass rose */}
              <g transform="translate(610, 460)">
                <circle cx="0" cy="0" r="18" fill="white" stroke="#cbd5e1" strokeWidth="1.5" opacity="0.9" />
                <text x="0" y="-6" textAnchor="middle" fontSize="8" fill="#64748b" fontWeight="700">N</text>
                <text x="0" y="12" textAnchor="middle" fontSize="7" fill="#94a3b8">S</text>
                <text x="-10" y="4" textAnchor="middle" fontSize="7" fill="#94a3b8">W</text>
                <text x="10" y="4" textAnchor="middle" fontSize="7" fill="#94a3b8">E</text>
                <line x1="0" y1="-4" x2="0" y2="4" stroke="#64748b" strokeWidth="1" />
                <line x1="-4" y1="0" x2="4" y2="0" stroke="#64748b" strokeWidth="1" />
              </g>
            </svg>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Flocks</p>
            <p className="text-2xl font-bold mt-1">{flocks?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Birds</p>
            <p className="text-2xl font-bold mt-1">{flocks?.reduce((s, f) => s + f.birdCount, 0).toLocaleString() ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Zones Active</p>
            <p className="text-2xl font-bold mt-1">{Object.keys(zoneFlocks).length}</p>
          </CardContent>
        </Card>
        <Card className={`border-l-4 ${unreadAlerts > 0 ? "border-l-red-500" : "border-l-green-500"}`}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Active Alerts</p>
            <p className={`text-2xl font-bold mt-1 ${unreadAlerts > 0 ? "text-red-600" : "text-green-600"}`}>
              {unreadAlerts}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Flock List Cards */}
      <div>
        <h2 className="text-lg font-bold mb-3">All Flocks</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {flocks?.map(flock => {
            const zone = ZONES.find(z => z.id === assignFlockToZone(flock));
            const colors = zone ? ZONE_COLORS[zone.type] : ZONE_COLORS.broiler;
            return (
              <Card
                key={flock.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  if (zone) {
                    setSelectedZone(zone);
                    setSheetOpen(true);
                  }
                }}
              >
                <CardHeader className="pb-2 flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{flock.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{flock.breed || "Unknown breed"}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors.badge}`}>
                    {zone?.label ?? "Unassigned"}
                  </span>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Bird className="w-4 h-4" />
                      <span className="font-semibold text-foreground">{flock.birdCount.toLocaleString()} birds</span>
                    </div>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                      flock.status === "approved" ? "bg-green-100 text-green-700" :
                      flock.status === "rejected" ? "bg-red-100 text-red-700" :
                      "bg-amber-100 text-amber-700"
                    }`}>
                      {flock.status}
                    </span>
                  </div>
                  {flock.startDate && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Started {format(new Date(flock.startDate), "MMM d, yyyy")}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Drill-down Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedZone && (
            <>
              <SheetHeader className="mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: ZONE_COLORS[selectedZone.type].fill, border: `2px solid ${ZONE_COLORS[selectedZone.type].stroke}` }}
                  >
                    {(() => {
                      const Icon = ZONE_ICONS[selectedZone.type];
                      return <Icon className="w-5 h-5" style={{ color: ZONE_COLORS[selectedZone.type].stroke }} />;
                    })()}
                  </div>
                  <div>
                    <SheetTitle>{selectedZone.label}</SheetTitle>
                    <p className="text-sm text-muted-foreground capitalize">{selectedZone.type} zone</p>
                  </div>
                </div>
              </SheetHeader>

              {/* Zone Stats */}
              {selectedZone.capacity > 0 && (
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <Card className="bg-muted/30">
                    <CardContent className="pt-3 pb-2">
                      <p className="text-xs text-muted-foreground font-medium">Birds in Zone</p>
                      <p className="text-xl font-bold">{totalBirdsInZone.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardContent className="pt-3 pb-2">
                      <p className="text-xs text-muted-foreground font-medium">Capacity Used</p>
                      <p className={`text-xl font-bold ${occupancyPct > 90 ? "text-red-600" : occupancyPct > 70 ? "text-amber-600" : "text-green-600"}`}>
                        {occupancyPct}%
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Feed Store details */}
              {selectedZone.type === "feed" && stockSummary && (
                <div className="mb-5">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Wheat className="w-4 h-4" /> Feed Stock Status
                  </h3>
                  <div className="space-y-2">
                    {(stockSummary as any[]).map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/40">
                        <div>
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.category}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold ${s.isCriticalStock ? "text-red-600" : s.isLowStock ? "text-amber-600" : "text-green-600"}`}>
                            {s.stockBalance} {s.unit}
                          </p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${s.isCriticalStock ? "bg-red-100 text-red-700" : s.isLowStock ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                            {s.isCriticalStock ? "Critical" : s.isLowStock ? "Low" : "OK"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Flocks in this zone */}
              {selectedFlocks.length > 0 && (
                <div className="mb-5">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Bird className="w-4 h-4" /> Flocks ({selectedFlocks.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedFlocks.map(flock => (
                      <div key={flock.id} className="p-3 rounded-lg bg-muted/40">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-sm">{flock.name}</p>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            flock.status === "approved" ? "bg-green-100 text-green-700" :
                            flock.status === "rejected" ? "bg-red-100 text-red-700" :
                            "bg-amber-100 text-amber-700"
                          }`}>
                            {flock.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <span>Breed: <span className="font-medium text-foreground">{flock.breed || "—"}</span></span>
                          <span>Birds: <span className="font-medium text-foreground">{flock.birdCount.toLocaleString()}</span></span>
                          {flock.startDate && (
                            <span>Started: <span className="font-medium text-foreground">{format(new Date(flock.startDate), "MMM d, yyyy")}</span></span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent egg production */}
              {recentEggsForZone.length > 0 && (
                <div className="mb-5">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Egg className="w-4 h-4" /> Recent Egg Production
                  </h3>
                  <div className="space-y-1.5">
                    {recentEggsForZone.map(ep => (
                      <div key={ep.id} className="flex justify-between items-center text-sm p-2 rounded-lg bg-muted/30">
                        <span className="text-muted-foreground">{format(parseLocalDate(ep.date), "MMM d, yyyy")}</span>
                        <span className="font-bold">{ep.quantity.toLocaleString()} eggs</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent sales */}
              {recentSalesForZone.length > 0 && (
                <div className="mb-5">
                  <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> Recent Sales
                  </h3>
                  <div className="space-y-1.5">
                    {recentSalesForZone.map(s => (
                      <div key={s.id} className="flex justify-between items-center text-sm p-2 rounded-lg bg-muted/30">
                        <span className="text-muted-foreground">{format(parseLocalDate(s.date), "MMM d, yyyy")}</span>
                        <span className="font-bold text-green-600">FRW {parseFloat(s.totalAmount).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty state */}
              {selectedFlocks.length === 0 && selectedZone.type !== "feed" && (
                <div className="text-center py-8 text-muted-foreground">
                  <Bird className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No flocks assigned to this zone</p>
                </div>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
