import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiRequest } from "../lib/queryClient";
import type { 
  InsertFlock, InsertFeedType, InsertFeedPurchase, 
  InsertFeedConsumption, InsertEggProduction, InsertSale, 
  InsertExpense, InsertIncome, Income, Expense,
  Flock, FeedType, FeedPurchase, FeedConsumption, EggProduction, Sale, Alert,
  RawMaterial, InsertRawMaterial, RawMaterialPurchase, InsertRawMaterialPurchase,
  RawMaterialUsage, InsertRawMaterialUsage
} from "@shared/schema";

// --- FLOCKS ---
export function useFlocks() {
  return useQuery<Flock[]>({
    queryKey: [api.flocks.list.path],
    queryFn: async () => {
      const res = await fetch(api.flocks.list.path);
      if (!res.ok) throw new Error("Failed to fetch flocks");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.flocks.list.path] }),
  });
}

export function useUpdateFlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertFlock> }) => {
      const res = await fetch(buildUrl(api.flocks.update.path, { id }), {
        method: api.flocks.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update flock");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.flocks.list.path] }),
  });
}

export function useDeleteFlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/flocks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete flock");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.flocks.list.path] }),
  });
}

export function useApproveFlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/flocks/${id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to approve flock");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.flocks.list.path] }),
  });
}

// --- FEED ---
export function useFeedTypes() {
  return useQuery<FeedType[]>({
    queryKey: [api.feed.types.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.types.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed types");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.types.list.path] }),
  });
}

export function useUpdateFeedType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertFeedType> }) => {
      const res = await fetch(`/api/feed-types/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update feed type");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.types.list.path] }),
  });
}

export function useDeleteFeedType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/feed-types/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete feed type");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.types.list.path] }),
  });
}

export function useFeedPurchases() {
  return useQuery<FeedPurchase[]>({
    queryKey: [api.feed.purchases.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.purchases.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed purchases");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.purchases.list.path] }),
  });
}

export function useUpdateFeedPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertFeedPurchase> }) => {
      const res = await fetch(`/api/feed/purchases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update purchase");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.purchases.list.path] }),
  });
}

export function useDeleteFeedPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/feed/purchases/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete purchase");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.purchases.list.path] }),
  });
}

export function useApproveFeedPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/feed/purchases/${id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to approve purchase");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feed.purchases.list.path] }),
  });
}

export function useFeedConsumption() {
  return useQuery<FeedConsumption[]>({
    queryKey: [api.feed.consumption.list.path],
    queryFn: async () => {
      const res = await fetch(api.feed.consumption.list.path);
      if (!res.ok) throw new Error("Failed to fetch feed consumption");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.feed.consumption.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed/stock-summary"] });
    },
  });
}

export function useDeleteFeedConsumption() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/feed/consumption/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete consumption record");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.feed.consumption.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed/stock-summary"] });
    },
  });
}

// --- EGGS ---
export function useEggProduction() {
  return useQuery<EggProduction[]>({
    queryKey: [api.eggs.list.path],
    queryFn: async () => {
      const res = await fetch(api.eggs.list.path);
      if (!res.ok) throw new Error("Failed to fetch egg production");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eggs.list.path] }),
  });
}

export function useUpdateEggProduction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertEggProduction> }) => {
      const res = await fetch(`/api/eggs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update egg production");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eggs.list.path] }),
  });
}

export function useDeleteEggProduction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/eggs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete egg production record");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.eggs.list.path] }),
  });
}

// --- SALES ---
export function useSales() {
  return useQuery<Sale[]>({
    queryKey: [api.sales.list.path],
    queryFn: async () => {
      const res = await fetch(api.sales.list.path);
      if (!res.ok) throw new Error("Failed to fetch sales");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.sales.list.path] }),
  });
}

export function useUpdateSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertSale> }) => {
      const res = await fetch(`/api/sales/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update sale");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.sales.list.path] }),
  });
}

export function useDeleteSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/sales/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete sale");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.sales.list.path] }),
  });
}

