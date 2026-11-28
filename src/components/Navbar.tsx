import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { useStore } from "../context/StoreContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { itemCount, setIsCartOpen, notify } = useStore();
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string; role?: string } | undefined;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium tracking-wide transition-colors ${
      isActive ? "text-brass" : "text-ivory/85 hover:text-brass"
    }`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    notify("Signed out successfully", "info");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/95 text-ivory backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/assets/logo.svg"
            alt="ETHNO Woodwares"
            className="h-10 w-10 rounded-lg bg-emerald-deep/70 p-1.5"
          />
          <div>
            <span className="block font-serif text-xl font-semibold tracking-wide text-brass">
              ETHNO Woodwares
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-ivory/60">
              CultureFurniture
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Catalog
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            Craftsmanship
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          <NavLink to="/notify" className={navLinkClass}>
            Journal & Drops
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search furniture"
            className="rounded-full p-2 text-ivory/80 transition hover:bg-white/10 hover:text-brass"
          >
            <Search className="h-5 w-5" />
          </button>

          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3 py-1.5 text-xs font-semibold text-brass transition hover:bg-brass hover:text-obsidian sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-ivory/90 transition hover:border-brass hover:text-brass"
              >
                <User className="h-3.5 w-3.5" />
                {user.name?.split(" ")[0] || "Account"}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="rounded-full p-2 text-ivory/70 transition hover:bg-white/10 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-ivory transition hover:border-brass hover:text-brass sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-2 rounded-full bg-emerald-deep px-3.5 py-2 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brass px-1.5 text-[11px] font-bold text-obsidian">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-ivory/80 hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-white/10 bg-emerald-rich px-4 py-3">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <Search className="h-4 w-4 text-brass" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sheesham sofas, Mughal beds, brass tables..."
              autoFocus
              className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/50 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-brass px-4 py-1.5 text-xs font-semibold text-obsidian transition hover:bg-sand"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-obsidian px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Home
            </NavLink>
            <NavLink
              to="/products"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Catalog
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Craftsmanship
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Contact
            </NavLink>
            <NavLink
              to="/notify"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Journal & Drops
            </NavLink>
            <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brass px-3.5 py-1.5 text-xs font-semibold text-obsidian"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              )}
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-ivory"
                  >
                    <User className="h-3.5 w-3.5" />
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void handleSignOut();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 px-3.5 py-1.5 text-xs font-medium text-red-300"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-ivory"
                >
                  <User className="h-3.5 w-3.5" />
                  Sign In / Register
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
