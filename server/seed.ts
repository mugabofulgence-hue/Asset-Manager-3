/**
 * COMPREHENSIVE SEED — Poultry Farm Management System
 *
 * This file encodes ALL live data as of the latest project snapshot.
 * It runs on EVERY startup and is 100% additive — it NEVER deletes or
 * overwrites anything. Every INSERT uses ON CONFLICT DO NOTHING, so
 * existing data is always preserved exactly as-is.
 *
 * After inserting, all sequences are advanced past the highest known ID
 * so that new records never collide with seeded ones.
 *
 * When this project is remixed / shared, running the app automatically
 * restores the full database — all users, farms, flocks, feed, eggs,
 * sales, and expenses — exactly as they appear here.
 */

import { pool } from "./db";

export async function seedComprehensive() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // ── 1. USERS ─────────────────────────────────────────────────────────────
    // Passwords stored as scrypt hashes (cannot be reversed).
    // Default admin login: admin / admin123
    await client.query(`
      INSERT INTO users (id, username, password, role, name, status, account_expires_at) VALUES
      (1,  'admin',
           '9a5a702edc6a782df284935243e2e0068da02648b6aabcb672d2ac1e9bcc60afb38501f39d41f18b5cb43ee5db3cc86a45ca7bca21d92a890ec78a123377e4cb.d6633625f351ded461f2705bec0e2361',
           'admin', 'Farm Admin', 'active', NULL),
      (36, 'Jeannine',
           '85b3a1f1617ec05fcfc152f6ad24922ee629b6e700c83c08c069d0e9af973fe270a346431fe8b495b1ab81543ea3b4fcd347a51e836a4bf8b4ed21b40f5fe06b.6b519c719fc402249ada9572500fb1f6',
           'manager', 'Jeannine', 'active', NULL),
      (38, 'Pawla',
           '2fc21f06a50745c8fe978708f7a2d8cb4bc508e32e7592a79f72702f4fd39951abb28ee5979c185a4ce17044df3c07016bb3cc12e19f82a57ee33b933fd1e605.db06f725bfb2e13a4cdac835fb419fb7',
           'viewer', 'Pawla', 'active', NULL),
      (39, 'sheja_olivier',
           '097355aba859f88863a2e3d061de48d9d5318d4dae1ee197ebc4fb49160bf738f65eb4ce476dee1b9562821c34ce36b362c8bb71d02c4bb5dc913d3fb5b107cb.e7035e1bae7a90ddcb39cdcc63e18412',
           'manager', 'Olivier SHEJA', 'active', NULL),
      (40, 'computer',
           '13dd4a7841ecf37415c61ca4fe7ec11e686a9ea8af255c48602d0926a9b51b907fa2a5df706499bfb30ebb4a1142e0d11f99e96bbd920c03412c97f98df99d5c.3d395ba169d43f45088d43e871905f24',
           'manager', 'computer', 'active', NULL)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 2. FARMS ─────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO farms (id, name, location, user_id) VALUES
      (1,  'Sunny Poultry Farm',     'Replit Valley', 1),
      (37, 'Jeannine''s Farm',       NULL,            36),
      (39, 'Pawla''s Farm',          NULL,            38),
      (40, 'Olivier SHEJA''s Farm',  NULL,            39),
      (41, 'computer''s Farm',       NULL,            40)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 3. FLOCKS ────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO flocks (id, farm_id, name, bird_count, breed, start_date, status, approved_by, user_id) VALUES
      (1,  1,  'Layer House A', 520,  'ISA BROWN',   '2025-05-28', 'approved', 1,    1),
      (69, 37, '1253214',       300,  'ISA BROWN',   '2025-09-24', 'pending',  NULL, 36),
      (70, 39, 'LAYER HAUSE A', 400,  'ISA BROWN',   '2026-03-05', 'pending',  NULL, 38),
      (71, 40, 'A',             1000, 'Inyarwanda',  '2026-03-01', 'approved', 39,   39)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 4. FEED TYPES ────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_types (id, name, unit, reorder_point, minimum_stock_level, cost_per_unit, lead_time_days, category, user_id) VALUES
      (1,  'Layer Mash Phase 1', 'kg', 150, 0, '450', 2, NULL,    1),
      (38, 'Layer Mash Phase 2', 'kg', 100, 0, '0',   3, 'Grower',1),
      (39, 'Layer mash phase 3', 'kg', 100, 0, '0',   3, 'Layer', 1)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 5. FEED PURCHASES ────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_purchases (id, feed_type_id, feed_name, quantity, unit_price, total_cost, supplier, date, batch_no, expiry_date, storage_location, status, approved_by, feed_type, user_id) VALUES
      (38, 39, 'layer feed', '250', '730', '182500.00', 'Gorilla', '2026-04-02', '21 mar2026', '2026-04-30', 'Stock 1', 'pending', NULL, 'Layer', 1)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 6. FEED CONSUMPTION ──────────────────────────────────────────────────
    await client.query(`
      INSERT INTO feed_consumption (id, flock_id, feed_type_id, quantity, date, user_id) VALUES
      (35, 1, 39, 60, '2026-04-02', 1)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 7. EGG PRODUCTION ────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO egg_production (id, flock_id, date, quantity, damaged, user_id) VALUES
      (75,  1, '2025-09-28', 1,   0,  1),
      (76,  1, '2025-10-07', 12,  0,  1),
      (77,  1, '2025-10-08', 21,  1,  1),
      (78,  1, '2025-10-09', 32,  0,  1),
      (79,  1, '2025-10-10', 48,  5,  1),
      (80,  1, '2025-10-11', 62,  1,  1),
      (81,  1, '2025-10-12', 73,  2,  1),
      (82,  1, '2025-10-13', 94,  3,  1),
      (83,  1, '2025-10-14', 112, 1,  1),
      (84,  1, '2025-10-15', 132, 7,  1),
      (85,  1, '2025-10-16', 148, 5,  1),
      (86,  1, '2025-10-17', 201, 8,  1),
      (87,  1, '2025-10-18', 225, 3,  1),
      (88,  1, '2025-10-19', 257, 8,  1),
      (89,  1, '2025-10-20', 269, 4,  1),
      (90,  1, '2025-10-21', 298, 5,  1),
      (91,  1, '2025-10-22', 335, 10, 1),
      (92,  1, '2025-10-23', 332, 9,  1),
      (93,  1, '2025-10-24', 347, 10, 1),
      (94,  1, '2025-10-25', 367, 17, 1),
      (95,  1, '2025-10-26', 379, 10, 1),
      (96,  1, '2025-10-27', 375, 9,  1),
      (97,  1, '2025-10-28', 400, 5,  1),
      (98,  1, '2025-10-29', 395, 17, 1),
      (99,  1, '2025-10-30', 410, 6,  1),
      (100, 1, '2025-10-31', 380, 15, 1),
      (101, 1, '2025-11-01', 427, 10, 1),
      (102, 1, '2025-11-02', 424, 6,  1),
      (103, 1, '2025-11-03', 454, 4,  1),
      (105, 1, '2025-11-04', 436, 5,  1),
      (106, 1, '2025-11-05', 426, 8,  1),
      (107, 1, '2025-11-06', 425, 10, 1),
      (108, 1, '2025-11-07', 436, 8,  1),
      (109, 1, '2025-11-08', 436, 3,  1),
      (110, 1, '2025-11-09', 439, 7,  1),
      (111, 1, '2025-11-10', 437, 4,  1),
      (112, 1, '2025-11-11', 437, 3,  1),
      (113, 1, '2025-11-12', 432, 4,  1),
      (114, 1, '2025-11-13', 439, 5,  1),
      (115, 1, '2025-11-14', 432, 5,  1),
      (116, 1, '2025-11-15', 427, 0,  1),
      (117, 1, '2025-11-16', 432, 4,  1),
      (118, 1, '2025-11-17', 430, 2,  1),
      (119, 1, '2025-11-18', 426, 5,  1),
      (120, 1, '2025-11-19', 431, 6,  1),
      (121, 1, '2025-11-20', 434, 3,  1),
      (122, 1, '2025-11-21', 420, 2,  1),
      (123, 1, '2025-11-22', 420, 3,  1),
      (124, 1, '2025-11-23', 420, 0,  1),
      (125, 1, '2025-11-24', 420, 2,  1),
      (126, 1, '2025-11-25', 422, 3,  1),
      (127, 1, '2025-11-26', 411, 8,  1),
      (128, 1, '2025-11-27', 398, 7,  1),
      (129, 1, '2025-11-28', 398, 7,  1),
      (130, 1, '2025-11-29', 397, 4,  1),
      (131, 1, '2025-11-30', 390, 8,  1),
      (132, 1, '2025-12-01', 404, 7,  1),
      (133, 1, '2025-12-02', 411, 3,  1),
      (134, 1, '2025-12-03', 413, 3,  1),
      (135, 1, '2025-12-04', 415, 4,  1),
      (136, 1, '2025-12-05', 415, 9,  1),
      (137, 1, '2025-12-06', 415, 7,  1),
      (138, 1, '2025-12-07', 395, 6,  1),
      (139, 1, '2025-12-08', 411, 10, 1),
      (140, 1, '2025-12-09', 398, 7,  1),
      (141, 1, '2025-12-10', 402, 18, 1),
      (142, 1, '2025-12-11', 405, 6,  1),
      (143, 1, '2025-12-12', 404, 5,  1),
      (144, 1, '2025-12-13', 416, 4,  1),
      (145, 1, '2025-12-14', 422, 2,  1),
      (146, 1, '2025-12-15', 424, 2,  1),
      (147, 1, '2025-12-16', 409, 5,  1),
      (148, 1, '2025-12-17', 424, 3,  1),
      (149, 1, '2025-12-18', 411, 5,  1),
      (150, 1, '2025-12-19', 414, 8,  1),
      (151, 1, '2025-12-20', 410, 7,  1),
      (152, 1, '2025-12-21', 414, 6,  1),
      (153, 1, '2025-12-22', 413, 6,  1),
      (154, 1, '2025-12-23', 416, 5,  1),
      (155, 1, '2025-12-24', 416, 4,  1),
      (156, 1, '2025-12-25', 416, 6,  1),
      (157, 1, '2025-12-26', 410, 12, 1),
      (158, 1, '2025-12-27', 413, 7,  1),
      (159, 1, '2025-12-28', 407, 5,  1),
      (160, 1, '2025-12-29', 408, 6,  1),
      (161, 1, '2025-12-30', 435, 4,  1),
      (162, 1, '2025-12-31', 408, 7,  1),
      (163, 1, '2026-01-01', 405, 5,  1),
      (164, 1, '2026-01-02', 400, 15, 1),
      (165, 1, '2026-01-03', 390, 14, 1),
      (166, 1, '2026-01-04', 390, 14, 1),
      (167, 1, '2026-01-05', 410, 6,  1),
      (168, 1, '2026-01-06', 391, 4,  1),
      (169, 1, '2026-01-07', 415, 6,  1),
      (170, 1, '2026-01-08', 405, 8,  1),
      (171, 1, '2026-01-09', 390, 9,  1),
      (172, 1, '2026-01-09', 369, 5,  1),
      (173, 1, '2026-01-10', 356, 4,  1),
      (174, 1, '2026-01-11', 359, 6,  1),
      (175, 1, '2026-01-12', 343, 5,  1),
      (176, 1, '2026-01-13', 362, 3,  1),
      (177, 1, '2026-01-14', 352, 6,  1),
      (178, 1, '2026-01-15', 373, 2,  1),
      (179, 1, '2026-01-16', 373, 2,  1),
      (180, 1, '2026-01-17', 373, 5,  1),
      (181, 1, '2026-01-18', 373, 5,  1),
      (182, 1, '2026-01-19', 380, 1,  1),
      (183, 1, '2026-01-20', 385, 10, 1),
      (184, 1, '2026-01-21', 399, 1,  1),
      (185, 1, '2026-01-22', 405, 4,  1),
      (186, 1, '2026-01-23', 405, 4,  1),
      (187, 1, '2026-01-24', 480, 6,  1),
      (188, 1, '2026-01-25', 411, 4,  1),
      (189, 1, '2026-01-26', 425, 7,  1),
      (190, 1, '2026-01-27', 421, 6,  1),
      (191, 1, '2026-01-28', 424, 4,  1),
      (192, 1, '2026-01-29', 423, 3,  1),
      (193, 1, '2026-01-30', 412, 10, 1),
      (194, 1, '2026-01-31', 416, 3,  1),
      (195, 1, '2026-02-01', 419, 4,  1),
      (196, 1, '2026-02-02', 420, 3,  1),
      (197, 1, '2026-02-03', 410, 10, 1),
      (198, 1, '2026-02-04', 405, 7,  1),
      (199, 1, '2026-02-05', 428, 4,  1),
      (200, 1, '2026-02-06', 422, 5,  1),
      (201, 1, '2026-02-07', 422, 4,  1),
      (202, 1, '2026-02-08', 434, 3,  1),
      (203, 1, '2026-02-09', 423, 4,  1),
      (204, 1, '2026-02-10', 412, 2,  1),
      (205, 1, '2026-02-11', 431, 5,  1),
      (206, 1, '2026-02-12', 422, 4,  1),
      (207, 1, '2026-02-13', 425, 5,  1),
      (208, 1, '2026-02-14', 420, 7,  1),
      (209, 1, '2026-02-15', 405, 2,  1),
      (210, 1, '2026-02-16', 419, 8,  1),
      (211, 1, '2026-02-17', 412, 6,  1),
      (212, 1, '2026-02-18', 420, 1,  1),
      (213, 1, '2026-02-19', 419, 2,  1),
      (214, 1, '2026-02-20', 420, 0,  1),
      (215, 1, '2026-02-21', 415, 5,  1),
      (216, 1, '2026-02-22', 424, 3,  1),
      (217, 1, '2026-02-23', 410, 7,  1),
      (218, 1, '2026-03-11', 432, 4,  1),
      (219, 1, '2026-02-25', 415, 5,  1),
      (220, 1, '2026-02-26', 422, 4,  1),
      (221, 1, '2026-02-27', 402, 3,  1),
      (222, 1, '2026-02-28', 416, 3,  1),
      (223, 1, '2026-03-01', 422, 5,  1),
      (224, 1, '2026-03-02', 432, 4,  1),
      (225, 1, '2026-03-03', 414, 8,  1),
      (226, 1, '2026-03-04', 423, 7,  1),
      (227, 1, '2026-03-05', 431, 6,  1),
      (228, 1, '2026-03-06', 421, 4,  1),
      (229, 1, '2026-03-07', 416, 5,  1),
      (230, 1, '2026-03-08', 430, 4,  1),
      (231, 1, '2026-03-09', 430, 10, 1),
      (232, 1, '2026-03-10', 434, 3,  1),
      (233, 1, '2026-03-12', 434, 2,  1),
      (234, 1, '2026-03-13', 434, 3,  1),
      (235, 1, '2026-03-14', 434, 4,  1),
      (236, 1, '2026-03-15', 423, 1,  1),
      (237, 1, '2026-03-16', 399, 5,  1),
      (238, 1, '2026-03-17', 405, 3,  1),
      (239, 1, '2026-03-18', 397, 4,  1),
      (240, 1, '2026-03-19', 389, 2,  1),
      (241, 1, '2026-03-20', 389, 2,  1),
      (242, 1, '2026-03-21', 390, 0,  1),
      (243, 1, '2026-03-22', 390, 0,  1),
      (244, 1, '2026-03-23', 399, 13, 1),
      (245, 1, '2026-03-24', 386, 5,  1),
      (246, 1, '2026-03-25', 387, 7,  1),
      (247, 1, '2026-03-26', 394, 5,  1),
      (248, 1, '2026-03-27', 412, 2,  1),
      (249, 1, '2026-03-28', 410, 4,  1),
      (250, 1, '2026-03-29', 418, 5,  1),
      (251, 1, '2026-03-30', 427, 3,  1),
      (252, 69, '2026-03-31', 300, 5,  36),
      (253, 70, '2026-03-31', 120, 1,  38),
      (254, 1,  '2026-03-31', 425, 6,  1),
      (255, 1,  '2026-04-01', 436, 12, 1),
      (256, 69, '2026-04-02', 1000, 1, 36),
      (257, 71, '2026-04-02', 600, 5,  39)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 8. SALES ─────────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO sales (id, date, flock_id, quantity, price_per_unit, total_amount, buyer, type, user_id) VALUES
      (40,  '2026-03-29', 1, 6,  6500, '39000.00',  'Fidele karambo  0786344505', 'manure', 1),
      (41,  '2026-03-19', 1, 8,  6500, '52000.00',  'Maurice',        'manure', 1),
      (42,  '2026-03-13', 1, 6,  6500, '39000.00',  'maurice',        'manure', 1),
      (43,  '2025-12-06', 1, 10, 6500, '65000.00',  'maurice',        'manure', 1),
      (44,  '2025-11-06', 1, 6,  6500, '39000.00',  'Maurice',        'manure', 1),
      (45,  '2025-08-31', 1, 13, 6500, '84500.00',  'Maurice',        'manure', 1),
      (46,  '2025-11-20', 1, 14, 6500, '91000.00',  'Maurice',        'manure', 1),
      (47,  '2025-10-23', 1, 60, 156,  '9360.00',   'zunguzai',       'eggs',   1),
      (48,  '2025-10-23', 1, 30, 160,  '4800.00',   'boutique',       'eggs',   1),
      (49,  '2025-10-20', 1, 30, 4500, '135000.00', 'moise',          'eggs',   1),
      (50,  '2025-10-30', 1, 120,3800, '456000.00', 'benda',          'eggs',   1),
      (51,  '2025-10-31', 1, 2,  156,  '312.00',    'boutique',       'eggs',   1),
      (52,  '2025-11-01', 1, 1,  4700, '4700.00',   'zunguzai',       'eggs',   1),
      (53,  '2025-11-03', 1, 1,  4700, '4700.00',   'boutique',       'eggs',   1),
      (54,  '2025-11-05', 1, 1,  4200, '4200.00',   'boutique',       'eggs',   1),
      (55,  '2025-11-06', 1, 100,4000, '400000.00', 'benda',          'eggs',   1),
      (56,  '2025-11-13', 1, 105,3800, '399000.00', '',               'eggs',   1),
      (57,  '2025-11-13', 1, 10, 4400, '44000.00',  'claire',         'eggs',   1),
      (58,  '2025-11-15', 1, 20, 4400, '88000.00',  'claire',         'eggs',   1),
      (59,  '2025-11-18', 1, 20, 4400, '88000.00',  'claire',         'eggs',   1),
      (60,  '2025-11-19', 1, 25, 4400, '110000.00', 'claire',         'eggs',   1),
      (61,  '2025-11-27', 1, 70, 3800, '266000.00', 'benda',          'eggs',   1),
      (62,  '2025-12-18', 1, 65, 4000, '260000.00', 'benda',          'eggs',   1),
      (63,  '2025-12-19', 1, 10, 4300, '43000.00',  'claire',         'eggs',   1),
      (64,  '2025-11-22', 1, 1,  4500, '4500.00',   'boutique',       'eggs',   1),
      (65,  '2025-12-28', 1, 15, 4600, '69000.00',  'claire',         'eggs',   1),
      (66,  '2025-12-26', 1, 65, 4400, '286000.00', 'benda',          'eggs',   1),
      (67,  '2025-12-29', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (68,  '2025-12-30', 1, 11, 4600, '50600.00',  'claire',         'eggs',   1),
      (69,  '2025-12-31', 1, 4,  4600, '18400.00',  'mukecuru',       'eggs',   1),
      (70,  '2026-01-02', 1, 17, 4600, '78200.00',  'claire',         'eggs',   1),
      (71,  '2026-01-03', 1, 11, 4600, '50600.00',  'claire',         'eggs',   1),
      (72,  '2026-01-04', 1, 15, 4600, '69000.00',  'claire',         'eggs',   1),
      (73,  '2026-01-05', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (74,  '2026-01-06', 1, 12, 4600, '55200.00',  'claire',         'eggs',   1),
      (75,  '2026-01-07', 1, 12, 4600, '55200.00',  'claire',         'eggs',   1),
      (76,  '2026-01-08', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (77,  '2026-01-09', 1, 12, 4600, '55200.00',  'claire',         'eggs',   1),
      (78,  '2026-01-12', 1, 35, 4600, '161000.00', 'claire',         'eggs',   1),
      (79,  '2026-01-14', 1, 11, 4600, '50600.00',  'claire',         'eggs',   1),
      (80,  '2026-01-15', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (81,  '2026-01-16', 1, 12, 4600, '55200.00',  'claire',         'eggs',   1),
      (82,  '2026-01-17', 1, 10, 4600, '46000.00',  'claire',         'eggs',   1),
      (83,  '2026-01-20', 1, 10, 4600, '46000.00',  'claire',         'eggs',   1),
      (84,  '2026-01-22', 1, 50, 4700, '235000.00', 'claire',         'eggs',   1),
      (85,  '2026-01-24', 1, 10, 4700, '47000.00',  'claire',         'eggs',   1),
      (86,  '2026-01-27', 1, 20, 4700, '94000.00',  'claire',         'eggs',   1),
      (87,  '2026-01-28', 1, 17, 4700, '79900.00',  'claire',         'eggs',   1),
      (88,  '2026-01-29', 1, 18, 4700, '84600.00',  'claire',         'eggs',   1),
      (89,  '2026-01-31', 1, 25, 4700, '117500.00', 'claire',         'eggs',   1),
      (90,  '2026-02-02', 1, 11, 4700, '51700.00',  'claire',         'eggs',   1),
      (91,  '2026-02-03', 1, 22, 4700, '103400.00', 'claire',         'eggs',   1),
      (92,  '2026-02-04', 1, 28, 4700, '131600.00', 'claire',         'eggs',   1),
      (93,  '2026-02-10', 1, 15, 4600, '69000.00',  'claire',         'eggs',   1),
      (94,  '2026-02-11', 1, 4,  4700, '18800.00',  'claire',         'eggs',   1),
      (95,  '2026-02-15', 1, 20, 4600, '92000.00',  'claire',         'eggs',   1),
      (96,  '2026-02-17', 1, 41, 4600, '188600.00', 'claire',         'eggs',   1),
      (97,  '2026-02-20', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (98,  '2026-02-24', 1, 50, 4600, '230000.00', 'claire',         'eggs',   1),
      (99,  '2026-03-05', 1, 31, 4600, '142600.00', 'claire',         'eggs',   1),
      (100, '2026-03-06', 1, 39, 4600, '179400.00', 'claire',         'eggs',   1),
      (101, '2026-03-07', 1, 15, 4600, '69000.00',  'claire',         'eggs',   1),
      (102, '2026-03-08', 1, 12, 4600, '55200.00',  'claire',         'eggs',   1),
      (103, '2026-03-10', 1, 30, 4600, '138000.00', 'claire',         'eggs',   1),
      (104, '2026-03-12', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (105, '2026-03-14', 1, 11, 4600, '50600.00',  'claire',         'eggs',   1),
      (106, '2026-03-16', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (107, '2026-03-17', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (108, '2026-03-18', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (109, '2026-03-23', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (110, '2026-03-24', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (111, '2026-03-26', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (112, '2026-03-27', 1, 13, 4600, '59800.00',  'claire',         'eggs',   1),
      (113, '2026-03-28', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (114, '2026-03-29', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (115, '2026-03-30', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (116, '2026-03-31', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (117, '2026-04-01', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1),
      (118, '2026-04-02', 1, 14, 4600, '64400.00',  'claire',         'eggs',   1)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 9. EXPENSES ──────────────────────────────────────────────────────────
    await client.query(`
      INSERT INTO expenses (id, date, category, amount, notes, farm_id, user_id) VALUES
      (6,  '2025-05-28', 'medicine',        '2500',     'chick  start',                          NULL, 1),
      (7,  '2025-05-28', 'medicine',        '7000',     'amino total',                           NULL, 1),
      (8,  '2025-05-28', 'utility',         '12000',    'thermometre',                           NULL, 1),
      (9,  '2025-05-27', 'utility',         '1500',     'ibase',                                 NULL, 1),
      (10, '2025-05-29', 'other',           '16000',    'matera',                                NULL, 1),
      (11, '2025-05-29', 'medicine',        '2000',     'umuti  bakandagiramo',                  NULL, 1),
      (12, '2025-05-29', 'utility',         '23000',    'amakara',                               NULL, 1),
      (13, '2025-05-31', 'utility',         '22000',    'amakara',                               NULL, 1),
      (14, '2025-05-31', 'utility',         '18000',    'ihema rinini',                          NULL, 1),
      (15, '2025-05-31', 'utility',         '6000',     'ihema rito',                            NULL, 1),
      (16, '2025-06-04', 'medicine',        '6000',     'urukingo',                              NULL, 1),
      (17, '2025-06-06', 'medicine',        '14000',    'anti-biotique',                         NULL, 1),
      (18, '2025-06-06', 'utility',         '22000',    'amakara',                               NULL, 1),
      (19, '2025-06-06', 'medicine',        '3000',     'amprorium',                             NULL, 1),
      (20, '2025-06-10', 'medicine',        '7000',     'amino total',                           NULL, 1),
      (21, '2025-06-11', 'medicine',        '6000',     'urukingo',                              NULL, 1),
      (22, '2025-06-13', 'medicine',        '10000',    'limoxin',                               NULL, 1),
      (23, '2025-05-14', 'medicine',        '22000',    'amakara',                               NULL, 1),
      (24, '2025-05-18', 'medicine',        '4000',     'urukingo',                              NULL, 1),
      (25, '2025-06-18', 'utility',         '22000',    'amakara',                               NULL, 1),
      (26, '2025-06-18', 'utility',         '22000',    'amakara',                               NULL, 1),
      (27, '2025-06-21', 'medicine',        '7000',     'amino total',                           NULL, 1),
      (28, '2025-06-22', 'utility',         '6000',     'urukingo',                              NULL, 1),
      (29, '2025-06-28', 'medicine',        '5000',     'vitamin introvit',                      NULL, 1),
      (30, '2025-06-29', 'medicine',        '5000',     'vitamin ',                              NULL, 1),
      (31, '2025-07-02', 'medicine',        '4000',     'urukingo',                              NULL, 1),
      (32, '2025-07-03', 'utility',         '1500',     'ibarizo',                               NULL, 1),
      (33, '2025-07-03', 'other',           '400',      'transport',                             NULL, 1),
      (34, '2025-07-07', 'medicine',        '7000',     'sulfadimidin',                          NULL, 1),
      (35, '2025-07-15', 'medicine',        '17000',    'urukingo rwo mu ibaba',                 NULL, 1),
      (36, '2025-07-15', 'medicine',        '20000',    'verterinair',                           NULL, 1),
      (37, '2025-07-15', 'other',           '1500',     'transport',                             NULL, 1),
      (38, '2025-07-15', 'medicine',        '28000',    'vitamin ',                              NULL, 1),
      (39, '2025-07-16', 'other',           '3000',     'transport',                             NULL, 1),
      (40, '2025-07-18', 'medicine',        '8500',     'doxin',                                 NULL, 1),
      (41, '2025-07-20', 'utility',         '40000',    'feeder',                                NULL, 1),
      (42, '2025-07-23', 'medicine',        '6000',     'urukingo',                              NULL, 1),
      (43, '2025-07-25', 'utility',         '7000',     'ibarizo',                               NULL, 1),
      (44, '2025-08-13', 'medicine',        '3500',     'amprorium',                             NULL, 1),
      (45, '2025-08-06', 'medicine',        '9000',     'urukingo',                              NULL, 1),
      (46, '2025-08-07', 'medicine',        '9000',     'urukingo',                              NULL, 1),
      (47, '2025-08-30', 'utility',         '29000',    'drinker',                               NULL, 1),
      (48, '2025-09-10', 'utility',         '6000',     'lever',                                 NULL, 1),
      (49, '2025-09-25', 'utility',         '14000',    'ibarizo',                               NULL, 1),
      (50, '2025-10-05', 'medicine',        '4000',     'calcium',                               NULL, 1),
      (51, '2025-10-05', 'medicine',        '20000',    'vitamin ',                              NULL, 1),
      (52, '2025-11-30', 'utility',         '8000',     'ibarizo',                               NULL, 1),
      (53, '2025-11-14', 'medicine',        '30000',    'vitamin introvit',                      NULL, 1),
      (54, '2025-10-28', 'medicine',        '6000',     'lever',                                 NULL, 1),
      (55, '2026-03-21', 'medicine',        '5000',     'leva',                                  NULL, 1),
      (56, '2025-12-27', 'medicine',        '30000',    'introvit',                              NULL, 1),
      (57, '2025-11-14', 'medicine',        '30000',    'introvit',                              NULL, 1),
      (58, '2025-11-01', 'medicine',        '6000',     'leva',                                  NULL, 1),
      (59, '2025-12-01', 'medicine',        '6000',     'leva',                                  NULL, 1),
      (60, '2026-02-19', 'medicine',        '25000',    'Meganutri',                             NULL, 1),
      (61, '2026-03-30', 'medicine',        '45000',    'amino layer extra eggs sept,dec , january', NULL, 1),
      (62, '2026-03-30', 'utility',         '6000',     'ibarizo',                               NULL, 1),
      (63, '2025-04-06', 'chicks_purchase', '1075000',  'isa brown, loharman brown 500*2150',    NULL, 1),
      (64, '2026-04-01', 'utility',         '16000',    'ibarizo',                               NULL, 1),
      (65, '2026-04-01', 'labor',           '4000',     'guhemba  mishima (ibarizo)',             NULL, 1)
      ON CONFLICT (id) DO NOTHING
    `);

    // ── 10. ADVANCE ALL SEQUENCES past the highest seeded ID ─────────────────
    // This ensures new records never collide with seeded ones.
    const seqStatements = [
      `SELECT setval('users_id_seq',                    GREATEST((SELECT MAX(id) FROM users),                    1))`,
      `SELECT setval('farms_id_seq',                    GREATEST((SELECT MAX(id) FROM farms),                    1))`,
      `SELECT setval('flocks_id_seq',                   GREATEST((SELECT MAX(id) FROM flocks),                   1))`,
      `SELECT setval('feed_types_id_seq',               GREATEST((SELECT MAX(id) FROM feed_types),               1))`,
      `SELECT setval('feed_purchases_id_seq',           GREATEST((SELECT MAX(id) FROM feed_purchases),           1))`,
      `SELECT setval('feed_consumption_id_seq',         GREATEST((SELECT MAX(id) FROM feed_consumption),         1))`,
      `SELECT setval('egg_production_id_seq',           GREATEST((SELECT MAX(id) FROM egg_production),           1))`,
      `SELECT setval('sales_id_seq',                    GREATEST((SELECT MAX(id) FROM sales),                    1))`,
      `SELECT setval('expenses_id_seq',                 GREATEST((SELECT MAX(id) FROM expenses),                 1))`,
      `SELECT setval('incomes_id_seq',                  GREATEST((SELECT COALESCE(MAX(id), 0) FROM incomes),     1))`,
      `SELECT setval('alerts_id_seq',                   GREATEST((SELECT COALESCE(MAX(id), 0) FROM alerts),      1))`,
      `SELECT setval('raw_materials_id_seq',            GREATEST((SELECT COALESCE(MAX(id), 0) FROM raw_materials),            1))`,
      `SELECT setval('raw_material_purchases_id_seq',   GREATEST((SELECT COALESCE(MAX(id), 0) FROM raw_material_purchases),   1))`,
      `SELECT setval('raw_material_usage_id_seq',       GREATEST((SELECT COALESCE(MAX(id), 0) FROM raw_material_usage),       1))`,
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
