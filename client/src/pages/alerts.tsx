import { useAlerts, useMarkAlertRead } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, Check, Info, AlertTriangle, AlertOctagon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export default function AlertsPage() {
  const { data: alerts, isLoading } = useAlerts();
  const markRead = useMarkAlertRead();

  const getIcon = (severity: string) => {
    switch (severity) {
      case 'high': return AlertOctagon;
      case 'medium': return AlertTriangle;
      default: return Info;
    }
  };

  const getColor = (severity: string) => {
    switch (severity) {
      case 'high': return "text-destructive bg-destructive/10 border-destructive/20";
      case 'medium': return "text-amber-500 bg-amber-500/10 border-amber-500/20";
      default: return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    }
  };

  if (isLoading) return <div>Loading alerts...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-full text-primary">
          <Bell className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">Notifications & Alerts</h1>
          <p className="text-muted-foreground">Stay updated on critical farm events.</p>
        </div>
      </div>

      <div className="space-y-4">
        {alerts?.map((alert) => {
          const Icon = getIcon(alert.severity || 'low');
          const colorClass = getColor(alert.severity || 'low');

          return (
            <Card 
              key={alert.id} 
              className={cn(
                "transition-all duration-300 hover:shadow-md",
                !alert.isRead ? "border-l-4 border-l-primary bg-background" : "opacity-60 bg-muted/30"
              )}
            >
              <CardContent className="p-6 flex items-start gap-4">
                <div className={cn("p-2 rounded-lg border", colorClass)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg">{alert.type.replace('_', ' ').toUpperCase()}</h3>
                    <span className="text-xs text-muted-foreground">
                      {alert.createdAt ? formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true }) : 'Just now'}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1">{alert.message}</p>
                </div>
                {!alert.isRead && (
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="shrink-0 text-primary hover:text-primary hover:bg-primary/10"
                    onClick={() => markRead.mutate(alert.id)}
                    disabled={markRead.isPending}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Mark Read
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}

        {alerts?.length === 0 && (
          <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>All caught up! No active alerts.</p>
          </div>
        )}
      </div>
    </div>
  );
}
