import { desc, eq, inArray, sql } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { orderItems, orders, products } from "../db/schema";
import {
  getEffectivePrice,
  type CheckoutInput,
  type OrderStatus,
} from "../../shared/schemas";
import { DomainError } from "./catalog";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ETH-${datePart}-${randPart}`;
}

export function createOrderModule(db: AppDatabase) {
  async function attachOrderItems<T extends { id: number }>(orderList: T[]) {
    if (orderList.length === 0) return [];
    const orderIds = orderList.map((o) => o.id);
    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<number, typeof items>();
    for (const item of items) {
      const group = itemsByOrder.get(item.orderId) ?? [];
      group.push(item);
      itemsByOrder.set(item.orderId, group);
    }

    return orderList.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) ?? [],
    }));
  }

  async function placeOrder(input: CheckoutInput, userId: string | null) {
    return db.transaction(async (tx) => {
      const requestedIds = [...new Set(input.items.map((item) => item.productId))];
      const dbProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, requestedIds));

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      // Aggregate requested quantity per product across finishes to enforce stock
      const qtyByProduct = new Map<number, number>();
      for (const line of input.items) {
        qtyByProduct.set(
          line.productId,
          (qtyByProduct.get(line.productId) ?? 0) + line.quantity
        );
      }

      for (const [productId, totalQty] of qtyByProduct.entries()) {
        const product = productMap.get(productId);
        if (!product || !product.isActive) {
          throw new DomainError(
            `Product #${productId} is no longer available`,
            400
          );
        }
        if (product.stock < totalQty) {
          throw new DomainError(
            `Only ${product.stock} unit(s) left in stock for "${product.name}"`,
            409
          );
        }
      }

      let subtotal = 0;
      const lineSnapshots = input.items.map((line) => {
        const product = productMap.get(line.productId)!;
        const unitPrice = getEffectivePrice(product);
        const lineTotal = unitPrice * line.quantity;
        subtotal += lineTotal;
        return {
          productId: product.id,
          productName: product.name,
          productImage: product.imageUrl,
          finishName: line.finishName,
          unitPrice,
          quantity: line.quantity,
          lineTotal,
        };
      });

      // Free nationwide shipping over Rs 25,000, flat Rs 1,500 otherwise
      const shippingFee = subtotal >= 25000 ? 0 : 1500;
      const total = subtotal + shippingFee;

      for (const [productId, totalQty] of qtyByProduct.entries()) {
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} - ${totalQty}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, productId));
      }

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber: generateOrderNumber(),
          userId,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          city: input.city,
          paymentMethod: input.paymentMethod,
          notes: input.notes ?? "",
          subtotal,
          shippingFee,
          total,
          status: "pending",
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          lineSnapshots.map((item) => ({
            ...item,
            orderId: createdOrder.id,
          }))
        )
        .returning();

      return {
        ...createdOrder,
        items: insertedItems,
      };
    });
  }

  async function listUserOrders(userId: string) {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    return attachOrderItems(userOrders);
  }

  async function listAllOrders() {
    const allOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));

    return attachOrderItems(allOrders);
  }

  async function updateOrderStatus(orderId: number, status: OrderStatus) {
    return db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!existing) {
        throw new DomainError("Order not found", 404);
      }

      // Restore stock once when transitioning into cancelled
      if (existing.status !== "cancelled" && status === "cancelled") {
        const items = await tx
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, orderId));

        for (const item of items) {
          if (item.productId !== null) {
            await tx
              .update(products)
              .set({
                stock: sql`${products.stock} + ${item.quantity}`,
                updatedAt: new Date(),
              })
              .where(eq(products.id, item.productId));
          }
        }
      }

      const [updated] = await tx
        .update(orders)
        .set({ status, updatedAt: new Date() })
        .where(eq(orders.id, orderId))
        .returning();

      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      return { ...updated, items };
    });
  }

  return {
    placeOrder,
    listUserOrders,
    listAllOrders,
    updateOrderStatus,
  };
}

export type OrderModule = ReturnType<typeof createOrderModule>;