// --- EXPENSES ---
export function useExpenses() {
  return useQuery<Expense[]>({
    queryKey: [api.expenses.list.path],
    queryFn: async () => {
      const res = await fetch(api.expenses.list.path);
      if (!res.ok) throw new Error("Failed to fetch expenses");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] }),
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertExpense> }) => {
      const res = await fetch(`/api/expenses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update expense");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] }),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete expense");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] }),
  });
}

// --- FEED STOCK SUMMARY ---
export function useFeedStockSummary() {
  return useQuery<any[]>({
    queryKey: ["/api/feed/stock-summary"],
    queryFn: async () => {
      const res = await fetch("/api/feed/stock-summary");
      if (!res.ok) throw new Error("Failed to fetch stock summary");
      return await res.json();
    },
    refetchInterval: 60000,
  });
}

// --- INCOMES ---
export function useIncomes() {
  return useQuery<Income[]>({
    queryKey: [api.incomes.list.path],
    queryFn: async () => {
      const res = await fetch(api.incomes.list.path);
      if (!res.ok) throw new Error("Failed to fetch incomes");
      return await res.json();
    },
  });
}

export function useCreateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (income: any) => apiRequest(api.incomes.create.method, api.incomes.create.path, income),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.incomes.list.path] }),
  });
}

export function useUpdateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, income }: { id: number, income: any }) => 
      apiRequest(api.incomes.update.method, buildUrl(api.incomes.update.path, { id }), income),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.incomes.list.path] }),
  });
}

export function useDeleteIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest(api.incomes.delete.method, buildUrl(api.incomes.delete.path, { id })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.incomes.list.path] }),
  });
}

// --- ALERTS ---
export function useAlerts() {
  return useQuery<Alert[]>({
    queryKey: [api.alerts.list.path],
    queryFn: async () => {
      const res = await fetch(api.alerts.list.path);
      if (!res.ok) throw new Error("Failed to fetch alerts");
      return await res.json();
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
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.alerts.list.path] }),
  });
}

// --- RAW MATERIALS ---
export function useRawMaterials() {
  return useQuery<RawMaterial[]>({
    queryKey: ["/api/raw-materials"],
    queryFn: async () => {
      const res = await fetch("/api/raw-materials");
      if (!res.ok) throw new Error("Failed to fetch raw materials");
      return await res.json();
    },
  });
}

export function useCreateRawMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRawMaterial) => {
      const res = await fetch("/api/raw-materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create raw material");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/raw-materials"] }),
  });
}

export function useUpdateRawMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertRawMaterial> }) => {
      const res = await fetch(`/api/raw-materials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update raw material");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/raw-materials"] }),
  });
}

export function useDeleteRawMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/raw-materials/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete raw material");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/raw-materials"] }),
  });
}

export function useRawMaterialPurchases() {
  return useQuery<RawMaterialPurchase[]>({
    queryKey: ["/api/raw-material-purchases"],
    queryFn: async () => {
      const res = await fetch("/api/raw-material-purchases");
      if (!res.ok) throw new Error("Failed to fetch raw material purchases");
      return await res.json();
    },
  });
}

export function useCreateRawMaterialPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRawMaterialPurchase) => {
      const res = await fetch("/api/raw-material-purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to record purchase");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/raw-material-purchases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/raw-materials"] });
    },
  });
}

export function useDeleteRawMaterialPurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/raw-material-purchases/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete purchase");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/raw-material-purchases"] });
    },
  });
}

export function useRawMaterialUsage() {
  return useQuery<RawMaterialUsage[]>({
    queryKey: ["/api/raw-material-usage"],
    queryFn: async () => {
      const res = await fetch("/api/raw-material-usage");
      if (!res.ok) throw new Error("Failed to fetch production usage");
      return await res.json();
    },
  });
}

export function useCreateRawMaterialUsage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRawMaterialUsage) => {
      const res = await fetch("/api/raw-material-usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to record production usage");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/raw-material-usage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/raw-materials"] });
    },
  });
}

export function useDeleteRawMaterialUsage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/raw-material-usage/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete usage record");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/raw-material-usage"] });
    },
  });
}

// --- DASHBOARD ---
export function useDashboardStats() {
  return useQuery<any>({
    queryKey: [api.reports.dashboard.path],
    queryFn: async () => {
      const res = await fetch(api.reports.dashboard.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return await res.json();
    },
  });
}
