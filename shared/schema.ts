import { pgTable, text, serial, integer, boolean, timestamp, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/chat";

// === Users & Auth ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("viewer"), // admin, manager, viewer
  name: text("name"),
});

export const farms = pgTable("farms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location"),
});

export const flocks = pgTable("flocks", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").references(() => farms.id).notNull(),
  name: text("name").notNull(),
  birdCount: integer("bird_count").notNull().default(0),
  breed: text("breed"),
  startDate: date("start_date"), // YYYY-MM-DD
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  approvedBy: integer("approved_by").references(() => users.id),
});

export const feedTypes = pgTable("feed_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  unit: text("unit").notNull().default("kg"),
  reorderPoint: integer("reorder_point").notNull().default(100),
  minimumStockLevel: integer("minimum_stock_level").notNull().default(50),
  costPerUnit: numeric("cost_per_unit").notNull().default("0"),
  leadTimeDays: integer("lead_time_days").default(3),
  category: text("category"), // Starter, Grower, Layer, Ingredient
});

export const feedPurchases = pgTable("feed_purchases", {
  id: serial("id").primaryKey(),
  feedTypeId: integer("feed_type_id").references(() => feedTypes.id).notNull(),
  feedName: text("feed_name"), // e.g., Brand X Broiler
  quantity: numeric("quantity").notNull(), // in kg/bags
  unitPrice: numeric("unit_price").notNull(),
  totalCost: numeric("total_cost").notNull(),
  supplier: text("supplier"),
  date: date("date").notNull(),
  batchNo: text("batch_no"),
  expiryDate: date("expiry_date"),
  storageLocation: text("storage_location"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  approvedBy: integer("approved_by").references(() => users.id),
  feedType: text("feed_type"), // Starter, Grower, Layer, Ingredient
});

export const feedConsumption = pgTable("feed_consumption", {
  id: serial("id").primaryKey(),
  flockId: integer("flock_id").references(() => flocks.id).notNull(),
  feedTypeId: integer("feed_type_id").references(() => feedTypes.id).notNull(),
  quantity: integer("quantity").notNull(), // in kg
  date: date("date").notNull(),
});

export const eggProduction = pgTable("egg_production", {
  id: serial("id").primaryKey(),
  flockId: integer("flock_id").references(() => flocks.id).notNull(),
  date: date("date").notNull(),
  quantity: integer("quantity").notNull(), // eggs produced
  damaged: integer("damaged").default(0),
});

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  flockId: integer("flock_id").references(() => flocks.id), // optional if general sale
  quantity: integer("quantity").notNull(), // eggs sold
  pricePerUnit: numeric("price_per_unit").notNull(),
  totalAmount: numeric("total_amount").notNull(),
  buyer: text("buyer"),
  type: text("type").default("eggs"), // eggs, chicken, manure
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  category: text("category").notNull(), // feed, labor, medicine, utility, chicks_purchase
  amount: numeric("amount").notNull(),
  notes: text("notes"),
  farmId: integer("farm_id").references(() => farms.id),
});

export const incomes = pgTable("incomes", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  amount: numeric("amount").notNull(),
  date: date("date").notNull(),
  description: text("description"),
  category: text("category").notNull(), // Egg Sales, Broiler Sales, By-products, Other
  status: text("status").notNull().default("Paid"), // Paid, Pending
});

export const rawMaterials = pgTable("raw_materials", {
  id: serial("id").primaryKey(),
  materialName: text("material_name").notNull(),
  unit: text("unit").notNull().default("kg"), // kg, liter, bag, etc.
  currentStock: numeric("current_stock").notNull().default("0"),
});

export const rawMaterialPurchases = pgTable("raw_material_purchases", {
  id: serial("id").primaryKey(),
  rawMaterialId: integer("raw_material_id").references(() => rawMaterials.id).notNull(),
  materialName: text("material_name").notNull(),
  quantity: numeric("quantity").notNull(),
  unitPrice: numeric("unit_price").notNull(),
  totalCost: numeric("total_cost").notNull(),
  supplier: text("supplier"),
  date: date("date").notNull(),
});

export const rawMaterialUsage = pgTable("raw_material_usage", {
  id: serial("id").primaryKey(),
  rawMaterialId: integer("raw_material_id").references(() => rawMaterials.id).notNull(),
  materialName: text("material_name").notNull(),
  quantityUsed: numeric("quantity_used").notNull(),
  productionBatch: text("production_batch"),
  date: date("date").notNull(),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // low_feed, production_drop, health
  message: text("message").notNull(),
  severity: text("severity").default("medium"), // low, medium, high
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});


// === Relations ===
export const flockRelations = relations(flocks, ({ one, many }) => ({
  farm: one(farms, {
    fields: [flocks.farmId],
    references: [farms.id],
  }),
  production: many(eggProduction),
  consumption: many(feedConsumption),
}));

export const feedTypeRelations = relations(feedTypes, ({ many }) => ({
  purchases: many(feedPurchases),
  consumption: many(feedConsumption),
}));

// === Schemas ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertFarmSchema = createInsertSchema(farms).omit({ id: true });
export const insertFlockSchema = createInsertSchema(flocks).omit({ id: true });
export const insertFeedTypeSchema = createInsertSchema(feedTypes).omit({ id: true });
export const insertFeedPurchaseSchema = createInsertSchema(feedPurchases).omit({ id: true });
export const insertFeedConsumptionSchema = createInsertSchema(feedConsumption).omit({ id: true });
export const insertEggProductionSchema = createInsertSchema(eggProduction).omit({ id: true });
export const insertSaleSchema = createInsertSchema(sales).omit({ id: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true });
export const insertIncomeSchema = createInsertSchema(incomes).omit({ id: true });
export const insertRawMaterialSchema = createInsertSchema(rawMaterials).omit({ id: true });
export const insertRawMaterialPurchaseSchema = createInsertSchema(rawMaterialPurchases).omit({ id: true });
export const insertRawMaterialUsageSchema = createInsertSchema(rawMaterialUsage).omit({ id: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true, createdAt: true });

// === Types ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Farm = typeof farms.$inferSelect;
export type Flock = typeof flocks.$inferSelect;
export type FeedType = typeof feedTypes.$inferSelect;
export type FeedPurchase = typeof feedPurchases.$inferSelect;
export type FeedConsumption = typeof feedConsumption.$inferSelect;
export type EggProduction = typeof eggProduction.$inferSelect;
export type Sale = typeof sales.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type Income = typeof incomes.$inferSelect;
export type RawMaterial = typeof rawMaterials.$inferSelect;
export type InsertRawMaterial = z.infer<typeof insertRawMaterialSchema>;
export type RawMaterialPurchase = typeof rawMaterialPurchases.$inferSelect;
export type InsertRawMaterialPurchase = z.infer<typeof insertRawMaterialPurchaseSchema>;
export type RawMaterialUsage = typeof rawMaterialUsage.$inferSelect;
export type InsertRawMaterialUsage = z.infer<typeof insertRawMaterialUsageSchema>;
export type Alert = typeof alerts.$inferSelect;
