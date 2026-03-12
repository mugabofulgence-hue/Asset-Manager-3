import { useDashboardStats, useAlerts } from "@/hooks/use-farm-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Bird, Egg, Wheat, AlertTriangle, TrendingUp, DollarSign } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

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

  // Mock data for chart - in a real app this would come from the API
  const productionData = [
    { name: 'Mon', eggs: 4000 },
    { name: 'Tue', eggs: 3000 },
    { name: 'Wed', eggs: 2000 },
    { name: 'Thu', eggs: 2780 },
    { name: 'Fri', eggs: 1890 },
    { name: 'Sat', eggs: 2390 },
    { name: 'Sun', eggs: 3490 },
  ];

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
            <CardTitle>Production Trends</CardTitle>
            <CardDescription>Daily egg production over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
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
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `${value}`} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="eggs" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorEggs)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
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
