import { useEffect, useState } from "react";
import { ORDER_STATUSES, formatPKR, type OrderStatus } from "@shared/schemas";
import { adminApi, type OrderDTO } from "../../lib/api";
import { useStore } from "../../context/StoreContext";

export default function AdminOrders() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getOrders();
      setOrders(res.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const res = await adminApi.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      notify(`Order ${res.order.orderNumber} marked as ${status}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-obsidian">Orders</h1>
        <p className="mt-1 text-sm text-stone-600">
          Review customer shipping details and update fulfillment progress.
        </p>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-500">
          No customer orders have been placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <h2 className="text-base font-bold text-obsidian">
                    {order.orderNumber} · {order.customerName}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {order.customerEmail} · {order.customerPhone} ·{" "}
                    {order.shippingAddress}, {order.city}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-emerald-deep">
                    {formatPKR(order.total)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className="rounded-full border border-stone-300 bg-ivory-warm px-3.5 py-1.5 text-xs font-semibold capitalize text-obsidian focus:border-emerald-deep focus:outline-none"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-ivory-warm/60 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-9 w-9 rounded object-cover"
                      />
                      <div>
                        <p className="font-semibold text-obsidian">
                          {item.productName}
                        </p>
                        <p className="text-stone-500">
                          {item.finishName} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-emerald-deep">
                      {formatPKR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
