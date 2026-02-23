import { z } from "zod";
import { 
  insertUserSchema, insertFarmSchema, insertFlockSchema, 
  insertFeedTypeSchema, insertFeedPurchaseSchema, insertFeedConsumptionSchema,
  insertEggProductionSchema, insertSaleSchema, insertExpenseSchema, 
  insertIncomeSchema, insertAlertSchema,
  users, farms, flocks, feedTypes, feedPurchases, feedConsumption, 
  eggProduction, sales, expenses, incomes, alerts 
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  farms: {
    list: {
      method: 'GET' as const,
      path: '/api/farms' as const,
      responses: { 200: z.array(z.custom<typeof farms.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/farms' as const,
      input: insertFarmSchema,
      responses: { 201: z.custom<typeof farms.$inferSelect>() },
    },
  },
  flocks: {
    list: {
      method: 'GET' as const,
      path: '/api/flocks' as const,
      responses: { 200: z.array(z.custom<typeof flocks.$inferSelect>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/flocks/:id' as const,
      responses: { 
        200: z.custom<typeof flocks.$inferSelect>(),
        404: errorSchemas.notFound 
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/flocks' as const,
      input: insertFlockSchema,
      responses: { 201: z.custom<typeof flocks.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/flocks/:id' as const,
      input: insertFlockSchema.partial(),
      responses: { 200: z.custom<typeof flocks.$inferSelect>() },
    },
  },
  feed: {
    types: {
      list: {
        method: 'GET' as const,
        path: '/api/feed-types' as const,
        responses: { 200: z.array(z.custom<typeof feedTypes.$inferSelect>()) },
      },
      create: {
        method: 'POST' as const,
        path: '/api/feed-types' as const,
        input: insertFeedTypeSchema,
        responses: { 201: z.custom<typeof feedTypes.$inferSelect>() },
      },
    },
    purchases: {
      list: {
        method: 'GET' as const,
        path: '/api/feed-purchases' as const,
        responses: { 200: z.array(z.custom<typeof feedPurchases.$inferSelect>()) },
      },
      create: {
        method: 'POST' as const,
        path: '/api/feed-purchases' as const,
        input: insertFeedPurchaseSchema,
        responses: { 201: z.custom<typeof feedPurchases.$inferSelect>() },
      },
    },
    consumption: {
      list: {
        method: 'GET' as const,
        path: '/api/feed-consumption' as const,
        responses: { 200: z.array(z.custom<typeof feedConsumption.$inferSelect>()) },
      },
      create: {
        method: 'POST' as const,
        path: '/api/feed-consumption' as const,
        input: insertFeedConsumptionSchema,
        responses: { 201: z.custom<typeof feedConsumption.$inferSelect>() },
      },
    },
  },
  eggs: {
    list: {
      method: 'GET' as const,
      path: '/api/egg-production' as const,
      responses: { 200: z.array(z.custom<typeof eggProduction.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/egg-production' as const,
      input: insertEggProductionSchema,
      responses: { 201: z.custom<typeof eggProduction.$inferSelect>() },
    },
  },
  sales: {
    list: {
      method: 'GET' as const,
      path: '/api/sales' as const,
      responses: { 200: z.array(z.custom<typeof sales.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/sales' as const,
      input: insertSaleSchema,
      responses: { 201: z.custom<typeof sales.$inferSelect>() },
    },
  },
  expenses: {
    list: {
      method: 'GET' as const,
      path: '/api/expenses' as const,
      responses: { 200: z.array(z.custom<typeof expenses.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/expenses' as const,
      input: insertExpenseSchema,
      responses: { 201: z.custom<typeof expenses.$inferSelect>() },
    },
  },
  incomes: {
    list: {
      method: 'GET' as const,
      path: '/api/incomes' as const,
      responses: { 200: z.array(z.custom<typeof incomes.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/incomes' as const,
      input: insertIncomeSchema,
      responses: { 201: z.custom<typeof incomes.$inferSelect>() },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/incomes/:id' as const,
      input: insertIncomeSchema.partial(),
      responses: { 200: z.custom<typeof incomes.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/incomes/:id' as const,
      responses: { 204: z.any() },
    },
  },
  alerts: {
    list: {
      method: 'GET' as const,
      path: '/api/alerts' as const,
      responses: { 200: z.array(z.custom<typeof alerts.$inferSelect>()) },
    },
    markRead: {
      method: 'PATCH' as const,
      path: '/api/alerts/:id/read' as const,
      responses: { 200: z.custom<typeof alerts.$inferSelect>() },
    },
    triggerCheck: { // Manually trigger AI check
      method: 'POST' as const,
      path: '/api/alerts/check' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
  },
  reports: {
    dashboard: {
      method: 'GET' as const,
      path: '/api/dashboard-stats' as const,
      responses: { 
        200: z.object({
          totalBirds: z.number(),
          eggProductionToday: z.number(),
          feedStock: z.array(z.object({ name: z.string(), quantity: z.number(), reorderPoint: z.number() })),
          recentSales: z.number(),
          lowStockAlerts: z.number(),
        }) 
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
