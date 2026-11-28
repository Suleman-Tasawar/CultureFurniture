import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  ShoppingCart,
} from "lucide-react";
import { authClient } from "../../lib/auth-client";
import ToastViewport from "../../components/ToastViewport";

const NAV_ITEMS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/messages", label: "Inquiries & Drops", icon: MessageSquare },
];

export default function AdminLayout() {
  const { data: session } = authClient.useSession();
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-brass text-obsidian font-semibold"
        : "text-ivory/80 hover:bg-white/10 hover:text-ivory"
    }`;

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between bg-obsidian px-5 py-6 text-ivory lg:w-64">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <img
              src="/assets/logo.svg"
              alt="ETHNO Woodwares"
              className="h-9 w-9 rounded-lg bg-emerald-deep p-1.5"
            />
            <div>
              <p className="font-serif text-lg font-semibold text-brass">
                ETHNO Admin
              </p>
              <p className="text-[11px] text-ivory/60">
                {session?.user?.name || "Store Manager"}
              </p>
            </div>
          </div>

          <nav className="mt-6 flex flex-row flex-wrap gap-1.5 lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={linkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-ivory/80 transition hover:bg-white/10 hover:text-brass"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10">
        <Outlet />
      </main>

      <ToastViewport />
    </div>
  );
}
