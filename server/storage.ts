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
import { eq, sum, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Farm
  getFarms(): Promise<Farm[]>;
  createFarm(farm: any): Promise<Farm>;

  // Flock
  getFlocks(): Promise<Flock[]>;
  getFlock(id: number): Promise<Flock | undefined>;
  createFlock(flock: any): Promise<Flock>;
  updateFlock(id: number, flock: any): Promise<Flock>;
  deleteFlock(id: number): Promise<void>;

  // Feed
  getFeedTypes(): Promise<FeedType[]>;
  createFeedType(feedType: any): Promise<FeedType>;
  getFeedPurchases(): Promise<FeedPurchase[]>;
  getFeedPurchase(id: number): Promise<FeedPurchase | undefined>;
  createFeedPurchase(purchase: any): Promise<FeedPurchase>;
  updateFeedPurchase(id: number, purchase: any): Promise<FeedPurchase>;
  deleteFeedPurchase(id: number): Promise<void>;
  getFeedConsumption(): Promise<FeedConsumption[]>;
  createFeedConsumption(consumption: any): Promise<FeedConsumption>;
  deleteFeedConsumption(id: number): Promise<void>;
  getFeedStock(feedTypeId: number): Promise<number>;
  getAllFeedStockSummary(): Promise<Array<FeedType & { stockBalance: number; isLowStock: boolean; isCriticalStock: boolean }>>;

  // Eggs
  getEggProduction(): Promise<EggProduction[]>;
  createEggProduction(production: any): Promise<EggProduction>;
  updateEggProduction(id: number, data: any): Promise<EggProduction>;
  deleteEggProduction(id: number): Promise<void>;
  getEggStock(flockId?: number): Promise<number>;
  getEggProductionToday(): Promise<number>;

  // Sales
  getSales(): Promise<Sale[]>;
  getRecentSales(): Promise<number>;
  createSale(sale: any): Promise<Sale>;
  updateSale(id: number, data: any): Promise<Sale>;
  deleteSale(id: number): Promise<void>;

  // Expenses
  getExpenses(): Promise<Expense[]>;
  createExpense(expense: any): Promise<Expense>;
  updateExpense(id: number, data: any): Promise<Expense>;
  deleteExpense(id: number): Promise<void>;

  // Income
  getIncomes(): Promise<Income[]>;
  createIncome(income: any): Promise<Income>;
  updateIncome(id: number, income: any): Promise<Income>;
  deleteIncome(id: number): Promise<void>;

  // Raw Materials
  getRawMaterials(): Promise<RawMaterial[]>;
  getRawMaterial(id: number): Promise<RawMaterial | undefined>;
  createRawMaterial(material: any): Promise<RawMaterial>;
  updateRawMaterial(id: number, material: any): Promise<RawMaterial>;
  deleteRawMaterial(id: number): Promise<void>;

  // Raw Material Purchases
  getRawMaterialPurchases(): Promise<RawMaterialPurchase[]>;
  createRawMaterialPurchase(purchase: any): Promise<RawMaterialPurchase>;
  deleteRawMaterialPurchase(id: number): Promise<void>;

  // Raw Material Usage
  getRawMaterialUsage(): Promise<RawMaterialUsage[]>;
  createRawMaterialUsage(usage: any): Promise<RawMaterialUsage>;
  deleteRawMaterialUsage(id: number): Promise<void>;

  // Alerts
  getAlerts(): Promise<Alert[]>;
  getUnreadAlertsCount(): Promise<number>;
  createAlert(alert: any): Promise<Alert>;
  markAlertRead(id: number): Promise<Alert>;
  getExistingAlert(type: string, message: string): Promise<Alert | undefined>;
  
  // Stats
  getTotalBirds(): Promise<number>;
  getTotalEggProduction(): Promise<number>;
  getTotalSalesAmount(): Promise<number>;
  getTotalExpensesAmount(): Promise<number>;
  getTotalIncomesAmount(): Promise<number>;
  getTotalFeedExpensesAmount(): Promise<number>;
  getFinancialSummary(days?: number): Promise<{
    grossRevenue: number;
    feedExpenses: number;
    operatingExpenses: number;
    netProfit: number;
  }>;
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

  async getFarms(): Promise<Farm[]> {
    return await db.select().from(farms);
  }

  async createFarm(farm: any): Promise<Farm> {
    const [newFarm] = await db.insert(farms).values(farm).returning();
    return newFarm;
  }

  async getFlocks(): Promise<Flock[]> {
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

  async updateFlock(id: number, update: any): Promise<Flock> {
    const [updated] = await db.update(flocks).set(update).where(eq(flocks.id, id)).returning();
    return updated;
  }

  async deleteFlock(id: number): Promise<void> {
    await db.delete(flocks).where(eq(flocks.id, id));
  }

  async getFeedTypes(): Promise<FeedType[]> {
    return await db.select().from(feedTypes);
  }

  async createFeedType(feedType: any): Promise<FeedType> {
    const [newType] = await db.insert(feedTypes).values(feedType).returning();
    return newType;
  }

  async getFeedPurchases(): Promise<FeedPurchase[]> {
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

  async updateFeedPurchase(id: number, update: any): Promise<FeedPurchase> {
    const [updated] = await db.update(feedPurchases).set(update).where(eq(feedPurchases.id, id)).returning();
    return updated;
  }

  async deleteFeedPurchase(id: number): Promise<void> {
    await db.delete(feedPurchases).where(eq(feedPurchases.id, id));
  }

  async getFeedConsumption(): Promise<FeedConsumption[]> {
    return await db.select().from(feedConsumption).orderBy(desc(feedConsumption.date));
  }

  async createFeedConsumption(consumption: any): Promise<FeedConsumption> {
    const [newConsumption] = await db.insert(feedConsumption).values(consumption).returning();
    return newConsumption;
  }

  async deleteFeedConsumption(id: number): Promise<void> {
    await db.delete(feedConsumption).where(eq(feedConsumption.id, id));
  }

  async getFeedStock(feedTypeId: number): Promise<number> {
    const [purchased] = await db.select({ value: sum(feedPurchases.quantity) })
      .from(feedPurchases)
      .where(eq(feedPurchases.feedTypeId, feedTypeId));
    
    const [consumed] = await db.select({ value: sum(feedConsumption.quantity) })
      .from(feedConsumption)
      .where(eq(feedConsumption.feedTypeId, feedTypeId));

    const totalPurchased = Number(purchased?.value) || 0;
    const totalConsumed = Number(consumed?.value) || 0;
    return totalPurchased - totalConsumed;
  }

  async getAllFeedStockSummary() {
    const types = await db.select().from(feedTypes);
    return await Promise.all(types.map(async (type) => {
      const stockBalance = await this.getFeedStock(type.id);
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

  async getEggProduction(): Promise<EggProduction[]> {
    return await db.select().from(eggProduction).orderBy(desc(eggProduction.date));
  }

  async createEggProduction(production: any): Promise<EggProduction> {
    const [newProduction] = await db.insert(eggProduction).values(production).returning();
    return newProduction;
  }

  async updateEggProduction(id: number, data: any): Promise<EggProduction> {
    const [updated] = await db.update(eggProduction).set(data).where(eq(eggProduction.id, id)).returning();
    return updated;
  }

  async deleteEggProduction(id: number): Promise<void> {
    await db.delete(eggProduction).where(eq(eggProduction.id, id));
  }

  async getEggStock(flockId?: number): Promise<number> {
    // This is approximate as sales might not be linked to flockId
    // If flockId is provided, we only count production from that flock
    // But sales might be general. For now, let's just do global stock if flockId is undefined
    
    let productionQuery = db.select({ value: sum(eggProduction.quantity) }).from(eggProduction);
    if (flockId) {
      productionQuery.where(eq(eggProduction.flockId, flockId));
    }
    const [produced] = await productionQuery;

    const [sold] = await db.select({ value: sum(sales.quantity) })
      .from(sales)
      .where(and(
        eq(sales.type, 'eggs'),
        flockId ? eq(sales.flockId, flockId) : sql`true`
      ));

    const totalProduced = Number(produced?.value) || 0;
    const totalSold = Number(sold?.value) || 0;
    return totalProduced - totalSold;
  }

  async getEggProductionToday(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const [produced] = await db.select({ value: sum(eggProduction.quantity) })
      .from(eggProduction)
      .where(eq(eggProduction.date, today));
    return Number(produced?.value) || 0;
  }

  async getSales(): Promise<Sale[]> {
    return await db.select().from(sales).orderBy(desc(sales.date));
  }

  async getRecentSales(): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    
    const [result] = await db.select({ value: sum(sales.totalAmount) })
      .from(sales)
      .where(gte(sales.date, dateStr));
    return Number(result?.value) || 0;
  }

  async createSale(sale: any): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async updateSale(id: number, data: any): Promise<Sale> {
    const [updated] = await db.update(sales).set(data).where(eq(sales.id, id)).returning();
    return updated;
  }

  async deleteSale(id: number): Promise<void> {
    await db.delete(sales).where(eq(sales.id, id));
  }

  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async createExpense(expense: any): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async updateExpense(id: number, data: any): Promise<Expense> {
    const [updated] = await db.update(expenses).set(data).where(eq(expenses.id, id)).returning();
    return updated;
  }

  async deleteExpense(id: number): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }

  async getIncomes(): Promise<Income[]> {
    return await db.select().from(incomes).orderBy(desc(incomes.date));
  }

  async createIncome(income: any): Promise<Income> {
    const [newIncome] = await db.insert(incomes).values(income).returning();
    return newIncome;
  }

  async updateIncome(id: number, update: any): Promise<Income> {
    const [updated] = await db.update(incomes).set(update).where(eq(incomes.id, id)).returning();
    return updated;
  }

  async deleteIncome(id: number): Promise<void> {
    await db.delete(incomes).where(eq(incomes.id, id));
  }

  async getRawMaterials(): Promise<RawMaterial[]> {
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

  async updateRawMaterial(id: number, update: any): Promise<RawMaterial> {
    const [updated] = await db.update(rawMaterials).set(update).where(eq(rawMaterials.id, id)).returning();
    return updated;
  }

  async deleteRawMaterial(id: number): Promise<void> {
    await db.delete(rawMaterials).where(eq(rawMaterials.id, id));
  }

  async getRawMaterialPurchases(): Promise<RawMaterialPurchase[]> {
    return await db.select().from(rawMaterialPurchases).orderBy(desc(rawMaterialPurchases.date));
  }

  async createRawMaterialPurchase(purchase: any): Promise<RawMaterialPurchase> {
    const [newPurchase] = await db.insert(rawMaterialPurchases).values(purchase).returning();
    // Increase the raw material's current stock
    const current = await this.getRawMaterial(purchase.rawMaterialId);
    if (current) {
      const newStock = parseFloat(current.currentStock) + parseFloat(purchase.quantity);
      await db.update(rawMaterials)
        .set({ currentStock: newStock.toString() })
        .where(eq(rawMaterials.id, purchase.rawMaterialId));
    }
    return newPurchase;
  }

  async deleteRawMaterialPurchase(id: number): Promise<void> {
    await db.delete(rawMaterialPurchases).where(eq(rawMaterialPurchases.id, id));
  }

  async getRawMaterialUsage(): Promise<RawMaterialUsage[]> {
    return await db.select().from(rawMaterialUsage).orderBy(desc(rawMaterialUsage.date));
  }

  async createRawMaterialUsage(usage: any): Promise<RawMaterialUsage> {
    const [newUsage] = await db.insert(rawMaterialUsage).values(usage).returning();
    // Decrease the raw material's current stock
    const current = await this.getRawMaterial(usage.rawMaterialId);
    if (current) {
      const newStock = Math.max(0, parseFloat(current.currentStock) - parseFloat(usage.quantityUsed));
      await db.update(rawMaterials)
        .set({ currentStock: newStock.toString() })
        .where(eq(rawMaterials.id, usage.rawMaterialId));
    }
    return newUsage;
  }

  async deleteRawMaterialUsage(id: number): Promise<void> {
    await db.delete(rawMaterialUsage).where(eq(rawMaterialUsage.id, id));
  }

  async getAlerts(): Promise<Alert[]> {
    return await db.select().from(alerts).orderBy(desc(alerts.createdAt));
  }

  async getUnreadAlertsCount(): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(alerts)
      .where(eq(alerts.isRead, false));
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

  async getExistingAlert(type: string, message: string): Promise<Alert | undefined> {
    // Check if an unread alert of same type/message exists to prevent duplicates
    const [alert] = await db.select().from(alerts).where(
      and(
        eq(alerts.type, type),
        eq(alerts.message, message),
        eq(alerts.isRead, false)
      )
    );
    return alert;
  }

  async getTotalBirds(): Promise<number> {
    const [result] = await db.select({ value: sum(flocks.birdCount) }).from(flocks);
    return Number(result?.value) || 0;
  }

  async getTotalEggProduction(): Promise<number> {
    const [result] = await db.select({ value: sum(eggProduction.quantity) }).from(eggProduction);
    return Number(result?.value) || 0;
  }

  async getTotalSalesAmount(): Promise<number> {
    const [result] = await db.select({ value: sum(sales.totalAmount) }).from(sales);
    return Number(result?.value) || 0;
  }

  async getTotalExpensesAmount(): Promise<number> {
    const [result] = await db.select({ value: sum(expenses.amount) }).from(expenses);
    return Number(result?.value) || 0;
  }

  async getTotalIncomesAmount(): Promise<number> {
    const [result] = await db.select({ value: sum(incomes.amount) }).from(incomes);
    return Number(result?.value) || 0;
  }

  async getTotalFeedExpensesAmount(): Promise<number> {
    const [result] = await db.select({ value: sum(feedPurchases.totalCost) }).from(feedPurchases);
    return Number(result?.value) || 0;
  }

  async getFinancialSummary(days: number = 30): Promise<{
    grossRevenue: number;
    feedExpenses: number;
    operatingExpenses: number;
    netProfit: number;
  }> {
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);
    const dateStr = dateLimit.toISOString().split('T')[0];

    const [salesResult] = await db.select({ value: sum(sales.totalAmount) })
      .from(sales)
      .where(gte(sales.date, dateStr));
    
    const [feedResult] = await db.select({ value: sum(feedPurchases.totalCost) })
      .from(feedPurchases)
      .where(gte(feedPurchases.date, dateStr));

    const [expenseResult] = await db.select({ value: sum(expenses.amount) })
      .from(expenses)
      .where(gte(expenses.date, dateStr));

    const grossRevenue = Number(salesResult?.value) || 0;
    const feedExpenses = Number(feedResult?.value) || 0;
    const operatingExpenses = Number(expenseResult?.value) || 0;
    const netProfit = grossRevenue - (feedExpenses + operatingExpenses);

    return { grossRevenue, feedExpenses, operatingExpenses, netProfit };
  }
}

export const storage = new DatabaseStorage();
