import { db } from "./db";
import { 
  users, farms, flocks, feedTypes, feedPurchases, feedConsumption, 
  eggProduction, sales, expenses, incomes, rawMaterials, rawMaterialPurchases, rawMaterialUsage, alerts,
  type User, type Farm, type Flock, type FeedType, 
  type FeedPurchase, type FeedConsumption,
  type EggProduction, type Sale,
  type Expense, type Income, type RawMaterial, type RawMaterialPurchase, type RawMaterialUsage, type Alert,
  type InsertUser
} from "@shared/schema";
import { eq, sum, desc, sql, and, gte, inArray, isNull } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: number, data: Partial<User>): Promise<User>;

  // Farm
  getFarms(userId?: number): Promise<Farm[]>;
  createFarm(farm: any): Promise<Farm>;

  // Flock
  getFlocks(userId?: number): Promise<Flock[]>;
  getFlock(id: number): Promise<Flock | undefined>;
  createFlock(flock: any): Promise<Flock>;
  updateFlock(id: number, flock: any, userId?: number): Promise<Flock>;
  deleteFlock(id: number, userId?: number): Promise<void>;

  // Feed
  getFeedTypes(userId?: number): Promise<FeedType[]>;
  createFeedType(feedType: any): Promise<FeedType>;
  updateFeedType(id: number, feedType: any, userId?: number): Promise<FeedType>;
  deleteFeedType(id: number, userId?: number): Promise<void>;
  getFeedPurchases(userId?: number): Promise<FeedPurchase[]>;
  getFeedPurchase(id: number): Promise<FeedPurchase | undefined>;
  createFeedPurchase(purchase: any): Promise<FeedPurchase>;
  updateFeedPurchase(id: number, purchase: any, userId?: number): Promise<FeedPurchase>;
  deleteFeedPurchase(id: number, userId?: number): Promise<void>;
  getFeedConsumption(userId?: number): Promise<FeedConsumption[]>;
  createFeedConsumption(consumption: any): Promise<FeedConsumption>;
  deleteFeedConsumption(id: number, userId?: number): Promise<void>;
  getFeedStock(feedTypeId: number, userId?: number): Promise<number>;
  getAllFeedStockSummary(userId?: number): Promise<Array<FeedType & { stockBalance: number; isLowStock: boolean; isCriticalStock: boolean }>>;

  // Eggs
  getEggProduction(userId?: number): Promise<EggProduction[]>;
  createEggProduction(production: any): Promise<EggProduction>;
  updateEggProduction(id: number, data: any, userId?: number): Promise<EggProduction>;
  deleteEggProduction(id: number, userId?: number): Promise<void>;
  getEggStock(flockId?: number, userId?: number): Promise<number>;
  getEggProductionToday(userId?: number): Promise<number>;

  // Sales
  getSales(userId?: number): Promise<Sale[]>;
  getRecentSales(userId?: number): Promise<number>;
  createSale(sale: any): Promise<Sale>;
  updateSale(id: number, data: any, userId?: number): Promise<Sale>;
  deleteSale(id: number, userId?: number): Promise<void>;

  // Expenses
  getExpenses(userId?: number): Promise<Expense[]>;
  createExpense(expense: any): Promise<Expense>;
  updateExpense(id: number, data: any, userId?: number): Promise<Expense>;
  deleteExpense(id: number, userId?: number): Promise<void>;

  // Income
  getIncomes(userId?: number): Promise<Income[]>;
  createIncome(income: any): Promise<Income>;
  updateIncome(id: number, income: any, userId?: number): Promise<Income>;
  deleteIncome(id: number, userId?: number): Promise<void>;

  // Raw Materials
  getRawMaterials(userId?: number): Promise<RawMaterial[]>;
  getRawMaterial(id: number): Promise<RawMaterial | undefined>;
  createRawMaterial(material: any): Promise<RawMaterial>;
  updateRawMaterial(id: number, material: any, userId?: number): Promise<RawMaterial>;
  deleteRawMaterial(id: number, userId?: number): Promise<void>;

  // Raw Material Purchases
  getRawMaterialPurchases(userId?: number): Promise<RawMaterialPurchase[]>;
  createRawMaterialPurchase(purchase: any): Promise<RawMaterialPurchase>;
  deleteRawMaterialPurchase(id: number, userId?: number): Promise<void>;

  // Raw Material Usage
  getRawMaterialUsage(userId?: number): Promise<RawMaterialUsage[]>;
  createRawMaterialUsage(usage: any): Promise<RawMaterialUsage>;
  deleteRawMaterialUsage(id: number, userId?: number): Promise<void>;

  // Alerts
  getAlerts(userId?: number): Promise<Alert[]>;
  getUnreadAlertsCount(userId?: number): Promise<number>;
  createAlert(alert: any): Promise<Alert>;
  markAlertRead(id: number): Promise<Alert>;
  getExistingAlert(type: string, message: string, userId?: number): Promise<Alert | undefined>;
  
  // Stats
  getTotalBirds(userId?: number): Promise<number>;
  getTotalEggProduction(userId?: number): Promise<number>;
  getTotalSalesAmount(userId?: number): Promise<number>;
  getTotalExpensesAmount(userId?: number): Promise<number>;
  getTotalIncomesAmount(userId?: number): Promise<number>;
  getTotalFeedExpensesAmount(userId?: number): Promise<number>;
  getFinancialSummary(days?: number, userId?: number): Promise<{
    grossRevenue: number;
    feedExpenses: number;
    operatingExpenses: number;
    netProfit: number;
  }>;
}

