import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, Bird, Wheat, Egg, BadgeDollarSign, 
  Receipt, Bell, LogOut, Menu, X, Activity, DollarSign, Map, BarChart3, FlaskConical, Users
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAlerts } from "@/hooks/use-farm-data";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logoutMutation, user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: alerts } = useAlerts();

  const unreadAlerts = alerts?.filter(a => !a.isRead).length || 0;
  const isAdmin = user?.role === 'admin';

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/flocks", label: "Flocks", icon: Bird },
    { href: "/feed", label: "Feed Inventory", icon: Wheat },
    { href: "/eggs", label: "Egg Production", icon: Egg },
    { href: "/sales", label: "Sales", icon: BadgeDollarSign },
    { href: "/expenses", label: "Expenses", icon: Receipt },
    { href: "/financial", label: "Financial", icon: DollarSign },
    { href: "/farm-map", label: "Farm Map", icon: Map },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/raw-materials", label: "Raw Materials", icon: FlaskConical },
    { href: "/alerts", label: "Alerts", icon: Bell, badge: unreadAlerts > 0 ? unreadAlerts : null },
  ];

  const adminNavItems = [
    { href: "/admin/users", label: "User Management", icon: Users },
  ];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background flex flex-col md:flex-row">
        {/* Mobile Header */}
        <header className="md:hidden glass-header p-4 flex justify-between items-center">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-primary">
            <Activity className="w-6 h-6" />
            <span>PoultryManager</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </header>

        {/* Sidebar Navigation */}
        <aside className={cn(
          "fixed inset-0 z-40 bg-card md:static md:w-64 md:flex-shrink-0 border-r border-border transition-transform duration-300 md:translate-x-0 flex flex-col",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}>
          <div className="p-6 hidden md:flex items-center gap-3 font-display text-2xl font-bold text-primary">
            <Activity className="w-8 h-8" />
            <span>PoultryMgr</span>
          </div>

          <div className="px-6 py-4 md:hidden flex justify-between items-center border-b">
            <span className="font-bold text-lg">Menu</span>
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}><X /></Button>
          </div>
          
          <div className="p-4">
            <div className="bg-primary/5 rounded-xl p-4 mb-6">
              <p className="text-xs font-semibold text-primary/60 uppercase tracking-wider mb-1">Farm</p>
              <h3 className="font-bold text-foreground">Sunny Side Up</h3>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer",
                  location === item.href 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
                )}>
                  <item.icon className={cn("w-5 h-5", location === item.href ? "text-primary-foreground" : "text-muted-foreground group-hover:text-secondary-foreground")} />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-auto bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}

            {isAdmin && (
              <>
                <div className="pt-3 pb-1 px-4">
                  <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">Admin</p>
                </div>
                {adminNavItems.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                    <div className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer",
                      location === item.href
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
                    )}>
                      <item.icon className={cn("w-5 h-5", location === item.href ? "text-primary-foreground" : "text-muted-foreground group-hover:text-secondary-foreground")} />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                ))}
              </>
            )}
          </nav>

          <div className="p-4 border-t border-border mt-auto">
            <div className="flex items-center gap-3 px-4 py-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">
                {user?.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name || user?.username}</p>
                <p className="text-xs text-muted-foreground truncate capitalize">{user?.role}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20"
              onClick={() => logoutMutation.mutate()}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-muted/30">
          <div className="max-w-7xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>
    </TooltipProvider>
  );
}
