import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { 
  InsertFlock, InsertFeedType, InsertFeedPurchase, 
  InsertFeedConsumption, InsertEggProduction, InsertSale, 
  InsertExpense 
} from "@shared/schema";

// --- FLOCKS ---
export function useFlocks() {
  return useQuery({
    queryKey: [api.flocks.list.path],
    queryFn: async () => {
      const res = await fetch(api.flocks.list.path);
      if (!res.ok) throw new Error("Failed to fetch flocks");
      return api.flocks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFlock) => {
      const res = await fetch(api.flocks.create.path, {
        method: api.flocks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create flock");
      return api.flocks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.flocks.list.path] }),
  });
}

// --- FEED ---
export function useFeedTypes() {
  return useQuery({
    queryKey: [api.feed.types.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.types.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed types");
      return api.feed.types.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFeedType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFeedType) => {
      const res = await fetch(api.feed.types.create.path, {
        method: api.feed.types.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create feed type");
      return api.feed.types.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.types.list.path] }),
  });
}

export function useFeedPurchases() {
  return useQuery({
    queryKey: [api.feed.purchases.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.purchases.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed purchases");
      return api.feed.purchases.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFeedPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFeedPurchase) => {
      const res = await fetch(api.feed.purchases.create.path, {
        method: api.feed.purchases.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log purchase");
      return api.feed.purchases.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.purchases.list.path] }),
  });
}

export function useFeedConsumption() {
  return useQuery({
    queryKey: [api.feed.consumption.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.consumption.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed consumption");
      return api.feed.consumption.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFeedConsumption() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFeedConsumption) => {
      const res = await fetch(api.feed.consumption.create.path, {
        method: api.feed.consumption.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log consumption");
      return api.feed.consumption.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.consumption.list.path] }),
  });
}

// --- EGGS ---
export function useEggProduction() {
  return useQuery({
    queryKey: [api.eggs.list.path],
    queryFn: async () => {
      const res = await fetch(api.eggs.list.path);
      if (!res.ok) throw new Error("Failed to fetch egg production");
      return api.eggs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateEggProduction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertEggProduction) => {
      const res = await fetch(api.eggs.create.path, {
        method: api.eggs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log production");
      return api.eggs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eggs.list.path] }),
  });
}

// --- SALES ---
export function useSales() {
  return useQuery({
    queryKey: [api.sales.list.path],
    queryFn: async () => {
      const res = await fetch(api.sales.list.path);
      if (!res.ok) throw new Error("Failed to fetch sales");
      return api.sales.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertSale) => {
      const res = await fetch(api.sales.create.path, {
        method: api.sales.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create sale");
      return api.sales.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.sales.list.path] }),
  });
}

// --- EXPENSES ---
export function useExpenses() {
  return useQuery({
    queryKey: [api.expenses.list.path],
    queryFn: async () => {
      const res = await fetch(api.expenses.list.path);
      if (!res.ok) throw new Error("Failed to fetch expenses");
      return api.expenses.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertExpense) => {
      const res = await fetch(api.expenses.create.path, {
        method: api.expenses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create expense");
      return api.expenses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] }),
  });
}

// --- ALERTS ---
export function useAlerts() {
  return useQuery({
    queryKey: [api.alerts.list.path],
    queryFn: async () => {
      const res = await fetch(api.alerts.list.path);
      if (!res.ok) throw new Error("Failed to fetch alerts");
      return api.alerts.list.responses[200].parse(await res.json());
    },
    refetchInterval: 30000, // Check for new alerts every 30s
  });
}

export function useMarkAlertRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.alerts.markRead.path, { id });
      const res = await fetch(url, {
        method: api.alerts.markRead.method,
      });
      if (!res.ok) throw new Error("Failed to mark alert read");
      return api.alerts.markRead.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.alerts.list.path] }),
  });
}

// --- DASHBOARD ---
export function useDashboardStats() {
  return useQuery({
    queryKey: [api.reports.dashboard.path],
    queryFn: async () => {
      const res = await fetch(api.reports.dashboard.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.reports.dashboard.responses[200].parse(await res.json());
    },
  });
}