// Helper: build strict userId filter — only returns records belonging to the given user
function userFilter(table: any, userId?: number) {
  if (userId === undefined) return undefined;
  return eq(table.userId, userId);
}

// Builds a WHERE clause: always filters by primary key, also by userId when provided
function ownerWhere(table: any, id: number, userId?: number) {
  if (userId !== undefined) return and(eq(table.id, id), eq(table.userId, userId));
  return eq(table.id, id);
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.username);
  }

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: number): Promise<void> {
    // Gather IDs of related entities owned by this user
    const userFarms = await db.select({ id: farms.id }).from(farms).where(eq(farms.userId, id));
    const farmIds = userFarms.map(f => f.id);

    const userFlocks = await db.select({ id: flocks.id }).from(flocks).where(eq(flocks.userId, id));
    const flockIds = userFlocks.map(f => f.id);

    const userFeedTypes = await db.select({ id: feedTypes.id }).from(feedTypes).where(eq(feedTypes.userId, id));
    const feedTypeIds = userFeedTypes.map(f => f.id);

    const userRawMaterials = await db.select({ id: rawMaterials.id }).from(rawMaterials).where(eq(rawMaterials.userId, id));
    const rawMaterialIds = userRawMaterials.map(r => r.id);

    // 1. Null-out approvedBy references from other users' records that point to this user
    await db.update(flocks).set({ approvedBy: null }).where(eq(flocks.approvedBy, id));
    await db.update(feedPurchases).set({ approvedBy: null }).where(eq(feedPurchases.approvedBy, id));

    // 2. Delete leaf records first (those with no dependents)
    await db.delete(alerts).where(eq(alerts.userId, id));
    await db.delete(incomes).where(eq(incomes.userId, id));

    // 3. Delete feed consumption (depends on flocks and feedTypes)
    if (flockIds.length > 0) {
      await db.delete(feedConsumption).where(inArray(feedConsumption.flockId, flockIds));
    }
    if (feedTypeIds.length > 0) {
      await db.delete(feedConsumption).where(inArray(feedConsumption.feedTypeId, feedTypeIds));
    }
    await db.delete(feedConsumption).where(eq(feedConsumption.userId, id));

    // 4. Delete egg production (depends on flocks)
    if (flockIds.length > 0) {
      await db.delete(eggProduction).where(inArray(eggProduction.flockId, flockIds));
    }
    await db.delete(eggProduction).where(eq(eggProduction.userId, id));

    // 5. Delete sales (depends on flocks)
    if (flockIds.length > 0) {
      await db.delete(sales).where(inArray(sales.flockId, flockIds));
    }
    await db.delete(sales).where(eq(sales.userId, id));

    // 6. Delete feed purchases (depends on feedTypes)
    if (feedTypeIds.length > 0) {
      await db.delete(feedPurchases).where(inArray(feedPurchases.feedTypeId, feedTypeIds));
    }
    await db.delete(feedPurchases).where(eq(feedPurchases.userId, id));

    // 7. Delete feedTypes
    if (feedTypeIds.length > 0) {
      await db.delete(feedTypes).where(inArray(feedTypes.id, feedTypeIds));
    }

    // 8. Delete flocks (depends on farms)
    if (flockIds.length > 0) {
      await db.delete(flocks).where(inArray(flocks.id, flockIds));
    }

    // 9. Delete expenses (depends on farms)
    if (farmIds.length > 0) {
      await db.delete(expenses).where(inArray(expenses.farmId, farmIds));
    }
    await db.delete(expenses).where(eq(expenses.userId, id));

    // 10. Delete farms
    if (farmIds.length > 0) {
      await db.delete(farms).where(inArray(farms.id, farmIds));
    }

    // 11. Delete raw material usage and purchases (depends on rawMaterials)
    if (rawMaterialIds.length > 0) {
      await db.delete(rawMaterialUsage).where(inArray(rawMaterialUsage.rawMaterialId, rawMaterialIds));
      await db.delete(rawMaterialPurchases).where(inArray(rawMaterialPurchases.rawMaterialId, rawMaterialIds));
    }
    await db.delete(rawMaterialUsage).where(eq(rawMaterialUsage.userId, id));
    await db.delete(rawMaterialPurchases).where(eq(rawMaterialPurchases.userId, id));

    // 12. Delete raw materials
    if (rawMaterialIds.length > 0) {
      await db.delete(rawMaterials).where(inArray(rawMaterials.id, rawMaterialIds));
    }

    // 13. Finally delete the user
    await db.delete(users).where(eq(users.id, id));
  }

  async getFarms(userId?: number): Promise<Farm[]> {
    const filter = userFilter(farms, userId);
    if (filter) return await db.select().from(farms).where(filter);
    return await db.select().from(farms);
  }

  async createFarm(farm: any): Promise<Farm> {
    const [newFarm] = await db.insert(farms).values(farm).returning();
    return newFarm;
  }

  async getFlocks(userId?: number): Promise<Flock[]> {
    const filter = userFilter(flocks, userId);
    if (filter) return await db.select().from(flocks).where(filter);
    return await db.select().from(flocks);
  }

  async getFlock(id: number): Promise<Flock | undefined> {
    const [flock] = await db.select().from(flocks).where(eq(flocks.id, id));
    return flock;
  }

  async createFlock(flock: any): Promise<Flock> {
    const [newFlock] = await db.insert(flocks).values(flock).returning();
    return newFlock;
  }

  async updateFlock(id: number, update: any, userId?: number): Promise<Flock> {
    const [updated] = await db.update(flocks).set(update).where(ownerWhere(flocks, id, userId)).returning();
    return updated;
  }

  async deleteFlock(id: number, userId?: number): Promise<void> {
    await db.delete(flocks).where(ownerWhere(flocks, id, userId));
  }

  async getFeedTypes(userId?: number): Promise<FeedType[]> {
    const filter = userFilter(feedTypes, userId);
    if (filter) return await db.select().from(feedTypes).where(filter);
    return await db.select().from(feedTypes);
  }

  async createFeedType(feedType: any): Promise<FeedType> {
    const [newType] = await db.insert(feedTypes).values(feedType).returning();
    return newType;
  }

  async updateFeedType(id: number, feedType: any, userId?: number): Promise<FeedType> {
    const [updated] = await db.update(feedTypes).set(feedType).where(ownerWhere(feedTypes, id, userId)).returning();
    return updated;
  }

  async deleteFeedType(id: number, userId?: number): Promise<void> {
    await db.delete(feedTypes).where(ownerWhere(feedTypes, id, userId));
  }

  async getFeedPurchases(userId?: number): Promise<FeedPurchase[]> {
    const filter = userFilter(feedPurchases, userId);
    if (filter) return await db.select().from(feedPurchases).where(filter).orderBy(desc(feedPurchases.date));
    return await db.select().from(feedPurchases).orderBy(desc(feedPurchases.date));
  }

  async getFeedPurchase(id: number): Promise<FeedPurchase | undefined> {
    const [purchase] = await db.select().from(feedPurchases).where(eq(feedPurchases.id, id));
    return purchase;
  }

  async createFeedPurchase(purchase: any): Promise<FeedPurchase> {
    const [newPurchase] = await db.insert(feedPurchases).values(purchase).returning();
    return newPurchase;
  }

  async updateFeedPurchase(id: number, update: any, userId?: number): Promise<FeedPurchase> {
    const [updated] = await db.update(feedPurchases).set(update).where(ownerWhere(feedPurchases, id, userId)).returning();
    return updated;
  }

  async deleteFeedPurchase(id: number, userId?: number): Promise<void> {
    await db.delete(feedPurchases).where(ownerWhere(feedPurchases, id, userId));
  }

  async getFeedConsumption(userId?: number): Promise<FeedConsumption[]> {
    const filter = userFilter(feedConsumption, userId);
    if (filter) return await db.select().from(feedConsumption).where(filter).orderBy(desc(feedConsumption.date));
    return await db.select().from(feedConsumption).orderBy(desc(feedConsumption.date));
  }

  async createFeedConsumption(consumption: any): Promise<FeedConsumption> {
    const [newConsumption] = await db.insert(feedConsumption).values(consumption).returning();
    return newConsumption;
  }

  async deleteFeedConsumption(id: number, userId?: number): Promise<void> {
    await db.delete(feedConsumption).where(ownerWhere(feedConsumption, id, userId));
  }

  async getFeedStock(feedTypeId: number, userId?: number): Promise<number> {
    const purchaseFilter = userId !== undefined
      ? and(eq(feedPurchases.feedTypeId, feedTypeId), eq(feedPurchases.userId, userId))
      : eq(feedPurchases.feedTypeId, feedTypeId);

    const consumptionFilter = userId !== undefined
      ? and(eq(feedConsumption.feedTypeId, feedTypeId), eq(feedConsumption.userId, userId))
      : eq(feedConsumption.feedTypeId, feedTypeId);

    const [purchased] = await db.select({ value: sum(feedPurchases.quantity) })
      .from(feedPurchases)
      .where(purchaseFilter);
    
    const [consumed] = await db.select({ value: sum(feedConsumption.quantity) })
      .from(feedConsumption)
      .where(consumptionFilter);

    const totalPurchased = Number(purchased?.value) || 0;
    const totalConsumed = Number(consumed?.value) || 0;
    return totalPurchased - totalConsumed;
  }

  async getAllFeedStockSummary(userId?: number) {
    const types = await this.getFeedTypes(userId);
    return await Promise.all(types.map(async (type) => {
      const stockBalance = await this.getFeedStock(type.id, userId);
      const minLevel = type.minimumStockLevel ?? 50;
      const reorder = type.reorderPoint ?? 100;
      return {
        ...type,
        stockBalance,
        isCriticalStock: stockBalance <= minLevel,
        isLowStock: stockBalance <= reorder,
      };
    }));
  }

  async getEggProduction(userId?: number): Promise<EggProduction[]> {
    const filter = userFilter(eggProduction, userId);
    if (filter) return await db.select().from(eggProduction).where(filter).orderBy(desc(eggProduction.date));
    return await db.select().from(eggProduction).orderBy(desc(eggProduction.date));
  }

  async createEggProduction(production: any): Promise<EggProduction> {
    const [newProduction] = await db.insert(eggProduction).values(production).returning();
    return newProduction;
  }

  async updateEggProduction(id: number, data: any, userId?: number): Promise<EggProduction> {
    const [updated] = await db.update(eggProduction).set(data).where(ownerWhere(eggProduction, id, userId)).returning();
    return updated;
  }

  async deleteEggProduction(id: number, userId?: number): Promise<void> {
    await db.delete(eggProduction).where(ownerWhere(eggProduction, id, userId));
  }

  async getEggStock(flockId?: number, userId?: number): Promise<number> {
    const prodFilter = userId !== undefined
      ? and(
          flockId ? eq(eggProduction.flockId, flockId) : sql`true`,
          eq(eggProduction.userId, userId)
        )
      : flockId ? eq(eggProduction.flockId, flockId) : undefined;

    const salesFilter = userId !== undefined
      ? and(
          eq(sales.type, 'eggs'),
          flockId ? eq(sales.flockId, flockId) : sql`true`,
          eq(sales.userId, userId)
        )
      : and(
          eq(sales.type, 'eggs'),
          flockId ? eq(sales.flockId, flockId) : sql`true`
        );

    const [produced] = await db.select({ value: sum(eggProduction.quantity) })
      .from(eggProduction)
      .where(prodFilter);

    const [sold] = await db.select({ value: sum(sales.quantity) })
      .from(sales)
      .where(salesFilter);

    const totalProduced = Number(produced?.value) || 0;
    const totalSold = Number(sold?.value) || 0;
    return totalProduced - totalSold;
  }

  async getEggProductionToday(userId?: number): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const filter = userId !== undefined
      ? and(eq(eggProduction.date, today), eq(eggProduction.userId, userId))
      : eq(eggProduction.date, today);

    const [produced] = await db.select({ value: sum(eggProduction.quantity) })
      .from(eggProduction)
      .where(filter);
    return Number(produced?.value) || 0;
  }

  async getSales(userId?: number): Promise<Sale[]> {
    const filter = userFilter(sales, userId);
    if (filter) return await db.select().from(sales).where(filter).orderBy(desc(sales.date));
    return await db.select().from(sales).orderBy(desc(sales.date));
  }

  async getRecentSales(userId?: number): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    const filter = userId !== undefined
      ? and(gte(sales.date, dateStr), eq(sales.userId, userId))
      : gte(sales.date, dateStr);

    const [result] = await db.select({ value: sum(sales.totalAmount) })
      .from(sales)
      .where(filter);
    return Number(result?.value) || 0;
  }

  async createSale(sale: any): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async updateSale(id: number, data: any, userId?: number): Promise<Sale> {
    const [updated] = await db.update(sales).set(data).where(ownerWhere(sales, id, userId)).returning();
    return updated;
  }

  async deleteSale(id: number, userId?: number): Promise<void> {
    await db.delete(sales).where(ownerWhere(sales, id, userId));
  }

  async getExpenses(userId?: number): Promise<Expense[]> {
    const filter = userFilter(expenses, userId);
    if (filter) return await db.select().from(expenses).where(filter).orderBy(desc(expenses.date));
    return await db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async createExpense(expense: any): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async updateExpense(id: number, data: any, userId?: number): Promise<Expense> {
    const [updated] = await db.update(expenses).set(data).where(ownerWhere(expenses, id, userId)).returning();
    return updated;
  }

  async deleteExpense(id: number, userId?: number): Promise<void> {
    await db.delete(expenses).where(ownerWhere(expenses, id, userId));
  }

  async getIncomes(userId?: number): Promise<Income[]> {
    const filter = userFilter(incomes, userId);
    if (filter) return await db.select().from(incomes).where(filter).orderBy(desc(incomes.date));
    return await db.select().from(incomes).orderBy(desc(incomes.date));
  }

  async createIncome(income: any): Promise<Income> {
    const [newIncome] = await db.insert(incomes).values(income).returning();
    return newIncome;
  }

  async updateIncome(id: number, update: any, userId?: number): Promise<Income> {
    const [updated] = await db.update(incomes).set(update).where(ownerWhere(incomes, id, userId)).returning();
    return updated;
  }

  async deleteIncome(id: number, userId?: number): Promise<void> {
    await db.delete(incomes).where(ownerWhere(incomes, id, userId));
  }

  async getRawMaterials(userId?: number): Promise<RawMaterial[]> {
    const filter = userFilter(rawMaterials, userId);
    if (filter) return await db.select().from(rawMaterials).where(filter).orderBy(rawMaterials.materialName);
    return await db.select().from(rawMaterials).orderBy(rawMaterials.materialName);
  }

  async getRawMaterial(id: number): Promise<RawMaterial | undefined> {
    const [material] = await db.select().from(rawMaterials).where(eq(rawMaterials.id, id));
    return material;
  }

  async createRawMaterial(material: any): Promise<RawMaterial> {
    const [newMaterial] = await db.insert(rawMaterials).values(material).returning();
    return newMaterial;
  }

  async updateRawMaterial(id: number, update: any, userId?: number): Promise<RawMaterial> {
    const [updated] = await db.update(rawMaterials).set(update).where(ownerWhere(rawMaterials, id, userId)).returning();
    return updated;
  }

  async deleteRawMaterial(id: number, userId?: number): Promise<void> {
    await db.delete(rawMaterials).where(ownerWhere(rawMaterials, id, userId));
  }

  async getRawMaterialPurchases(userId?: number): Promise<RawMaterialPurchase[]> {
    const filter = userFilter(rawMaterialPurchases, userId);
    if (filter) return await db.select().from(rawMaterialPurchases).where(filter).orderBy(desc(rawMaterialPurchases.date));
    return await db.select().from(rawMaterialPurchases).orderBy(desc(rawMaterialPurchases.date));
  }

  async createRawMaterialPurchase(purchase: any): Promise<RawMaterialPurchase> {
    const [newPurchase] = await db.insert(rawMaterialPurchases).values(purchase).returning();
    const current = await this.getRawMaterial(purchase.rawMaterialId);
    if (current) {
      const newStock = parseFloat(current.currentStock) + parseFloat(purchase.quantity);
      await db.update(rawMaterials)
        .set({ currentStock: newStock.toString() })
        .where(eq(rawMaterials.id, purchase.rawMaterialId));
    }
    return newPurchase;
  }

  async deleteRawMaterialPurchase(id: number, userId?: number): Promise<void> {
    await db.delete(rawMaterialPurchases).where(ownerWhere(rawMaterialPurchases, id, userId));
  }

  async getRawMaterialUsage(userId?: number): Promise<RawMaterialUsage[]> {
    const filter = userFilter(rawMaterialUsage, userId);
    if (filter) return await db.select().from(rawMaterialUsage).where(filter).orderBy(desc(rawMaterialUsage.date));
    return await db.select().from(rawMaterialUsage).orderBy(desc(rawMaterialUsage.date));
  }

  async createRawMaterialUsage(usage: any): Promise<RawMaterialUsage> {
    const [newUsage] = await db.insert(rawMaterialUsage).values(usage).returning();
    const current = await this.getRawMaterial(usage.rawMaterialId);
    if (current) {
      const newStock = Math.max(0, parseFloat(current.currentStock) - parseFloat(usage.quantityUsed));
      await db.update(rawMaterials)
        .set({ currentStock: newStock.toString() })
        .where(eq(rawMaterials.id, usage.rawMaterialId));
    }
    return newUsage;
  }

  async deleteRawMaterialUsage(id: number, userId?: number): Promise<void> {
    await db.delete(rawMaterialUsage).where(ownerWhere(rawMaterialUsage, id, userId));
  }

  async getAlerts(userId?: number): Promise<Alert[]> {
    const filter = userFilter(alerts, userId);
    if (filter) return await db.select().from(alerts).where(filter).orderBy(desc(alerts.createdAt));
    return await db.select().from(alerts).orderBy(desc(alerts.createdAt));
  }

  async getUnreadAlertsCount(userId?: number): Promise<number> {
    const filter = userId !== undefined
      ? and(eq(alerts.isRead, false), eq(alerts.userId, userId))
      : eq(alerts.isRead, false);

    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(alerts)
      .where(filter);
    return Number(result?.count) || 0;
  }

  async createAlert(alert: any): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }

  async markAlertRead(id: number): Promise<Alert> {
    const [updated] = await db.update(alerts).set({ isRead: true }).where(eq(alerts.id, id)).returning();
    return updated;
  }

  async getExistingAlert(type: string, message: string, userId?: number): Promise<Alert | undefined> {
    const filter = userId !== undefined
      ? and(eq(alerts.type, type), eq(alerts.message, message), eq(alerts.isRead, false), eq(alerts.userId, userId))
      : and(eq(alerts.type, type), eq(alerts.message, message), eq(alerts.isRead, false));

    const [alert] = await db.select().from(alerts).where(filter);
    return alert;
  }

  async getTotalBirds(userId?: number): Promise<number> {
    const filter = userFilter(flocks, userId);
    const [result] = filter
      ? await db.select({ value: sum(flocks.birdCount) }).from(flocks).where(filter)
      : await db.select({ value: sum(flocks.birdCount) }).from(flocks);
    return Number(result?.value) || 0;
  }

  async getTotalEggProduction(userId?: number): Promise<number> {
    const filter = userFilter(eggProduction, userId);
    const [result] = filter
      ? await db.select({ value: sum(eggProduction.quantity) }).from(eggProduction).where(filter)
      : await db.select({ value: sum(eggProduction.quantity) }).from(eggProduction);
    return Number(result?.value) || 0;
  }

  async getTotalSalesAmount(userId?: number): Promise<number> {
    const filter = userFilter(sales, userId);
    const [result] = filter
      ? await db.select({ value: sum(sales.totalAmount) }).from(sales).where(filter)
      : await db.select({ value: sum(sales.totalAmount) }).from(sales);
    return Number(result?.value) || 0;
  }

  async getTotalExpensesAmount(userId?: number): Promise<number> {
    const filter = userFilter(expenses, userId);
    const [result] = filter
      ? await db.select({ value: sum(expenses.amount) }).from(expenses).where(filter)
      : await db.select({ value: sum(expenses.amount) }).from(expenses);
    return Number(result?.value) || 0;
  }

  async getTotalIncomesAmount(userId?: number): Promise<number> {
    const filter = userFilter(incomes, userId);
    const [result] = filter
      ? await db.select({ value: sum(incomes.amount) }).from(incomes).where(filter)
      : await db.select({ value: sum(incomes.amount) }).from(incomes);
    return Number(result?.value) || 0;
  }

  async getTotalFeedExpensesAmount(userId?: number): Promise<number> {
    const filter = userFilter(feedPurchases, userId);
    const [result] = filter
      ? await db.select({ value: sum(feedPurchases.totalCost) }).from(feedPurchases).where(filter)
      : await db.select({ value: sum(feedPurchases.totalCost) }).from(feedPurchases);
    return Number(result?.value) || 0;
  }

  async getFinancialSummary(days: number = 30, userId?: number): Promise<{
    grossRevenue: number;
    feedExpenses: number;
    operatingExpenses: number;
    netProfit: number;
  }> {
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);
    const dateStr = dateLimit.toISOString().split('T')[0];

    const salesFilter = userId !== undefined
      ? and(gte(sales.date, dateStr), eq(sales.userId, userId))
      : gte(sales.date, dateStr);

    const feedFilter = userId !== undefined
      ? and(gte(feedPurchases.date, dateStr), eq(feedPurchases.userId, userId))
      : gte(feedPurchases.date, dateStr);

    const expenseFilter = userId !== undefined
      ? and(gte(expenses.date, dateStr), eq(expenses.userId, userId))
      : gte(expenses.date, dateStr);

    const [salesResult] = await db.select({ value: sum(sales.totalAmount) }).from(sales).where(salesFilter);
    const [feedResult] = await db.select({ value: sum(feedPurchases.totalCost) }).from(feedPurchases).where(feedFilter);
    const [expenseResult] = await db.select({ value: sum(expenses.amount) }).from(expenses).where(expenseFilter);

    const grossRevenue = Number(salesResult?.value) || 0;
    const feedExpenses = Number(feedResult?.value) || 0;
    const operatingExpenses = Number(expenseResult?.value) || 0;
    const netProfit = grossRevenue - (feedExpenses + operatingExpenses);

    return { grossRevenue, feedExpenses, operatingExpenses, netProfit };
  }
}

export const storage = new DatabaseStorage();
