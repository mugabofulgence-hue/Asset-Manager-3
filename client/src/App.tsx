import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import FlocksPage from "@/pages/flocks";
import FeedPage from "@/pages/feed";
import AlertsPage from "@/pages/alerts";
import Layout from "@/components/layout";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return <Redirect to="/auth" />;

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      <Route path="/">
        {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route path="/flocks">
        {() => <ProtectedRoute component={FlocksPage} />}
      </Route>
      <Route path="/feed">
        {() => <ProtectedRoute component={FeedPage} />}
      </Route>
      <Route path="/eggs">
        {() => <ProtectedRoute component={Dashboard} />} {/* Placeholder, reuse Dashboard for now */}
      </Route>
      <Route path="/sales">
        {() => <ProtectedRoute component={Dashboard} />} {/* Placeholder */}
      </Route>
      <Route path="/expenses">
        {() => <ProtectedRoute component={Dashboard} />} {/* Placeholder */}
      </Route>
      <Route path="/alerts">
        {() => <ProtectedRoute component={AlertsPage} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
