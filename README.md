# ETHNO Woodwares — CultureFurniture E-Commerce Store

A full-stack e-commerce storefront and Admin Dashboard for **Pakistani heritage furniture**, built with **React 18**, **TypeScript**, **Tailwind CSS**, **Express.js**, **Drizzle ORM**, **PostgreSQL**, **Better Auth**, **Zod**, and **React Hook Form**.

---

## Screenshots

### Storefront Hero & Editorial Showcase
![ETHNO Woodwares Storefront Hero](./public/store_1.PNG)

### Catalog Filtering, Finishes & Pricing
![ETHNO Woodwares Product Catalog](./public/store_2.PNG)

### Admin Dashboard — Atelier Overview & Orders
![ETHNO Woodwares Admin Dashboard](./public/store_admin.PNG)

### Launch & Restock Notifications
![ETHNO Woodwares Notify the Launch](./public/nnotify.PNG)

---

## Features

- **Editorial Storefront**: Responsive React + Tailwind UI featuring hero showcase, room category browsing (`Sofas`, `Beds`, `Tables`, `Closets`, `Racks`), keyword search, sorting, in-stock filter, persistent likes, and detailed product pages with wood/fabric finish swatches.
- **Persistent Shopping Bag & Transactional Checkout**: Slide-over cart drawer persisted in `localStorage` with `(product, finish)` deduplication, live stock enforcement, and React Hook Form + Zod validated checkout that records orders inside a PostgreSQL transaction (`orders` + `order_items`) and decrements stock atomically.
- **Authentication & Role Access (Better Auth)**: Cookie-based email/password authentication powered by Better Auth with Drizzle PostgreSQL adapter and `admin` plugin (`customer` and `admin` roles, plus guest checkout support).
- **Admin Dashboard (`/admin`)**:
  - Live revenue, catalog, pending orders, and low-stock/inquiry KPIs.
  - Full Product CRUD using **React Hook Form + Zod** (`useFieldArray` for finish swatches, multipart image uploads via `multer` to `/uploads`, or choosing existing `/public/assets` images).
  - Category management, order fulfillment status workflow (`pending` → `confirmed` → `shipped` → `delivered` / `cancelled` with automatic stock restoration), and customer inquiry/newsletter management.
- **Shared End-to-End Validation (`shared/schemas.ts`)**: Zod schemas shared directly between React Hook Form (`@hookform/resolvers/zod`) on the frontend and Express route validation on the backend.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, React Router v6, Tailwind CSS, Lucide React |
| **Forms & Validation** | React Hook Form, Zod, `@hookform/resolvers` |
| **Backend** | Express.js 5, TypeScript (`tsx`), Multer |
| **Database & ORM** | Drizzle ORM (`drizzle-orm/pg-core`), PostgreSQL (`pg` + `@electric-sql/pglite`) |
| **Authentication** | Better Auth (`better-auth` + `drizzleAdapter` + `admin` plugin) |
| **Testing** | Vitest, Supertest |

---

## Setup Instructions

### 1. Prerequisites
- **Node.js** v20+ (tested on Node v22)
- **npm** v10+
- *(Optional)* **PostgreSQL 16/18** — if you leave `DATABASE_URL` blank, the server runs automatically on embedded **PGlite** (`./data/pgdata`) using genuine PostgreSQL schemas with zero external setup.

### 2. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd CultureFurniture
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Edit `.env`:
```env
# Leave blank to use embedded PGlite in ./data/pgdata, or set your PostgreSQL URL:
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/culture_furniture
DATABASE_URL=

PORT=3001
CLIENT_URL=http://localhost:5173

BETTER_AUTH_SECRET=replace-with-a-long-random-32-char-secret
BETTER_AUTH_URL=http://localhost:3001
```

### 4. Push Schema & Seed Initial Data *(Optional for External Postgres)*
When using an external PostgreSQL database (`DATABASE_URL` set), create the database first (e.g., `createdb culture_furniture`) and push the Drizzle schema:
```bash
npm run db:push
npm run db:seed
```
> Note: On server startup (`npm run dev` / `npm run start`), the backend also automatically ensures tables exist and seeds the 5 categories, 21 furniture pieces, and demo accounts if the database is empty.

### 5. Run in Development
Start both the Express API (`http://localhost:3001`) and Vite frontend (`http://localhost:5173`, proxying `/api` and `/uploads` to Express):
```bash
npm run dev
```
Open **http://localhost:5173** in your browser.

### 6. Build & Run in Production
```bash
npm run build
npm run start
```
The production Express server serves both `/api/*` and the compiled Vite bundle (`dist/`) at **http://localhost:3001**.

---

## Demo Accounts

You can sign in at `/auth` (or click **Fill Admin Credentials** / **Fill Customer Credentials** on the login page):

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@ethnowoodwares.com` | `Admin@12345` |
| **Customer** | `customer@ethnowoodwares.com` | `Customer@12345` |

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run Express backend (`tsx watch`) and Vite dev server concurrently |
| `npm run build` | Build frontend (`dist/`) and compile server TypeScript (`dist-server/`) |
| `npm run start` | Run the production Express server (`server/index.ts`) |
| `npm run typecheck` | Run TypeScript checks across client, server, and shared schemas |
| `npm test` | Run Vitest + Supertest API & database integration tests |
| `npm run db:push` | Push Drizzle PostgreSQL schema to `DATABASE_URL` |
| `npm run db:generate` | Generate Drizzle SQL migrations into `./drizzle` |
| `npm run db:seed` | Run idempotent database seed script |

---

## Project Structure

```text
CultureFurniture/
├── public/                 # Store screenshots & furniture product assets
├── shared/
│   └── schemas.ts          # Shared Zod validation schemas, types & PKR helpers
├── server/
│   ├── db/
│   │   ├── schema.ts       # Drizzle PostgreSQL tables (catalog, orders, auth)
│   │   ├── client.ts       # Database adapter seam (pg Pool / PGlite)
│   │   └── seed.ts         # Idempotent seed data & demo users
│   ├── modules/
│   │   ├── catalog.ts      # Categories, products & dashboard stats
│   │   ├── orders.ts       # Transactional checkout & order status workflow
│   │   ├── engagement.ts   # Contact inquiries & newsletter subscribers
│   │   └── media.ts        # Multer image uploads & asset listing
│   ├── auth.ts             # Better Auth config & role middleware
│   ├── app.ts              # Express app factory & API routes
│   └── index.ts            # Server entrypoint
├── src/
│   ├── components/         # Navbar, CartDrawer, ProductCard, Footer, etc.
│   ├── context/            # StoreContext (persisted Cart & Toast state)
│   ├── lib/                # Better Auth client & typed API wrapper
│   └── pages/              # Storefront pages & Admin Dashboard (/admin)
├── tests/
│   └── api.test.ts         # Vitest + Supertest integration suite
├── drizzle.config.ts
├── tailwind.config.ts
└── vite.config.ts
```
