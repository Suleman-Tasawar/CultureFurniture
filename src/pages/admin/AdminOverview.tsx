import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  DollarSign,
  MessageSquare,
  Package,
  ShoppingCart,
} from "lucide-react";
import { formatPKR } from "@shared/schemas";
import { adminApi, type DashboardStatsDTO, type OrderDTO } from "../../lib/api";

export default function AdminOverview() {
  const [stats, setStats] = useState<DashboardStatsDTO | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getStats(), adminApi.getOrders()])
      .then(([statRes, orderRes]) => {
        setStats(statRes.stats);
        setRecentOrders(orderRes.orders.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Revenue",
      value: formatPKR(stats?.totalRevenue ?? 0),
      sub: `${stats?.totalOrders ?? 0} total orders`,
      icon: DollarSign,
    },
    {
      label: "Catalog Pieces",
      value: String(stats?.totalProducts ?? 0),
      sub: `${stats?.activeProducts ?? 0} active · ${stats?.totalCategories ?? 0} categories`,
      icon: Package,
    },
    {
      label: "Pending Orders",
      value: String(stats?.pendingOrders ?? 0),
      sub: "Awaiting confirmation",
      icon: ShoppingCart,
    },
    {
      label: "Attention Needed",
      value: String((stats?.lowStockCount ?? 0) + (stats?.newInquiries ?? 0)),
      sub: `${stats?.lowStockCount ?? 0} low stock · ${stats?.newInquiries ?? 0} new inquiries`,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-obsidian">
            Atelier Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Real-time inventory, sales, and customer engagement metrics.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
        >
          Manage Products
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {card.label}
                </span>
                <div className="rounded-lg bg-emerald-deep/10 p-2 text-emerald-deep">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-serif text-3xl font-bold text-obsidian">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-stone-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-obsidian">
            Recent Orders
          </h2>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-emerald-deep hover:text-brass-dark"
          >
            View all orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-10 text-center text-sm text-stone-500">
            <MessageSquare className="mx-auto mb-2 h-8 w-8 text-stone-300" />
            No orders placed yet. Orders from checkout will appear here immediately.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-semibold text-obsidian">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-stone-700">{o.customerName}</td>
                    <td className="py-3 pr-4 text-stone-500">{o.city}</td>
                    <td className="py-3 pr-4 font-semibold text-emerald-deep">
                      {formatPKR(o.total)}
                    </td>
                    <td className="py-3 capitalize text-stone-700">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
