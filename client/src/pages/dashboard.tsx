import { useDashboardStats, useAlerts, useEggProduction } from "@/hooks/use-farm-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Bird, Egg, Wheat, AlertTriangle, TrendingUp, DollarSign } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { useMemo } from "react";
import { format, subDays } from "date-fns";

function StatCard({ title, value, icon: Icon, trend, className, info }: any) {
  return (
    <Card className={cn("overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              {info && (
                <TooltipProvider>
                  <UITooltip>
                    <TooltipTrigger>
                      <Info className="w-3 h-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">{info}</p>
                    </TooltipContent>
                  </UITooltip>
                </TooltipProvider>
              )}
            </div>
            <p className="text-3xl font-bold font-display">{value}</p>
          </div>
          <div className={cn("p-3 rounded-xl bg-background/50 backdrop-blur-sm", className?.includes("bg-primary") ? "text-primary-foreground" : "text-primary")}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 mr-1 text-emerald-500" />
            <span className="text-emerald-500 font-medium">{trend}</span>
            <span className="text-muted-foreground ml-1">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats() as { data: any, isLoading: boolean };
  const { data: alerts } = useAlerts();
  const { data: eggRecords = [] } = useEggProduction();

  // Build a 14-day rolling production trend from real egg production data
  const productionData = useMemo(() => {
    const today = new Date();
    // Sum good (non-damaged) eggs per date: production eggs = quantity - damaged
    const byDate: Record<string, number> = {};
    for (const rec of eggRecords) {
      const key = rec.date;
      const goodEggs = rec.quantity - (rec.damaged ?? 0);
      byDate[key] = (byDate[key] || 0) + goodEggs;
    }
    // Build 14-day window (oldest → newest)
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = subDays(today, 13 - i);
      const key = format(d, "yyyy-MM-dd");
      return {
        name: format(d, "MMM d"),
        eggs: byDate[key] ?? 0,
      };
    });
    // If all zeros, return empty array so we can show a message
    return days;
  }, [eggRecords]);

  const hasProductionData = productionData.some(d => d.eggs > 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Farm Overview</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening on the farm today.</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-600 rounded-full text-sm font-bold border border-emerald-200">
            <DollarSign className="w-4 h-4" />
            <span>Net Profit: FRW {stats?.totalProfit?.toLocaleString() ?? "0"}</span>
          </div>
          {stats?.lowStockAlerts ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive rounded-full text-sm font-medium animate-pulse">
              <AlertTriangle className="w-4 h-4" />
              <span>{stats.lowStockAlerts} Low Stock Alerts</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Birds" 
          value={stats?.totalBirds?.toLocaleString() ?? "0"} 
          icon={Bird} 
          className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200"
        />
        <StatCard 
          title="Total Eggs Produced" 
          value={stats?.totalEggProduction?.toLocaleString() ?? "0"} 
          icon={Egg} 
          className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200"
        />
        <StatCard 
          title="Total Sales" 
          value={`FRW ${stats?.totalSalesAmount?.toLocaleString() ?? "0"}`}
          icon={DollarSign} 
          info="Total revenue from egg and bird sales."
          className="bg-gradient-to-br from-violet-50 to-violet-100 border-violet-200"
        />
        <StatCard 
          title="Total Expenses" 
          value={`FRW ${(Number(stats?.totalExpensesAmount || 0) + Number(stats?.totalFeedExpensesAmount || 0)).toLocaleString()}`}
          icon={TrendingUp} 
          info="Combined cost of feed purchases and operating expenses."
          className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200"
        />
      </div>

      {/* Financial Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-4 shadow-md border-border/50 bg-muted/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              Financial Breakdown (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Gross Revenue</p>
                <p className="text-xl font-bold text-emerald-600">FRW {stats?.financialSummary?.grossRevenue?.toLocaleString() ?? "0"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Feed Costs</p>
                <p className="text-xl font-bold text-rose-600">-FRW {stats?.financialSummary?.feedExpenses?.toLocaleString() ?? "0"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Operating Expenses</p>
                <p className="text-xl font-bold text-rose-600">-FRW {stats?.financialSummary?.operatingExpenses?.toLocaleString() ?? "0"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Net Profit</p>
                <p className="text-2xl font-black text-emerald-700">FRW {stats?.financialSummary?.netProfit?.toLocaleString() ?? "0"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        <StatCard 
          title="Eggs Today" 
          value={stats?.eggProductionToday?.toLocaleString() ?? "0"} 
          icon={Activity} 
          trend="+5.2%"
          className="bg-muted/50 border-border"
        />
        <StatCard 
          title="Feed Stock" 
          value={`${stats?.feedStock?.reduce((acc: any, curr: any) => acc + curr.quantity, 0)?.toLocaleString() ?? "0"} kg`}
          icon={Wheat} 
          className="bg-muted/50 border-border"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Egg className="w-4 h-4 text-amber-500" />
              Production Trends
            </CardTitle>
            <CardDescription>Daily good eggs (produced − damaged) — last 14 days (your records only)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {hasProductionData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productionData}>
                    <defs>
                      <linearGradient id="colorEggs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="name"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      interval={1}
                    />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => v.toLocaleString()}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number) => [value.toLocaleString() + " eggs", "Good Eggs (produced − damaged)"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="eggs"
                      stroke="hsl(var(--accent))"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorEggs)"
                      dot={{ r: 4, fill: "hsl(var(--accent))", strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                  <Egg className="w-10 h-10 opacity-20" />
                  <p className="text-sm font-medium">No egg production records yet</p>
                  <p className="text-xs">Records you add in the Eggs tab will appear here automatically.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alerts & Activities */}
        <div className="space-y-6">
          <Card className="shadow-lg border-border/50 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts?.slice(0, 5).map((alert) => (
                  <div key={alert.id} className={cn(
                    "p-3 rounded-lg border flex gap-3 items-start transition-all",
                    alert.severity === 'high' ? "bg-destructive/5 border-destructive/20" : "bg-muted/50 border-border"
                  )}>
                    <div className={cn(
                      "mt-0.5 w-2 h-2 rounded-full shrink-0",
                      alert.severity === 'high' ? "bg-destructive" : "bg-primary"
                    )} />
                    <div>
                      <p className="text-sm font-medium">{alert.type.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                    </div>
                  </div>
                ))}
                {(!alerts || alerts.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No active alerts. System healthy.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
