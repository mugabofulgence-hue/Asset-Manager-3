import { db } from "./db";
import { 
  users, farms, flocks, feedTypes, feedPurchases, feedConsumption, 
  eggProduction, sales, expenses, alerts,
  type InsertUser, type User, type InsertFarm, type Farm, 
  type InsertFlock, type Flock, type InsertFeedType, type FeedType, 
  type InsertFeedPurchase, type FeedPurchase, type InsertFeedConsumption, type FeedConsumption,
  type InsertEggProduction, type EggProduction, type InsertSale, type Sale,
  type InsertExpense, type Expense, type InsertAlert, type Alert
} from "@shared/schema";
import { eq, sum, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Farm
  getFarms(): Promise<Farm[]>;
  createFarm(farm: InsertFarm): Promise<Farm>;

  // Flock
  getFlocks(): Promise<Flock[]>;
  getFlock(id: number): Promise<Flock | undefined>;
  createFlock(flock: InsertFlock): Promise<Flock>;
  updateFlock(id: number, flock: Partial<InsertFlock>): Promise<Flock>;
  deleteFlock(id: number): Promise<void>;

  // Feed
  getFeedTypes(): Promise<FeedType[]>;
  createFeedType(feedType: InsertFeedType): Promise<FeedType>;
  getFeedPurchases(): Promise<FeedPurchase[]>;
  getFeedPurchase(id: number): Promise<FeedPurchase | undefined>;
  createFeedPurchase(purchase: InsertFeedPurchase): Promise<FeedPurchase>;
  updateFeedPurchase(id: number, purchase: Partial<InsertFeedPurchase>): Promise<FeedPurchase>;
  deleteFeedPurchase(id: number): Promise<void>;
  getFeedConsumption(): Promise<FeedConsumption[]>;
  createFeedConsumption(consumption: InsertFeedConsumption): Promise<FeedConsumption>;
  getFeedStock(feedTypeId: number): Promise<number>;

  // Eggs
  getEggProduction(): Promise<EggProduction[]>;
  createEggProduction(production: InsertEggProduction): Promise<EggProduction>;
  getEggStock(flockId?: number): Promise<number>;
  getEggProductionToday(): Promise<number>;

  // Sales
  getSales(): Promise<Sale[]>;
  getRecentSales(): Promise<number>;
  createSale(sale: InsertSale): Promise<Sale>;

  // Expenses
  getExpenses(): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;

  // Alerts
  getAlerts(): Promise<Alert[]>;
  getUnreadAlertsCount(): Promise<number>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertRead(id: number): Promise<Alert>;
  getExistingAlert(type: string, message: string): Promise<Alert | undefined>;
  
  // Stats
  getTotalBirds(): Promise<number>;
  getTotalEggProduction(): Promise<number>;
  getTotalSalesAmount(): Promise<number>;
  getTotalExpensesAmount(): Promise<number>;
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

  async createFarm(farm: InsertFarm): Promise<Farm> {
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

  async createFlock(flock: InsertFlock): Promise<Flock> {
    const [newFlock] = await db.insert(flocks).values(flock).returning();
    return newFlock;
  }

  async updateFlock(id: number, update: Partial<InsertFlock>): Promise<Flock> {
    const [updated] = await db.update(flocks).set(update).where(eq(flocks.id, id)).returning();
    return updated;
  }

  async deleteFlock(id: number): Promise<void> {
    await db.delete(flocks).where(eq(flocks.id, id));
  }

  async getFeedTypes(): Promise<FeedType[]> {
    return await db.select().from(feedTypes);
  }

  async createFeedType(feedType: InsertFeedType): Promise<FeedType> {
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

  async createFeedPurchase(purchase: InsertFeedPurchase): Promise<FeedPurchase> {
    const [newPurchase] = await db.insert(feedPurchases).values(purchase).returning();
    return newPurchase;
  }

  async updateFeedPurchase(id: number, update: Partial<InsertFeedPurchase>): Promise<FeedPurchase> {
    const [updated] = await db.update(feedPurchases).set(update).where(eq(feedPurchases.id, id)).returning();
    return updated;
  }

  async deleteFeedPurchase(id: number): Promise<void> {
    await db.delete(feedPurchases).where(eq(feedPurchases.id, id));
  }

  async getFeedConsumption(): Promise<FeedConsumption[]> {
    return await db.select().from(feedConsumption).orderBy(desc(feedConsumption.date));
  }

  async createFeedConsumption(consumption: InsertFeedConsumption): Promise<FeedConsumption> {
    const [newConsumption] = await db.insert(feedConsumption).values(consumption).returning();
    return newConsumption;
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

  async getEggProduction(): Promise<EggProduction[]> {
    return await db.select().from(eggProduction).orderBy(desc(eggProduction.date));
  }

  async createEggProduction(production: InsertEggProduction): Promise<EggProduction> {
    const [newProduction] = await db.insert(eggProduction).values(production).returning();
    return newProduction;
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

    let salesQuery = db.select({ value: sum(sales.quantity) }).from(sales).where(eq(sales.type, 'eggs'));
    if (flockId) {
      salesQuery.where(eq(sales.flockId, flockId));
    }
    const [sold] = await salesQuery;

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

  async createSale(sale: InsertSale): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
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

  async createAlert(alert: InsertAlert): Promise<Alert> {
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
}

export const storage = new DatabaseStorage();
