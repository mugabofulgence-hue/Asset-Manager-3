import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";
import passport from "passport";
import OpenAI from "openai";

// Initialize OpenAI for Alert Logic
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  const { hashPassword } = setupAuth(app);

  // === AUTH ROUTES ===
  app.post(api.auth.login.path, passport.authenticate('local'), (req, res) => {
    res.json(req.user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  // Middleware to protect API routes
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    next();
  };

  // === FARMS ===
  app.get(api.farms.list.path, requireAuth, async (req, res) => {
    const farms = await storage.getFarms();
    res.json(farms);
  });

  app.post(api.farms.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.farms.create.input.parse(req.body);
      const farm = await storage.createFarm(input);
      res.status(201).json(farm);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === FLOCKS ===
  app.get(api.flocks.list.path, requireAuth, async (req, res) => {
    const flocks = await storage.getFlocks();
    res.json(flocks);
  });

  app.get(api.flocks.get.path, requireAuth, async (req, res) => {
    const flock = await storage.getFlock(Number(req.params.id));
    if (!flock) return res.status(404).json({ message: "Flock not found" });
    res.json(flock);
  });

  app.post(api.flocks.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.flocks.create.input.parse(req.body);
      const flock = await storage.createFlock(input);
      res.status(201).json(flock);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.flocks.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.flocks.update.input.parse(req.body);
      const flock = await storage.updateFlock(Number(req.params.id), input);
      res.json(flock);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/flocks/:id", requireAuth, async (req, res) => {
    await storage.deleteFlock(Number(req.params.id));
    res.sendStatus(204);
  });

  app.patch("/api/flocks/:id/approve", requireAuth, async (req, res) => {
    if ((req.user as any)?.role !== 'admin' && (req.user as any)?.role !== 'manager') {
      return res.status(403).json({ message: "Unauthorized to approve" });
    }
    const flock = await storage.updateFlock(Number(req.params.id), { 
      status: req.body.status,
      approvedBy: (req.user as any).id 
    } as any);
    res.json(flock);
  });

  // === FEED ===
  app.get(api.feed.types.list.path, requireAuth, async (req, res) => {
    const types = await storage.getFeedTypes();
    res.json(types);
  });

  app.post(api.feed.types.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.types.create.input.parse(req.body);
      const type = await storage.createFeedType(input);
      res.status(201).json(type);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.feed.purchases.list.path, requireAuth, async (req, res) => {
    const purchases = await storage.getFeedPurchases();
    res.json(purchases);
  });

  app.post(api.feed.purchases.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.purchases.create.input.parse(req.body);
      const purchase = await storage.createFeedPurchase(input);
      await checkAlerts(); // Check stock after purchase
      res.status(201).json(purchase);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else {
        console.error("feed-purchases POST error:", err);
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put("/api/feed/purchases/:id", requireAuth, async (req, res) => {
    try {
      const purchase = await storage.updateFeedPurchase(Number(req.params.id), req.body);
      res.json(purchase);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/feed/purchases/:id", requireAuth, async (req, res) => {
    await storage.deleteFeedPurchase(Number(req.params.id));
    res.sendStatus(204);
  });

  app.patch("/api/feed/purchases/:id/approve", requireAuth, async (req, res) => {
    if ((req.user as any)?.role !== 'admin' && (req.user as any)?.role !== 'manager') {
      return res.status(403).json({ message: "Unauthorized to approve" });
    }
    const purchase = await storage.updateFeedPurchase(Number(req.params.id), { 
      status: req.body.status,
      approvedBy: (req.user as any).id 
    } as any);
    res.json(purchase);
  });

  app.get(api.feed.consumption.list.path, requireAuth, async (req, res) => {
    const consumption = await storage.getFeedConsumption();
    res.json(consumption);
  });

  app.post(api.feed.consumption.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.consumption.create.input.parse(req.body);
      const consumption = await storage.createFeedConsumption(input);
      await checkAlerts();
      res.status(201).json(consumption);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/feed/consumption/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteFeedConsumption(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === FEED STOCK SUMMARY ===
  app.get("/api/feed/stock-summary", requireAuth, async (req, res) => {
    try {
      const summary = await storage.getAllFeedStockSummary();
      res.json(summary);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === EGGS ===
  app.get(api.eggs.list.path, requireAuth, async (req, res) => {
    const production = await storage.getEggProduction();
    res.json(production);
  });

  app.post(api.eggs.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.eggs.create.input.parse(req.body);
      const production = await storage.createEggProduction(input);
      await checkAlerts();
      res.status(201).json(production);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/eggs/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updated = await storage.updateEggProduction(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/eggs/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteEggProduction(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === SALES ===
  app.get(api.sales.list.path, requireAuth, async (req, res) => {
    const sales = await storage.getSales();
    res.json(sales);
  });

  app.post(api.sales.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.sales.create.input.parse(req.body);
      const sale = await storage.createSale(input);
      res.status(201).json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updated = await storage.updateSale(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteSale(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === EXPENSES ===
  app.get(api.expenses.list.path, requireAuth, async (req, res) => {
    const expenses = await storage.getExpenses();
    res.json(expenses);
  });

  app.post(api.expenses.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.expenses.create.input.parse(req.body);
      const expense = await storage.createExpense(input);
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updated = await storage.updateExpense(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteExpense(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === INCOMES ===
  app.get(api.incomes.list.path, requireAuth, async (req, res) => {
    const incomes = await storage.getIncomes();
    res.json(incomes);
  });

  app.post(api.incomes.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.incomes.create.input.parse(req.body);
      const income = await storage.createIncome(input);
      res.status(201).json(income);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch(api.incomes.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.incomes.update.input.parse(req.body);
      const income = await storage.updateIncome(Number(req.params.id), input);
      res.json(income);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.incomes.delete.path, requireAuth, async (req, res) => {
    await storage.deleteIncome(Number(req.params.id));
    res.sendStatus(204);
  });

  // === RAW MATERIALS ===
  app.get("/api/raw-materials", requireAuth, async (req, res) => {
    const materials = await storage.getRawMaterials();
    res.json(materials);
  });

  app.post("/api/raw-materials", requireAuth, async (req, res) => {
    try {
      const material = await storage.createRawMaterial(req.body);
      res.status(201).json(material);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/raw-materials/:id", requireAuth, async (req, res) => {
    try {
      const material = await storage.updateRawMaterial(Number(req.params.id), req.body);
      res.json(material);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-materials/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterial(Number(req.params.id));
    res.sendStatus(204);
  });

  // Raw Material Purchases
  app.get("/api/raw-material-purchases", requireAuth, async (req, res) => {
    const purchases = await storage.getRawMaterialPurchases();
    res.json(purchases);
  });

  app.post("/api/raw-material-purchases", requireAuth, async (req, res) => {
    try {
      const purchase = await storage.createRawMaterialPurchase(req.body);
      res.status(201).json(purchase);
    } catch (err) {
      console.error("raw-material-purchases POST error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-material-purchases/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterialPurchase(Number(req.params.id));
    res.sendStatus(204);
  });

  // Raw Material Usage
  app.get("/api/raw-material-usage", requireAuth, async (req, res) => {
    const usage = await storage.getRawMaterialUsage();
    res.json(usage);
  });

  app.post("/api/raw-material-usage", requireAuth, async (req, res) => {
    try {
      const usage = await storage.createRawMaterialUsage(req.body);
      res.status(201).json(usage);
    } catch (err) {
      console.error("raw-material-usage POST error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-material-usage/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterialUsage(Number(req.params.id));
    res.sendStatus(204);
  });

  // === ALERTS ===
  app.get(api.alerts.list.path, requireAuth, async (req, res) => {
    const alerts = await storage.getAlerts();
    res.json(alerts);
  });

  app.patch(api.alerts.markRead.path, requireAuth, async (req, res) => {
    const alert = await storage.markAlertRead(Number(req.params.id));
    res.json(alert);
  });

  app.post(api.alerts.triggerCheck.path, requireAuth, async (req, res) => {
    await checkAlerts();
    res.json({ message: "Alert check triggered" });
  });

  // === REPORTS ===
  app.get(api.reports.dashboard.path, requireAuth, async (req, res) => {
    const totalBirds = await storage.getTotalBirds();
    const eggProductionToday = await storage.getEggProductionToday();
    const recentSales = await storage.getRecentSales();
    const lowStockAlerts = await storage.getUnreadAlertsCount();
    
    // Total stats
    const totalEggProduction = await storage.getTotalEggProduction();
    const totalSalesAmount = await storage.getTotalSalesAmount();
    const totalExpensesAmount = await storage.getTotalExpensesAmount();
    const totalFeedExpensesAmount = await storage.getTotalFeedExpensesAmount();
    
    const financialSummary = await storage.getFinancialSummary(30);
    const totalProfit = financialSummary.netProfit; // Use 30-day profit for the main KPI
    
    // Detailed feed stock
    const feedTypes = await storage.getFeedTypes();
    const feedStock = await Promise.all(feedTypes.map(async (type) => ({
      name: type.name,
      quantity: await storage.getFeedStock(type.id),
      reorderPoint: type.reorderPoint
    })));

    res.json({
      totalBirds,
      eggProductionToday,
      feedStock,
      recentSales,
      lowStockAlerts,
      totalEggProduction,
      totalSalesAmount,
      totalExpensesAmount,
      totalProfit,
      financialSummary
    });
  });

  // === SEED DATABASE & ALERT CHECKER ===
  await seedDatabase(hashPassword);
  
  // Initial Alert Check
  checkAlerts().catch(console.error);

  return httpServer;
}

// === ALERT LOGIC ===
async function checkAlerts() {
  console.log("Checking alerts...");
  try {
    const feedTypes = await storage.getFeedTypes();
    for (const type of feedTypes) {
      const stock = await storage.getFeedStock(type.id);
      const minLevel = type.minimumStockLevel ?? 50;
      const reorder = type.reorderPoint ?? 100;

      // Critical alert: stock at or below minimum stock level
      if (stock <= minLevel) {
        const message = `CRITICAL: ${type.name} is at minimum stock level — only ${stock}${type.unit} remaining!`;
        const existing = await storage.getExistingAlert('low_feed', message);
        if (!existing) {
          await storage.createAlert({ type: 'low_feed', message, severity: 'high', isRead: false });
          console.log("Critical stock alert:", message);
        }
      } else if (stock <= reorder) {
        // Warning alert: stock at or below reorder point but above minimum
        const message = `Low stock for ${type.name}: ${stock}${type.unit} remaining (reorder at ${reorder}${type.unit})`;
        const existing = await storage.getExistingAlert('low_feed', message);
        if (!existing) {
          await storage.createAlert({ type: 'low_feed', message, severity: 'medium', isRead: false });
          console.log("Low stock alert:", message);
        }
      }
    }
  } catch (error) {
    console.error("Error checking alerts:", error);
  }
}

// === SEEDING ===
async function seedDatabase(hashPassword: (pwd: string) => Promise<string>) {
  const users = await storage.getUserByUsername("admin");
  if (!users) {
    console.log("Seeding database...");
    
    // User
    const hashed = await hashPassword("admin123");
    await storage.createUser({
      username: "admin",
      password: hashed,
      role: "admin",
      name: "Farm Admin"
    });

    // Farm
    const farm = await storage.createFarm({
      name: "Sunny Poultry Farm",
      location: "Replit Valley"
    });

    // Flocks
    const flock1 = await storage.createFlock({
      farmId: farm.id,
      name: "Layer House A",
      birdCount: 1000,
      breed: "Leghorn",
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    
    const flock2 = await storage.createFlock({
      farmId: farm.id,
      name: "Layer House B",
      birdCount: 1200,
      breed: "Rhode Island Red",
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });

    // Feed Types
    const feedA = await storage.createFeedType({
      name: "Layer Mash Phase 1",
      reorderPoint: 500, // kg
      costPerUnit: "450", // currency
      leadTimeDays: 2
    });

    const feedB = await storage.createFeedType({
      name: "Layer Mash Phase 2",
      reorderPoint: 400,
      costPerUnit: "440",
      leadTimeDays: 2
    });

    // Initial Stock (Purchases)
    await storage.createFeedPurchase({
      feedTypeId: feedA.id,
      feedName: "AgroMash Starter",
      quantity: "2000",
      unitPrice: "450",
      totalCost: "900000",
      supplier: "AgroFeed Ltd",
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: "approved",
      batchNo: "B-001",
      storageLocation: "Silo A"
    });

    await storage.createFeedPurchase({
      feedTypeId: feedB.id,
      feedName: "AgroMash Layer",
      quantity: "1000",
      unitPrice: "440",
      totalCost: "440000",
      supplier: "AgroFeed Ltd",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: "approved",
      batchNo: "B-002",
      storageLocation: "Silo B"
    });

    // Some Consumption
    await storage.createFeedConsumption({
      flockId: flock1.id,
      feedTypeId: feedA.id,
      quantity: 110,
      date: new Date().toISOString().split('T')[0]
    });

    // Egg Production
    await storage.createEggProduction({
      flockId: flock1.id,
      quantity: 950,
      damaged: 5,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });

    await storage.createEggProduction({
      flockId: flock2.id,
      quantity: 1100,
      damaged: 10,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });

    console.log("Database seeded successfully.");
  }
}
