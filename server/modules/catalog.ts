import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { categories, inquiries, orders, products, subscribers } from "../db/schema";
import type { CategoryInput, ProductInput } from "../../shared/schemas";

export class DomainError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export interface ProductFilter {
  categorySlug?: string;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "popular" | "newest";
  inStockOnly?: boolean;
  includeInactive?: boolean;
}

export function createCatalogModule(db: AppDatabase) {
  async function listCategories() {
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        imageUrl: categories.imageUrl,
        displayOrder: categories.displayOrder,
        createdAt: categories.createdAt,
        productCount: sql<number>`cast(count(${products.id}) as int)`,
      })
      .from(categories)
      .leftJoin(
        products,
        and(eq(products.categoryId, categories.id), eq(products.isActive, true))
      )
      .groupBy(categories.id)
      .orderBy(asc(categories.displayOrder), asc(categories.name));

    return rows;
  }

  async function createCategory(input: CategoryInput) {
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, input.slug))
      .limit(1);

    if (existing.length > 0) {
      throw new DomainError(`Category slug "${input.slug}" already exists`, 409);
    }

    const [created] = await db
      .insert(categories)
      .values({
        ...input,
        description: input.description ?? "",
      })
      .returning();
    return created;
  }

  async function updateCategory(id: number, input: CategoryInput) {
    const conflict = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, input.slug), sql`${categories.id} != ${id}`))
      .limit(1);

    if (conflict.length > 0) {
      throw new DomainError(`Category slug "${input.slug}" is already used`, 409);
    }

    const [updated] = await db
      .update(categories)
      .set({
        ...input,
        description: input.description ?? "",
      })
      .where(eq(categories.id, id))
      .returning();

    if (!updated) {
      throw new DomainError("Category not found", 404);
    }
    return updated;
  }

  async function deleteCategory(id: number) {
    const linked = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.categoryId, id))
      .limit(1);

    if (linked.length > 0) {
      throw new DomainError(
        "Cannot delete a category that still has products assigned to it",
        409
      );
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning();

    if (!deleted) {
      throw new DomainError("Category not found", 404);
    }
    return deleted;
  }

  async function listProducts(filter: ProductFilter = {}) {
    const conditions = [];

    if (!filter.includeInactive) {
      conditions.push(eq(products.isActive, true));
    }

    if (filter.inStockOnly) {
      conditions.push(sql`${products.stock} > 0`);
    }

    if (filter.categorySlug && filter.categorySlug !== "all") {
      conditions.push(eq(categories.slug, filter.categorySlug));
    }

    if (filter.search?.trim()) {
      const term = `%${filter.search.trim()}%`;
      conditions.push(or(ilike(products.name, term), ilike(products.details, term)));
    }

    const effectivePriceExpr = sql`coalesce(${products.salePrice}, ${products.price})`;
    const orderClause = (() => {
      switch (filter.sort) {
        case "price-asc":
          return [asc(effectivePriceExpr), desc(products.id)];
        case "price-desc":
          return [desc(effectivePriceExpr), desc(products.id)];
        case "popular":
          return [desc(products.likes), desc(products.id)];
        case "newest":
          return [desc(products.createdAt), desc(products.id)];
        case "featured":
        default:
          return [desc(products.featured), desc(products.likes), desc(products.id)];
      }
    })();

    const rows = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: products.name,
        slug: products.slug,
        imageUrl: products.imageUrl,
        price: products.price,
        salePrice: products.salePrice,
        stock: products.stock,
        likes: products.likes,
        finishes: products.finishes,
        details: products.details,
        featured: products.featured,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(...orderClause);

    return rows;
  }

  async function getProduct(idOrSlug: string) {
    const isNumeric = /^\d+$/.test(idOrSlug);
    const [row] = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: products.name,
        slug: products.slug,
        imageUrl: products.imageUrl,
        price: products.price,
        salePrice: products.salePrice,
        stock: products.stock,
        likes: products.likes,
        finishes: products.finishes,
        details: products.details,
        featured: products.featured,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(isNumeric ? eq(products.id, Number(idOrSlug)) : eq(products.slug, idOrSlug))
      .limit(1);

    if (!row) {
      throw new DomainError("Product not found", 404);
    }
    return row;
  }

  async function createProduct(input: ProductInput) {
    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);

    if (!cat) {
      throw new DomainError("Selected category does not exist", 400);
    }

    const existingSlug = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, input.slug))
      .limit(1);

    if (existingSlug.length > 0) {
      throw new DomainError(`Product slug "${input.slug}" already exists`, 409);
    }

    const [created] = await db
      .insert(products)
      .values({
        ...input,
        updatedAt: new Date(),
      })
      .returning();

    return getProduct(String(created.id));
  }

  async function updateProduct(id: number, input: ProductInput) {
    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);

    if (!cat) {
      throw new DomainError("Selected category does not exist", 400);
    }

    const conflict = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, input.slug), sql`${products.id} != ${id}`))
      .limit(1);

    if (conflict.length > 0) {
      throw new DomainError(`Product slug "${input.slug}" is already in use`, 409);
    }

    const [updated] = await db
      .update(products)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      throw new DomainError("Product not found", 404);
    }

    return getProduct(String(updated.id));
  }

  async function deleteProduct(id: number) {
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deleted) {
      throw new DomainError("Product not found", 404);
    }
    return deleted;
  }

  async function likeProduct(id: number) {
    const [updated] = await db
      .update(products)
      .set({ likes: sql`${products.likes} + 1` })
      .where(eq(products.id, id))
      .returning({ id: products.id, likes: products.likes });

    if (!updated) {
      throw new DomainError("Product not found", 404);
    }
    return updated;
  }

  async function getDashboardStats() {
    const [productStats] = await db
      .select({
        totalProducts: sql<number>`cast(count(*) as int)`,
        activeProducts: sql<number>`cast(count(*) filter (where ${products.isActive} = true) as int)`,
        lowStockCount: sql<number>`cast(count(*) filter (where ${products.stock} <= 3) as int)`,
      })
      .from(products);

    const [categoryStats] = await db
      .select({
        totalCategories: sql<number>`cast(count(*) as int)`,
      })
      .from(categories);

    const [orderStats] = await db
      .select({
        totalOrders: sql<number>`cast(count(*) as int)`,
        pendingOrders: sql<number>`cast(count(*) filter (where ${orders.status} = 'pending') as int)`,
        totalRevenue: sql<number>`cast(coalesce(sum(${orders.total}) filter (where ${orders.status} != 'cancelled'), 0) as int)`,
      })
      .from(orders);

    const [inquiryStats] = await db
      .select({
        newInquiries: sql<number>`cast(count(*) filter (where ${inquiries.status} = 'new') as int)`,
      })
      .from(inquiries);

    const [subscriberStats] = await db
      .select({
        totalSubscribers: sql<number>`cast(count(*) as int)`,
      })
      .from(subscribers);

    return {
      ...productStats,
      ...categoryStats,
      ...orderStats,
      ...inquiryStats,
      ...subscriberStats,
    };
  }

  return {
    listCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    likeProduct,
    getDashboardStats,
  };
}

export type CatalogModule = ReturnType<typeof createCatalogModule>;
