import fs from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { ZodError } from "zod";
import type { AppDatabase } from "./db/client";
import { createAuthMiddleware, resolveSessionUser, type AppAuth } from "./auth";
import { createCatalogModule, DomainError, type ProductFilter } from "./modules/catalog";
import { createOrderModule } from "./modules/orders";
import { createEngagementModule } from "./modules/engagement";
import { createMediaModule } from "./modules/media";
import {
  categoryInputSchema,
  checkoutSchema,
  contactInquirySchema,
  newsletterSchema,
  orderStatusUpdateSchema,
  productInputSchema,
} from "../shared/schemas";

export interface AppDependencies {
  db: AppDatabase;
  auth: AppAuth;
  uploadDir?: string;
  publicAssetsDir?: string;
  distDir?: string;
}

export function createApp({
  db,
  auth,
  uploadDir = path.resolve(process.cwd(), "uploads"),
  publicAssetsDir = path.resolve(process.cwd(), "public", "assets"),
  distDir = path.resolve(process.cwd(), "dist"),
}: AppDependencies) {
  const app = express();
  const catalog = createCatalogModule(db);
  const orders = createOrderModule(db);
  const engagement = createEngagementModule(db);
  const media = createMediaModule(uploadDir, publicAssetsDir);
  const { requireAuth, requireAdmin } = createAuthMiddleware(auth);

  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  app.use(
    cors({
      origin: [clientUrl, "http://localhost:5173", "http://localhost:3001"],
      credentials: true,
    })
  );

  // Mount Better Auth before express.json() so it handles raw request streams cleanly
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json());
  app.use("/uploads", express.static(uploadDir));

  // Health
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Public Catalog Routes
  app.get("/api/categories", async (_req, res, next) => {
    try {
      const data = await catalog.listCategories();
      res.json({ categories: data });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/products", async (req, res, next) => {
    try {
      const categorySlug =
        typeof req.query.category === "string" ? req.query.category : undefined;
      const search =
        typeof req.query.search === "string" ? req.query.search : undefined;
      const sort =
        typeof req.query.sort === "string"
          ? (req.query.sort as ProductFilter["sort"])
          : "featured";
      const inStockOnly = req.query.inStock === "true";

      const data = await catalog.listProducts({
        categorySlug,
        search,
        sort,
        inStockOnly,
        includeInactive: false,
      });
      res.json({ products: data });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/products/:idOrSlug", async (req, res, next) => {
    try {
      const product = await catalog.getProduct(String(req.params.idOrSlug));
      res.json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/products/:id/like", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid product ID", 400);
      }
      const updated = await catalog.likeProduct(id);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // Checkout & Customer Orders
  app.post("/api/orders", async (req, res, next) => {
    try {
      const parsed = checkoutSchema.parse(req.body);
      const sessionUser = await resolveSessionUser(auth, req);
      const order = await orders.placeOrder(parsed, sessionUser?.id ?? null);
      res.status(201).json({ order });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/orders/mine", requireAuth, async (_req, res, next) => {
    try {
      const userId = String(res.locals.user.id);
      const data = await orders.listUserOrders(userId);
      res.json({ orders: data });
    } catch (err) {
      next(err);
    }
  });

  // Engagement (Contact Inquiries & Launch Notifications)
  app.post("/api/inquiries", async (req, res, next) => {
    try {
      const parsed = contactInquirySchema.parse(req.body);
      const inquiry = await engagement.submitInquiry(parsed);
      res.status(201).json({ inquiry });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/subscribers", async (req, res, next) => {
    try {
      const parsed = newsletterSchema.parse(req.body);
      const result = await engagement.subscribeNewsletter(parsed);
      res.status(result.alreadySubscribed ? 200 : 201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // Admin Dashboard Routes
  app.get("/api/admin/stats", requireAdmin, async (_req, res, next) => {
    try {
      const stats = await catalog.getDashboardStats();
      res.json({ stats });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/admin/assets", requireAdmin, (_req, res) => {
    res.json({ assets: media.listCatalogAssets() });
  });

  app.post(
    "/api/admin/upload",
    requireAdmin,
    media.upload.single("image"),
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ error: "Please attach an image file" });
      }
      return res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
      });
    }
  );

  app.get("/api/admin/products", requireAdmin, async (_req, res, next) => {
    try {
      const data = await catalog.listProducts({ includeInactive: true, sort: "newest" });
      res.json({ products: data });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/products", requireAdmin, async (req, res, next) => {
    try {
      const parsed = productInputSchema.parse(req.body);
      const product = await catalog.createProduct(parsed);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid product ID", 400);
      }
      const parsed = productInputSchema.parse(req.body);
      const product = await catalog.updateProduct(id, parsed);
      res.json({ product });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid product ID", 400);
      }
      await catalog.deleteProduct(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/categories", requireAdmin, async (req, res, next) => {
    try {
      const parsed = categoryInputSchema.parse(req.body);
      const category = await catalog.createCategory(parsed);
      res.status(201).json({ category });
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/categories/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid category ID", 400);
      }
      const parsed = categoryInputSchema.parse(req.body);
      const category = await catalog.updateCategory(id, parsed);
      res.json({ category });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/categories/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid category ID", 400);
      }
      await catalog.deleteCategory(id);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/admin/orders", requireAdmin, async (_req, res, next) => {
    try {
      const data = await orders.listAllOrders();
      res.json({ orders: data });
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new DomainError("Invalid order ID", 400);
      }
      const { status } = orderStatusUpdateSchema.parse(req.body);
      const order = await orders.updateOrderStatus(id, status);
      res.json({ order });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/admin/inquiries", requireAdmin, async (_req, res, next) => {
    try {
      const data = await engagement.listInquiries();
      res.json({ inquiries: data });
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/admin/inquiries/:id", requireAdmin, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const status = req.body?.status === "resolved" ? "resolved" : "new";
      const inquiry = await engagement.updateInquiryStatus(id, status);
      res.json({ inquiry });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/admin/subscribers", requireAdmin, async (_req, res, next) => {
    try {
      const data = await engagement.listSubscribers();
      res.json({ subscribers: data });
    } catch (err) {
      next(err);
    }
  });

  // Serve built frontend in production when dist exists
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method === "GET" && !req.path.startsWith("/api") && !req.path.startsWith("/uploads")) {
        return res.sendFile(path.join(distDir, "index.html"));
      }
      return next();
    });
  }

  // Unified error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        issues: err.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
    }
    if (err instanceof DomainError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    if (err instanceof Error) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: "Unexpected server error" });
  });

  return app;
}
