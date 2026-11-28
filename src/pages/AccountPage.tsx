import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ShoppingBag } from "lucide-react";
import { formatPKR } from "@shared/schemas";
import { authClient } from "../lib/auth-client";
import { storeApi, type OrderDTO } from "../lib/api";

const STATUS_BADGES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AccountPage() {
  const { data: session } = authClient.useSession();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storeApi
      .getMyOrders()
      .then((res) => setOrders(res.orders))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-emerald-deep px-8 py-8 text-ivory">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">
            Customer Profile
          </span>
          <h1 className="mt-1 font-serif text-4xl font-semibold">
            {session?.user?.name}
          </h1>
          <p className="text-sm text-ivory/75">{session?.user?.email}</p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-full bg-brass px-5 py-2.5 text-xs font-semibold text-obsidian hover:bg-sand"
        >
          <ShoppingBag className="h-4 w-4" />
          Shop Catalog
        </Link>
      </div>

      <h2 className="mt-10 font-serif text-3xl font-semibold text-obsidian">
        Order History
      </h2>

      {loading ? (
        <div className="mt-4 space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-stone-200 bg-white p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-stone-400" />
          <p className="mt-3 font-serif text-2xl font-semibold text-obsidian">
            No orders placed yet
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Your future ETHNO Woodwares furniture commissions will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <span className="text-sm font-bold text-obsidian">
                    {order.orderNumber}
                  </span>
                  <span className="ml-3 text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString("en-PK", {
                      dateStyle: "medium",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      STATUS_BADGES[order.status] || "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-base font-bold text-emerald-deep">
                    {formatPKR(order.total)}
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-11 w-11 rounded-lg bg-ivory-warm object-cover"
                      />
                      <div>
                        <p className="font-medium text-obsidian">{item.productName}</p>
                        <p className="text-xs text-stone-500">
                          {item.finishName} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium text-stone-700">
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
