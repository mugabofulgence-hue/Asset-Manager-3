# Poultry Farm Account & Inventory Management System

## Overview

This is a full-stack web application for poultry farmers to manage their farm operations, including flock tracking, feed inventory, egg production, sales, expenses, profit/loss calculations, and AI-powered alerts. The system provides a modern, mobile-first dashboard with real-time KPIs and actionable notifications.

The app follows a monorepo structure with three main directories:
- `client/` — React SPA frontend
- `server/` — Express.js backend API
- `shared/` — Shared TypeScript types, Zod schemas, and database models

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React (SPA, not SSR) with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state; no global client state library
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Charts**: Recharts for dashboard analytics and production trends
- **Forms**: React Hook Form with Zod resolvers for validation
- **Styling**: Tailwind CSS with CSS variables for theming (emerald/agricultural color scheme), custom fonts (Outfit for display, Plus Jakarta Sans for body)
- **Build Tool**: Vite with React plugin
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Runtime**: Node.js with TypeScript (tsx for dev, esbuild for production)
- **Framework**: Express.js (v5)
- **API Pattern**: RESTful JSON API, all routes prefixed with `/api/`
- **Route definitions**: Centralized in `shared/routes.ts` with Zod schemas for request/response validation
- **Authentication**: Passport.js with local strategy (username/password), express-session with MemoryStore, scrypt password hashing
- **Session management**: Server-side sessions (MemoryStore in dev, connect-pg-simple available for production)
- **AI Integration**: OpenAI SDK configured via Replit AI Integrations environment variables (`AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`) for smart alert generation
- **Dev server**: Vite middleware in development, static file serving in production

### Data Storage
- **Database**: PostgreSQL (required, via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema definition**: `shared/schema.ts` — all tables defined here using Drizzle's `pgTable`
- **Schema push**: `npm run db:push` uses drizzle-kit to push schema changes
- **Migrations**: Output to `./migrations/` directory via drizzle-kit
- **Validation**: drizzle-zod generates Zod schemas from Drizzle table definitions

### Core Database Tables
- `users` — Authentication (username, password hash, role)
- `farms` — Farm locations
- `flocks` — Bird groups per farm (breed, count, start date)
- `feed_types` — Feed catalog with reorder points and costs
- `feed_purchases` — Incoming feed inventory
- `feed_consumption` — Daily feed usage tracking
- `egg_production` — Daily egg production records
- `sales` — Outgoing egg sales with pricing
- `expenses` — Cost tracking by category
- `alerts` — System-generated notifications (severity levels, read status)
- `conversations` / `messages` — AI chat history (Replit integration)

### Storage Layer
- `server/storage.ts` defines an `IStorage` interface with methods for all CRUD operations
- Database queries use Drizzle's query builder with `eq`, `sum`, `and`, `gte`, `lte` operators
- Feed stock calculated as purchases minus consumption
- Egg stock calculated as production minus sales

### Authentication & Authorization
- Session-based auth with Passport.js local strategy
- Role-based access: admin, manager, viewer
- Protected routes use `requireAuth` middleware
- Frontend uses `useAuth` hook for auth state management
- Unauthenticated users redirected to `/auth` login page

### Data Isolation & Security
- Every authenticated user sees **only their own data** — all list/get queries filter by `userId`
- `getScopeUserId(req)` extracts the current user's ID for all scoped queries
- `ownerWhere(table, id, userId?)` helper in `storage.ts` enforces ownership on every UPDATE and DELETE — a user can only mutate records they own
- Flock ownership validated on create for egg production, sales, and feed consumption (prevents cross-user flock injection)
- Internal operations (admin `deleteUser`, seed, farm repair) bypass userId scoping by passing `undefined`
- New users start with zero data; their personal farm is auto-created when an admin activates their account

### Seed & Remix Safety
- `server/seed.ts` — `seedComprehensive()` encodes all live data (users, farms, flocks, feed, eggs, sales, expenses)
- Runs on **every startup** — 100% additive; every INSERT uses `ON CONFLICT DO NOTHING` so existing data is never touched
- All sequences advanced past the highest seeded ID to prevent ID collisions with new records
- When the project is remixed or shared, the full production database is automatically restored on first boot

### Build & Deployment
- **Dev**: `npm run dev` — tsx runs server with Vite middleware for HMR
- **Build**: `npm run build` — Vite builds client to `dist/public/`, esbuild bundles server to `dist/index.cjs`
- **Production**: `npm start` — Node.js serves the built bundle
- Server dependencies are selectively bundled (allowlist in `script/build.ts`) to reduce cold start times

### Key Frontend Pages
- `/auth` — Login page
- `/` — Dashboard with KPI cards and charts
- `/flocks` — Flock management (CRUD)
- `/feed` — Feed types and purchase tracking
- `/eggs` — Egg production records
- `/sales` — Sales management
- `/expenses` — Expense tracking
- `/alerts` — Notification center with severity indicators

## External Dependencies

### Database
- **PostgreSQL** — Primary data store, required via `DATABASE_URL` environment variable

### AI Services
- **OpenAI API** (via Replit AI Integrations) — Used for smart alert generation and AI chat features
  - Configured with `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - Supports text chat, voice chat (speech-to-text, text-to-speech), and image generation

### Replit Integrations
- `@replit/vite-plugin-runtime-error-modal` — Runtime error overlay in dev
- `@replit/vite-plugin-cartographer` — Dev tooling (dev only)
- `@replit/vite-plugin-dev-banner` — Dev banner (dev only)
- Audio integration utilities in `client/replit_integrations/audio/` and `server/replit_integrations/audio/`
- Chat storage in `server/replit_integrations/chat/`
- Image generation in `server/replit_integrations/image/`
- Batch processing utilities in `server/replit_integrations/batch/`

### Key NPM Packages
- **Frontend**: React, Wouter, TanStack React Query, Recharts, React Hook Form, Radix UI, Tailwind CSS, date-fns, Framer Motion, shadcn/ui components
- **Backend**: Express v5, Passport.js, Drizzle ORM, Zod, express-session, memorystore
- **Shared**: drizzle-zod, zod for schema validation across client and server