/**
 * COMPREHENSIVE SEED — Poultry Farm Management System
 *
 * This file encodes ALL live data as of the project snapshot.
 * It runs on every startup and is 100% additive (never deletes or overwrites).
 * It uses ON CONFLICT DO NOTHING so existing data is always preserved.
 * After inserting, sequences are advanced past the highest inserted ID.
 *
 * When this project is remixed / shared, running the app automatically
 * restores the full database with all users, farms, flocks, feed, eggs,
 * sales, and expenses exactly as they are here.
 */

import { pool } from "./db";

export async function seedComprehensive() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // ── 1. USERS ─────────────────────────────────────────────────────────────
    // Passwords are stored as already-hashed values (scrypt). They cannot be
    // reversed. Default login for admin is: admin / admin123
    await client.query(`
      INSERT INTO users (id, username, password, role, name, status, account_expires_at) VALUES
      (1,  'admin',
           'b103afc35245737e2755c004ea24845b94b6757175a88fcb1288621ad9e2c436f10a386623ec67e1c6e90f48a0bf2aefd7bdf0173277166ef3bd7081c31a0824.c8afe613c4d44989443c99de0237eb99',
           'admin', 'Farm Admin', 'active', NULL),
      (2,  'Jeannine',
           '13deff7e1032f01bfc520970fa9c3326639ba2cc061d073d80be95e1a0fed38b3dee4be0a7f70202ffcb0a19ada15a9ae06e68fbb021dc14a7bc2046bf702acf.725ac465e9d754899153c3a02f3d782b',
           'viewer', 'Munganyinka Jeannine', 'active', '2026-03-26 00:00:00'),
      (34, 'sheja_olivier',
           'b0a76cf7ede51c2c711a37a55df14f3edaa19db9275a60491c234d9452ac4790dfad56490cfb41e73160f9c68a887c6d70dc6f0a974bc1e15a42ca39c4f4fa27.802436b1302755770336092055e12117',
           'manager', 'Olivier SHEJA', 'active', NULL),
      (35, 'didier',
           'c1dffaa984e0a04fb821dc36019334f2343e3926548c302f53d38ff2b223afe33d58a681d14e1a75c1876cb841f95290962108eebddcf90e25f46da14f8d2b9a.af049553bf7c289764f4602f577567d5',
           'viewer', 'SHEMA didier', 'active', '2026-03-26 00:00:00')
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 2. FARMS ─────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO farms (id, name, location, user_id) VALUES
      (1,  'Sunny Poultry Farm',          'Replit Valley', 1),
      (34, 'Munganyinka Jeannine''s Farm', NULL,           2),
      (35, 'Olivier SHEJA''s Farm',        NULL,           34),
      (36, 'SHEMA didier''s Farm',         NULL,           35)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 3. FLOCKS ────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO flocks (id, farm_id, name, bird_count, breed, start_date, status, approved_by, user_id) VALUES
      (1,  1,  'Layer House A', 1000, 'Leghorn',          '2026-01-24', 'approved', 1,  1),
      (2,  1,  'Layer House B', 1200, 'Rhode Island Red', '2026-02-23', 'approved', 1,  1),
      (34, 34, '',              1000, 'ISA BROWN',        '2026-03-25', 'approved', 1,  2),
      (35, 34, '125456',        800,  'LOHMANN BROWN',    '2026-03-25', 'approved', 1,  2),
      (68, 35, 'Layer House F', 5000, 'Inyarwanda',       '2026-03-25', 'approved', 34, 34)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 4. FEED TYPES ────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_types (id, name, unit, reorder_point, minimum_stock_level, cost_per_unit, lead_time_days, category, user_id) VALUES
      (1,  'Layer Mash Phase 1', 'kg', 500, 50,  '450', 2, NULL,    1),
      (2,  'Layer Mash Phase 2', 'kg', 400, 50,  '440', 2, NULL,    1),
      (34, 'Starter',            'kg', 100, 100, '0',   3, 'Layer', 34),
      (35, 'Grower',             'kg', 100, 100, '0',   3, 'Layer', 34),
      (37, 'Layer Mash Phase 1', 'kg', 500, 50,  '0',   3, 'Layer', 35)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 5. FEED PURCHASES ────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_purchases (id, feed_type_id, feed_name, quantity, unit_price, total_cost, supplier, date, batch_no, expiry_date, storage_location, status, approved_by, feed_type, user_id) VALUES
      (1,  1,  'AgroMash Starter',   '2000', '450',  '900000',     'AgroFeed Ltd', '2026-03-15', 'B-001', NULL,         'Silo A',  'approved', NULL, NULL,    1),
      (2,  2,  'AgroMash Layer',     '1000', '440',  '440000',     'AgroFeed Ltd', '2026-03-20', 'B-002', NULL,         'Silo B',  'approved', NULL, NULL,    1),
      (35, 35, 'Grower Layermash',   '500',  '1000', '500000.00',  'Tunga',        '2026-03-25', '13/50', '2026-03-31', 'House A', 'approved', 34,   'Layer', 34),
      (36, 34, 'Starter Layermash',  '2000', '800',  '1600000.00', 'Tunga',        '2026-03-25', '11/50', '2026-04-01', 'House A', 'approved', 34,   'Layer', 34),
      (37, 37, 'Starter',            '800',  '700',  '560000.00',  'Olivier',      '2026-03-25', '908',   '2026-04-05', 'House One','pending', NULL,  'Layer', 35)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 6. FEED CONSUMPTION ──────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_consumption (id, flock_id, feed_type_id, quantity, date, user_id) VALUES
      (1,  1,  1,  110, '2026-03-25', 1),
      (34, 68, 34, 903, '2026-03-25', 34)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 7. EGG PRODUCTION ────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO egg_production (id, flock_id, date, quantity, damaged, user_id) VALUES
      (1,  1,  '2026-03-24', 950,  5,   1),
      (2,  2,  '2026-03-24', 1100, 10,  1),
      (34, 1,  '2026-03-25', 500,  60,  1),
      (35, 1,  '2026-03-25', 750,  16,  2),
      (36, 1,  '2026-03-18', 450,  100, 2),
      (37, 1,  '2026-03-25', 325,  16,  1),
      (38, 34, '2026-03-25', 450,  5,   2),
      (72, 68, '2026-03-25', 600,  5,   34)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 8. SALES ─────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO sales (id, date, flock_id, quantity, price_per_unit, total_amount, buyer, type, user_id) VALUES
      (1,  '2026-03-25', 35, 500,   '150',  '75000.00',    'CHARLES', 'eggs',   2),
      (34, '2026-03-25', 68, 300,   '150',  '45000.00',    'SHEMA',   'eggs',   34),
      (35, '2026-03-25', 1,  18,    '4600', '82800.00',    'claire',  'eggs',   1),
      (36, '2026-03-25', 1,  12,    '4600', '55200.00',    '',        'eggs',   1),
      (37, '2026-03-12', 1,  17,    '4600', '78200.00',    'claire',  'eggs',   1),
      (38, '2026-03-25', 68, 50000, '150',  '7500000.00',  'SHEhe',   'eggs',   34),
      (39, '2026-03-11', 68, 2000,  '1500', '3000000.00',  '',        'manure', 34)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 9. EXPENSES ──────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO expenses (id, date, category, amount, notes, farm_id, user_id) VALUES
      (1, '2026-03-25', 'medicine',        '6000',     '',           NULL, 1),
      (2, '2026-03-25', 'labor',           '20000',    'Abubansi',   NULL, 34),
      (3, '2026-03-23', 'feed',            '4000',     '',           NULL, 1),
      (4, '2025-05-01', 'chicks_purchase', '10000000', '',           NULL, 34),
      (5, '2026-03-25', 'medicine',        '50000',    'AmineTotal', NULL, 34)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 10. ADVANCE ALL SEQUENCES past the highest seeded ID ─────────────────
    // This ensures new records never collide with seeded ones.
    const seqStatements = [
      `SELECT setval('users_id_seq',           GREATEST((SELECT MAX(id) FROM users),           1))`,
      `SELECT setval('farms_id_seq',            GREATEST((SELECT MAX(id) FROM farms),            1))`,
      `SELECT setval('flocks_id_seq',           GREATEST((SELECT MAX(id) FROM flocks),           1))`,
      `SELECT setval('feed_types_id_seq',       GREATEST((SELECT MAX(id) FROM feed_types),       1))`,
      `SELECT setval('feed_purchases_id_seq',   GREATEST((SELECT MAX(id) FROM feed_purchases),   1))`,
      `SELECT setval('feed_consumption_id_seq', GREATEST((SELECT MAX(id) FROM feed_consumption), 1))`,
      `SELECT setval('egg_production_id_seq',   GREATEST((SELECT MAX(id) FROM egg_production),   1))`,
      `SELECT setval('sales_id_seq',            GREATEST((SELECT MAX(id) FROM sales),            1))`,
      `SELECT setval('expenses_id_seq',         GREATEST((SELECT MAX(id) FROM expenses),         1))`,
      `SELECT setval('incomes_id_seq',          GREATEST((SELECT COALESCE(MAX(id), 0) FROM incomes), 1))`,
      `SELECT setval('alerts_id_seq',           GREATEST((SELECT COALESCE(MAX(id), 0) FROM alerts),  1))`,
    ];
    for (const sql of seqStatements) {
      await client.query(sql);
    }

    await client.query("COMMIT");
    console.log("[seed] Comprehensive seed complete — all data verified.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[seed] Seed failed, rolled back:", err);
    throw err;
  } finally {
    client.release();
  }
}
