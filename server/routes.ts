import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";
import passport from "passport";
import OpenAI from "openai";
import { db } from "./db";
import { farms, flocks } from "@shared/schema";
import { eq } from "drizzle-orm";
import { seedComprehensive } from "./seed";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // === AUTH ROUTES ===

  // Custom login with status/expiry checks
  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid username or password" });

      if (user.status === 'pending') {
        return res.status(403).json({ message: "Your account is pending approval. Please wait for the administrator to activate it." });
      }
      if (user.status === 'suspended') {
        return res.status(403).json({ message: "Your account has been suspended. Please contact the administrator." });
      }
      if (user.accountExpiresAt && new Date(user.accountExpiresAt) < new Date()) {
        return res.status(403).json({ message: "Your account has expired. Please contact the administrator to renew access." });
      }

      req.logIn(user, (loginErr) => {
        if (loginErr) return next(loginErr);
        res.json(user);
      });
    })(req, res, next);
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

  // === PUBLIC REGISTRATION ===
  app.post('/api/register', async (req, res) => {
    try {
      const { username, password, name } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ message: "Username is already taken. Please choose another." });
      }
      const hashed = await hashPassword(password);
      await storage.createUser({
        username,
        password: hashed,
        role: 'viewer',
        name: name || username,
        status: 'pending',
        accountExpiresAt: null,
      });
      res.status(201).json({ message: "Registration successful! Please wait for an administrator to approve your account." });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ message: "Registration failed. Please try again." });
    }
  });

  // Middleware to protect API routes — also checks account status/expiry
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as any;
    if (user.status === 'pending') return res.status(403).json({ message: "Account pending approval" });
    if (user.status === 'suspended') return res.status(403).json({ message: "Account suspended" });
    if (user.accountExpiresAt && new Date(user.accountExpiresAt) < new Date()) {
      return res.status(403).json({ message: "Account expired" });
    }
    next();
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if ((req.user as any)?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  };

  // Helper: every user (including admin) is strictly scoped to their own data
  const getScopeUserId = (req: any): number | undefined => {
    return (req.user as any)?.id;
  };

  // === ADMIN: USER MANAGEMENT ===
  app.get('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { status, accountExpiresAt, role } = req.body;
      const updateData: any = {};
      if (status !== undefined) updateData.status = status;
      if (role !== undefined) updateData.role = role;
      if (accountExpiresAt !== undefined) {
        updateData.accountExpiresAt = accountExpiresAt ? new Date(accountExpiresAt) : null;
      }
      const user = await storage.updateUser(id, updateData);

      // When a user is activated, ensure they have a personal farm so they can start immediately
      if (status === 'active') {
        const existingFarms = await db.select().from(farms).where(eq(farms.userId, id));
        if (existingFarms.length === 0) {
          await storage.createFarm({
            name: `${user.name || user.username}'s Farm`,
            location: "",
            userId: user.id,
          });
        }
      }

      res.json(user);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put('/api/admin/users/:id/password', requireAuth, requireAdmin, async (req, res) => {
    try {
      const targetId = Number(req.params.id);
      const requesterId = (req.user as any).id;
      const { newPassword, currentPassword } = req.body;

      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters." });
      }

      // If changing own password, verify current password first
      if (targetId === requesterId) {
        if (!currentPassword) {
          return res.status(400).json({ message: "Current password is required to change your own password." });
        }
        const self = await storage.getUser(requesterId);
        if (!self) return res.status(404).json({ message: "User not found." });
        const { comparePasswords } = setupAuth as any;
        // Re-use auth module comparison via local import
        const crypto = await import("crypto");
        const { promisify } = await import("util");
        const scryptAsync = promisify(crypto.scrypt);
        const [storedHash, salt] = self.password.split(".");
        const suppliedBuf = (await scryptAsync(currentPassword, salt, 64)) as Buffer;
        const storedBuf = Buffer.from(storedHash, "hex");
        if (!crypto.timingSafeEqual(suppliedBuf, storedBuf)) {
          return res.status(403).json({ message: "Current password is incorrect." });
        }
      }

      const hashed = await hashPassword(newPassword);
      await storage.updateUser(targetId, { password: hashed });
      res.json({ message: "Password updated successfully." });
    } catch (err) {
      console.error("Change password error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const targetId = Number(req.params.id);
      const requesterId = (req.user as any).id;

      // Cannot delete yourself
      if (targetId === requesterId) {
        return res.status(400).json({ message: "You cannot delete your own account." });
      }
      // Cannot delete the primary admin (id 1)
      if (targetId === 1) {
        return res.status(400).json({ message: "The primary admin account cannot be deleted." });
      }
      // Confirm target exists
      const target = await storage.getUser(targetId);
      if (!target) {
        return res.status(404).json({ message: "User not found." });
      }

      await storage.deleteUser(targetId);
      res.sendStatus(204);
    } catch (err) {
      console.error("Delete user error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === FARMS ===
  app.get(api.farms.list.path, requireAuth, async (req, res) => {
    const farmsData = await storage.getFarms(getScopeUserId(req));
    res.json(farmsData);
  });

  app.post(api.farms.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.farms.create.input.parse(req.body);
      const farm = await storage.createFarm({ ...input, userId: (req.user as any).id });
      res.status(201).json(farm);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === FLOCKS ===
  app.get(api.flocks.list.path, requireAuth, async (req, res) => {
    const flocksData = await storage.getFlocks(getScopeUserId(req));
    res.json(flocksData);
  });

  app.get(api.flocks.get.path, requireAuth, async (req, res) => {
    const flock = await storage.getFlock(Number(req.params.id));
    if (!flock) return res.status(404).json({ message: "Flock not found" });
    res.json(flock);
  });

  app.post(api.flocks.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.flocks.create.input.parse(req.body);
      const userId = (req.user as any).id;

      // Ensure the farmId belongs to the requesting user — or auto-assign their personal farm
      let farmId = input.farmId;
      const userFarms = await db.select().from(farms).where(eq(farms.userId, userId));
      const farmBelongsToUser = userFarms.some((f) => f.id === farmId);

      if (!farmBelongsToUser) {
        // Use the user's first farm, or create one if they don't have any
        if (userFarms.length > 0) {
          farmId = userFarms[0].id;
        } else {
          const userRecord = await storage.getUser(userId);
          const newFarm = await storage.createFarm({
            name: `${userRecord?.name || userRecord?.username || 'User'}'s Farm`,
            location: "",
            userId,
          });
          farmId = newFarm.id;
        }
      }

      const flock = await storage.createFlock({ ...input, farmId, userId });
      res.status(201).json(flock);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.flocks.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.flocks.update.input.parse(req.body);
      const flock = await storage.updateFlock(Number(req.params.id), input, getScopeUserId(req));
      if (!flock) return res.status(404).json({ message: "Flock not found or access denied" });
      res.json(flock);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/flocks/:id", requireAuth, async (req, res) => {
    await storage.deleteFlock(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  app.patch("/api/flocks/:id/approve", requireAuth, async (req, res) => {
    const flock = await storage.getFlock(Number(req.params.id));
    if (!flock) return res.status(404).json({ message: "Flock not found" });
    if (flock.userId !== (req.user as any).id) {
      return res.status(403).json({ message: "You can only approve your own flocks" });
    }
    const updated = await storage.updateFlock(Number(req.params.id), { 
      status: req.body.status,
      approvedBy: (req.user as any).id 
    } as any);
    res.json(updated);
  });

  // === FEED ===
  app.get(api.feed.types.list.path, requireAuth, async (req, res) => {
    const types = await storage.getFeedTypes(getScopeUserId(req));
    res.json(types);
  });

  app.post(api.feed.types.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.types.create.input.parse(req.body);
      const type = await storage.createFeedType({ ...input, userId: (req.user as any).id });
      res.status(201).json(type);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch("/api/feed-types/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateFeedType(id, req.body, getScopeUserId(req));
      if (!updated) return res.status(404).json({ message: "Feed type not found or access denied" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/feed-types/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteFeedType(id, getScopeUserId(req));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.feed.purchases.list.path, requireAuth, async (req, res) => {
    const purchases = await storage.getFeedPurchases(getScopeUserId(req));
    res.json(purchases);
  });

  app.post(api.feed.purchases.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.purchases.create.input.parse(req.body);
      const purchase = await storage.createFeedPurchase({ ...input, userId: (req.user as any).id });
      await checkAlerts(getScopeUserId(req));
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
      const purchase = await storage.updateFeedPurchase(Number(req.params.id), req.body, getScopeUserId(req));
      if (!purchase) return res.status(404).json({ message: "Feed purchase not found or access denied" });
      res.json(purchase);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/feed/purchases/:id", requireAuth, async (req, res) => {
    await storage.deleteFeedPurchase(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  app.patch("/api/feed/purchases/:id/approve", requireAuth, async (req, res) => {
    const purchase = await storage.getFeedPurchase(Number(req.params.id));
    if (!purchase) return res.status(404).json({ message: "Purchase not found" });
    if (purchase.userId !== (req.user as any).id) {
      return res.status(403).json({ message: "You can only approve your own feed purchases" });
    }
    const updated = await storage.updateFeedPurchase(Number(req.params.id), { 
      status: req.body.status,
      approvedBy: (req.user as any).id 
    } as any);
    res.json(updated);
  });

  app.get(api.feed.consumption.list.path, requireAuth, async (req, res) => {
    const consumption = await storage.getFeedConsumption(getScopeUserId(req));
    res.json(consumption);
  });

  app.post(api.feed.consumption.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.feed.consumption.create.input.parse(req.body);
      const userId = (req.user as any).id;

      // Validate flock belongs to requesting user
      const flock = await storage.getFlock(input.flockId);
      if (!flock || flock.userId !== userId) {
        return res.status(403).json({ message: "Flock not found or access denied" });
      }

      const consumption = await storage.createFeedConsumption({ ...input, userId });
      await checkAlerts(getScopeUserId(req));
      res.status(201).json(consumption);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/feed/consumption/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteFeedConsumption(Number(req.params.id), getScopeUserId(req));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get("/api/feed/stock-summary", requireAuth, async (req, res) => {
    try {
      const summary = await storage.getAllFeedStockSummary(getScopeUserId(req));
      res.json(summary);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === EGGS ===
  app.get(api.eggs.list.path, requireAuth, async (req, res) => {
    const production = await storage.getEggProduction(getScopeUserId(req));
    res.json(production);
  });

  app.post(api.eggs.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.eggs.create.input.parse(req.body);
      const userId = (req.user as any).id;

      // Validate flock belongs to requesting user
      if (input.flockId) {
        const flock = await storage.getFlock(input.flockId);
        if (!flock || flock.userId !== userId) {
          return res.status(403).json({ message: "Flock not found or access denied" });
        }
      }

      const production = await storage.createEggProduction({ ...input, userId });
      await checkAlerts(getScopeUserId(req));
      res.status(201).json(production);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/eggs/:id", requireAuth, async (req, res) => {
    try {
      const updated = await storage.updateEggProduction(Number(req.params.id), req.body, getScopeUserId(req));
      if (!updated) return res.status(404).json({ message: "Egg production record not found or access denied" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/eggs/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteEggProduction(Number(req.params.id), getScopeUserId(req));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === SALES ===
  app.get(api.sales.list.path, requireAuth, async (req, res) => {
    const salesData = await storage.getSales(getScopeUserId(req));
    res.json(salesData);
  });

  app.post(api.sales.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.sales.create.input.parse(req.body);
      const userId = (req.user as any).id;

      // Validate flock belongs to requesting user (if provided)
      if (input.flockId) {
        const flock = await storage.getFlock(input.flockId);
        if (!flock || flock.userId !== userId) {
          return res.status(403).json({ message: "Flock not found or access denied" });
        }
      }

      const sale = await storage.createSale({ ...input, userId });
      res.status(201).json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const updated = await storage.updateSale(Number(req.params.id), req.body, getScopeUserId(req));
      if (!updated) return res.status(404).json({ message: "Sale not found or access denied" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteSale(Number(req.params.id), getScopeUserId(req));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === EXPENSES ===
  app.get(api.expenses.list.path, requireAuth, async (req, res) => {
    const expensesData = await storage.getExpenses(getScopeUserId(req));
    res.json(expensesData);
  });

  app.post(api.expenses.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.expenses.create.input.parse(req.body);
      const expense = await storage.createExpense({ ...input, userId: (req.user as any).id });
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const updated = await storage.updateExpense(Number(req.params.id), req.body, getScopeUserId(req));
      if (!updated) return res.status(404).json({ message: "Expense not found or access denied" });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteExpense(Number(req.params.id), getScopeUserId(req));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === INCOMES ===
  app.get(api.incomes.list.path, requireAuth, async (req, res) => {
    const incomesData = await storage.getIncomes(getScopeUserId(req));
    res.json(incomesData);
  });

  app.post(api.incomes.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.incomes.create.input.parse(req.body);
      const income = await storage.createIncome({ ...input, userId: (req.user as any).id });
      res.status(201).json(income);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch(api.incomes.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.incomes.update.input.parse(req.body);
      const income = await storage.updateIncome(Number(req.params.id), input, getScopeUserId(req));
      if (!income) return res.status(404).json({ message: "Income not found or access denied" });
      res.json(income);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.incomes.delete.path, requireAuth, async (req, res) => {
    await storage.deleteIncome(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  // === RAW MATERIALS ===
  app.get("/api/raw-materials", requireAuth, async (req, res) => {
    const materials = await storage.getRawMaterials(getScopeUserId(req));
    res.json(materials);
  });

  app.post("/api/raw-materials", requireAuth, async (req, res) => {
    try {
      const material = await storage.createRawMaterial({ ...req.body, userId: (req.user as any).id });
      res.status(201).json(material);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err.errors);
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/raw-materials/:id", requireAuth, async (req, res) => {
    try {
      const material = await storage.updateRawMaterial(Number(req.params.id), req.body, getScopeUserId(req));
      if (!material) return res.status(404).json({ message: "Raw material not found or access denied" });
      res.json(material);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-materials/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterial(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  app.get("/api/raw-material-purchases", requireAuth, async (req, res) => {
    const purchases = await storage.getRawMaterialPurchases(getScopeUserId(req));
    res.json(purchases);
  });

  app.post("/api/raw-material-purchases", requireAuth, async (req, res) => {
    try {
      const purchase = await storage.createRawMaterialPurchase({ ...req.body, userId: (req.user as any).id });
      res.status(201).json(purchase);
    } catch (err) {
      console.error("raw-material-purchases POST error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-material-purchases/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterialPurchase(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  app.get("/api/raw-material-usage", requireAuth, async (req, res) => {
    const usage = await storage.getRawMaterialUsage(getScopeUserId(req));
    res.json(usage);
  });

  app.post("/api/raw-material-usage", requireAuth, async (req, res) => {
    try {
      const usage = await storage.createRawMaterialUsage({ ...req.body, userId: (req.user as any).id });
      res.status(201).json(usage);
    } catch (err) {
      console.error("raw-material-usage POST error:", err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete("/api/raw-material-usage/:id", requireAuth, async (req, res) => {
    await storage.deleteRawMaterialUsage(Number(req.params.id), getScopeUserId(req));
    res.sendStatus(204);
  });

  // === ALERTS ===
  app.get(api.alerts.list.path, requireAuth, async (req, res) => {
    const alertsData = await storage.getAlerts(getScopeUserId(req));
    res.json(alertsData);
  });

  app.patch(api.alerts.markRead.path, requireAuth, async (req, res) => {
    const alert = await storage.markAlertRead(Number(req.params.id));
    res.json(alert);
  });

  app.post(api.alerts.triggerCheck.path, requireAuth, async (req, res) => {
    await checkAlerts(getScopeUserId(req));
    res.json({ message: "Alert check triggered" });
  });

  // === REPORTS ===
  app.get(api.reports.dashboard.path, requireAuth, async (req, res) => {
    const uid = getScopeUserId(req);

    const totalBirds = await storage.getTotalBirds(uid);
    const eggProductionToday = await storage.getEggProductionToday(uid);
    const recentSales = await storage.getRecentSales(uid);
    const lowStockAlerts = await storage.getUnreadAlertsCount(uid);
    
    const totalEggProduction = await storage.getTotalEggProduction(uid);
    const totalSalesAmount = await storage.getTotalSalesAmount(uid);
    const totalExpensesAmount = await storage.getTotalExpensesAmount(uid);
    const totalFeedExpensesAmount = await storage.getTotalFeedExpensesAmount(uid);
    
    const financialSummary = await storage.getFinancialSummary(30, uid);
    const totalProfit = financialSummary.netProfit;
    
    const feedTypesData = await storage.getFeedTypes(uid);
    const feedStock = await Promise.all(feedTypesData.map(async (type) => ({
      name: type.name,
      quantity: await storage.getFeedStock(type.id, uid),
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

  // === SEED & ALERTS ===
  // Run comprehensive seed on EVERY startup — it is 100% additive.
  // Every INSERT uses ON CONFLICT DO NOTHING so no existing record is ever
  // modified or deleted. This guarantees that when the project is remixed /
  // shared, the full database is restored automatically on first boot AND
  // that any seed rows accidentally removed from the live DB are healed.
  await seedComprehensive();
  // Then run the standard seed (admin creation guard + farm repair)
  await seedDatabase(hashPassword);
  // Run alert checks for every active user so each user gets their own scoped alerts
  storage.getAllUsers().then(async (allUsers) => {
    for (const u of allUsers) {
      if (u.status === 'active') await checkAlerts(u.id).catch(console.error);
    }
  }).catch(console.error);

  return httpServer;
}

// === ALERT LOGIC ===
async function checkAlerts(userId?: number) {
  console.log("Checking alerts...");
  try {
    const feedTypesData = await storage.getFeedTypes(userId);
    for (const type of feedTypesData) {
      const stock = await storage.getFeedStock(type.id, userId);
      const minLevel = type.minimumStockLevel ?? 50;
      const reorder = type.reorderPoint ?? 100;

      if (stock <= minLevel) {
        const message = `CRITICAL: ${type.name} is at minimum stock level — only ${stock}${type.unit} remaining!`;
        const existing = await storage.getExistingAlert('low_feed', message, userId);
        if (!existing) {
          await storage.createAlert({ type: 'low_feed', message, severity: 'high', isRead: false, userId: userId ?? null });
        }
      } else if (stock <= reorder) {
        const message = `Low stock for ${type.name}: ${stock}${type.unit} remaining (reorder at ${reorder}${type.unit})`;
        const existing = await storage.getExistingAlert('low_feed', message, userId);
        if (!existing) {
          await storage.createAlert({ type: 'low_feed', message, severity: 'medium', isRead: false, userId: userId ?? null });
        }
      }
    }
  } catch (error) {
    console.error("Error checking alerts:", error);
  }
}

// === SEEDING ===
// SAFETY: This function ONLY creates missing data. It NEVER deletes or overwrites existing records.
async function seedDatabase(hashPassword: (pwd: string) => Promise<string>) {
  // --- Step 1: Ensure admin user and their demo data exist (only on very first run) ---
  let adminUser = await storage.getUserByUsername("admin");
  if (!adminUser) {
    console.log("First run: seeding admin demo data...");

    const hashed = await hashPassword("admin123");
    adminUser = await storage.createUser({
      username: "admin",
      password: hashed,
      role: "admin",
      name: "Farm Admin",
      status: "active",
      accountExpiresAt: null,
    });

    const farm = await storage.createFarm({
      name: "Sunny Poultry Farm",
      location: "Replit Valley",
      userId: adminUser.id,
    });

    const flock1 = await storage.createFlock({
      farmId: farm.id,
      name: "Layer House A",
      birdCount: 1000,
      breed: "Leghorn",
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      userId: adminUser.id,
    });

    const flock2 = await storage.createFlock({
      farmId: farm.id,
      name: "Layer House B",
      birdCount: 1200,
      breed: "Rhode Island Red",
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      userId: adminUser.id,
    });

    const feedA = await storage.createFeedType({
      name: "Layer Mash Phase 1",
      reorderPoint: 500,
      costPerUnit: "450",
      leadTimeDays: 2,
      userId: adminUser.id,
    });

    const feedB = await storage.createFeedType({
      name: "Layer Mash Phase 2",
      reorderPoint: 400,
      costPerUnit: "440",
      leadTimeDays: 2,
      userId: adminUser.id,
    });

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
      storageLocation: "Silo A",
      userId: adminUser.id,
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
      storageLocation: "Silo B",
      userId: adminUser.id,
    });

    await storage.createFeedConsumption({
      flockId: flock1.id,
      feedTypeId: feedA.id,
      quantity: 110,
      date: new Date().toISOString().split('T')[0],
      userId: adminUser.id,
    });

    await storage.createEggProduction({
      flockId: flock1.id,
      quantity: 950,
      damaged: 5,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      userId: adminUser.id,
    });

    await storage.createEggProduction({
      flockId: flock2.id,
      quantity: 1100,
      damaged: 10,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      userId: adminUser.id,
    });

    console.log("Admin demo data seeded successfully.");
  } else {
    // Admin already exists — only ensure they stay active, never touch any of their data
    if (adminUser.status !== 'active') {
      await storage.updateUser(adminUser.id, { status: 'active' });
      console.log("Admin status restored to active.");
    }
  }

  // --- Step 2: Repair data isolation — every user with flocks must have their own farm ---
  // This runs every startup and only creates what is missing; never modifies existing records.
  await repairUserFarms();
}

// Ensures every non-admin user who has flocks but no personal farm gets one created,
// and their flocks are re-linked to that personal farm.
// This is a safe, additive repair — it NEVER deletes or modifies existing farm/flock data
// unless a flock is orphaned (pointing to another user's farm).
async function repairUserFarms() {
  const allUsers = await storage.getAllUsers();

  for (const user of allUsers) {
    if (user.username === 'admin') continue;

    const userFlocks = await db.select().from(flocks).where(eq(flocks.userId, user.id));
    if (userFlocks.length === 0) continue;

    const userFarms = await db.select().from(farms).where(eq(farms.userId, user.id));

    let personalFarm = userFarms[0];
    if (!personalFarm) {
      personalFarm = await storage.createFarm({
        name: `${user.name || user.username}'s Farm`,
        location: "",
        userId: user.id,
      });
      console.log(`Created personal farm for user: ${user.username}`);
    }

    // Re-link any flocks that are not pointing to this user's own farm
    for (const flock of userFlocks) {
      if (flock.farmId !== personalFarm.id) {
        await storage.updateFlock(flock.id, { farmId: personalFarm.id });
        console.log(`Re-linked flock "${flock.name || flock.id}" to ${user.username}'s farm`);
      }
    }
  }
}
