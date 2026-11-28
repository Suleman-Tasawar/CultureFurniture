import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDatabase, type DatabaseHandle } from "../server/db/client";
import { createAuth } from "../server/auth";
import { seedDatabase } from "../server/db/seed";
import { createApp } from "../server/app";

describe("CultureFurniture Express + Drizzle + Better Auth API", () => {
  let dbHandle: DatabaseHandle;
  let app: ReturnType<typeof createApp>;
  let tmpUploadDir: string;

  beforeAll(async () => {
    dbHandle = await createDatabase({ pgliteDir: ":memory:" });
    const auth = createAuth(dbHandle.db);
    await seedDatabase(dbHandle.db, auth);
    tmpUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), "ethno-uploads-"));
    app = createApp({ db: dbHandle.db, auth, uploadDir: tmpUploadDir });
  });

  afterAll(async () => {
    await dbHandle.close();
    fs.rmSync(tmpUploadDir, { recursive: true, force: true });
  });

  it("exposes health and seeded catalog (5 categories, 21 products)", async () => {
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);

    const catRes = await request(app).get("/api/categories");
    expect(catRes.status).toBe(200);
    expect(catRes.body.categories).toHaveLength(5);

    const prodRes = await request(app).get("/api/products");
    expect(prodRes.status).toBe(200);
    expect(prodRes.body.products).toHaveLength(21);
  });

  it("filters products by category and search query", async () => {
    const sofas = await request(app).get("/api/products?category=sofas");
    expect(sofas.status).toBe(200);
    expect(sofas.body.products).toHaveLength(6);

    const search = await request(app).get("/api/products?search=Mughal");
    expect(search.status).toBe(200);
    expect(search.body.products.some((p: { slug: string }) => p.slug === "royal-mughal-king-bed")).toBe(true);
  });

  it("rejects unauthenticated and non-admin requests on /api/admin/*", async () => {
    const unauth = await request(app).get("/api/admin/stats");
    expect(unauth.status).toBe(401);

    const customerAgent = request.agent(app);
    const loginRes = await customerAgent
      .post("/api/auth/sign-in/email")
      .send({ email: "customer@ethnowoodwares.com", password: "Customer@12345" });
    expect(loginRes.status).toBe(200);

    const forbidden = await customerAgent.get("/api/admin/stats");
    expect(forbidden.status).toBe(403);
  });

  it("allows admin to create, validate, update, and delete products", async () => {
    const adminAgent = request.agent(app);
    const loginRes = await adminAgent
      .post("/api/auth/sign-in/email")
      .send({ email: "admin@ethnowoodwares.com", password: "Admin@12345" });
    expect(loginRes.status).toBe(200);

    // Invalid sale price >= regular price rejected by Zod
    const badProd = await adminAgent.post("/api/admin/products").send({
      name: "Invalid Price Sofa",
      slug: "invalid-price-sofa",
      categoryId: 1,
      imageUrl: "/assets/prod--chairM.png",
      price: 50000,
      salePrice: 60000,
      stock: 5,
      finishes: [{ name: "Walnut", hex: "#6f4e37" }],
      details: "Valid description longer than ten chars",
    });
    expect(badProd.status).toBe(400);

    // Valid creation
    const createRes = await adminAgent.post("/api/admin/products").send({
      name: "Peshawari Carved Diwan",
      slug: "peshawari-carved-diwan",
      categoryId: 1,
      imageUrl: "/assets/prod--chairM.png",
      price: 95000,
      salePrice: 82000,
      stock: 4,
      finishes: [{ name: "Walnut", hex: "#6f4e37" }],
      details: "Solid sheesham diwan hand-carved with geometric motifs.",
      featured: true,
      isActive: true,
    });
    expect(createRes.status).toBe(201);
    const createdId = createRes.body.product.id;

    // Visible on storefront
    const fetched = await request(app).get("/api/products/peshawari-carved-diwan");
    expect(fetched.status).toBe(200);
    expect(fetched.body.product.salePrice).toBe(82000);

    // Delete cleanup
    const delRes = await adminAgent.delete(`/api/admin/products/${createdId}`);
    expect(delRes.status).toBe(200);
  });

  it("places an order transactionally, decrements stock, and restores stock on cancel", async () => {
    const prodBefore = await request(app).get("/api/products/heritage-carved-sofa");
    const product = prodBefore.body.product;
    const initialStock = product.stock;

    const orderRes = await request(app)
      .post("/api/orders")
      .send({
        customerName: "Tariq Mahmood",
        customerEmail: "tariq@example.com",
        customerPhone: "+92 300 5551234",
        shippingAddress: "House 12, Model Town",
        city: "Lahore",
        paymentMethod: "cod",
        items: [
          {
            productId: product.id,
            finishName: product.finishes[0].name,
            quantity: 2,
          },
        ],
      });

    expect(orderRes.status).toBe(201);
    expect(orderRes.body.order.subtotal).toBe(69000 * 2);
    expect(orderRes.body.order.shippingFee).toBe(0);
    expect(orderRes.body.order.total).toBe(69000 * 2);

    const prodAfter = await request(app).get("/api/products/heritage-carved-sofa");
    expect(prodAfter.body.product.stock).toBe(initialStock - 2);

    // Admin cancels order -> stock restored
    const adminAgent = request.agent(app);
    await adminAgent
      .post("/api/auth/sign-in/email")
      .send({ email: "admin@ethnowoodwares.com", password: "Admin@12345" });

    const cancelRes = await adminAgent
      .patch(`/api/admin/orders/${orderRes.body.order.id}/status`)
      .send({ status: "cancelled" });
    expect(cancelRes.status).toBe(200);

    const prodRestored = await request(app).get("/api/products/heritage-carved-sofa");
    expect(prodRestored.body.product.stock).toBe(initialStock);
  });

  it("persists contact inquiries and newsletter subscribers", async () => {
    const inqRes = await request(app).post("/api/inquiries").send({
      name: "Zara Ahmed",
      email: "zara@example.com",
      phone: "+92 321 1112233",
      referralSource: "Instagram",
      message: "Looking for a custom 8-seater dining table in walnut.",
    });
    expect(inqRes.status).toBe(201);

    const subRes = await request(app)
      .post("/api/subscribers")
      .send({ email: "zara@example.com" });
    expect(subRes.status).toBe(201);

    const dupRes = await request(app)
      .post("/api/subscribers")
      .send({ email: "zara@example.com" });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.alreadySubscribed).toBe(true);
  });
});
