import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPKR } from "@shared/schemas";
import { useStore } from "../context/StoreContext";

export default function CartDrawer() {
  const {
    cartLines,
    subtotal,
    shippingFee,
    total,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-obsidian/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory text-obsidian shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-emerald-deep" />
            <h2 className="font-serif text-2xl font-semibold">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-200 hover:text-obsidian"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartLines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-ivory-warm p-5">
                <ShoppingBag className="h-8 w-8 text-walnut" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-obsidian">
                Your bag is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-stone-600">
                Explore handcrafted sofas, Mughal beds, and brass-inlaid tables from our
                collection.
              </p>
              <Link
                to="/products"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 rounded-full bg-emerald-deep px-6 py-2.5 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-200">
              {cartLines.map((line) => (
                <li
                  key={`${line.productId}-${line.finishName}`}
                  className="flex gap-4 py-4"
                >
                  <img
                    src={line.imageUrl}
                    alt={line.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-ivory-warm object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${line.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-lg font-semibold leading-snug text-obsidian hover:text-emerald-deep"
                        >
                          {line.name}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-600">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-stone-300"
                            style={{ backgroundColor: line.finishHex }}
                          />
                          <span>{line.finishName}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.productId, line.finishName)}
                        aria-label={`Remove ${line.name}`}
                        className="rounded p-1 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-stone-300 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.productId,
                              line.finishName,
                              line.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 text-stone-600 hover:text-obsidian"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              line.productId,
                              line.finishName,
                              line.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="p-1.5 text-stone-600 hover:text-obsidian"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-emerald-deep">
                        {formatPKR(line.unitPrice * line.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartLines.length > 0 && (
          <div className="border-t border-stone-200 bg-white px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>White-glove Delivery</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="font-medium text-emerald-deep">Complimentary</span>
                  ) : (
                    formatPKR(shippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-obsidian">
                <span>Total</span>
                <span>{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate("/checkout");
              }}
              className="mt-4 w-full rounded-full bg-emerald-deep py-3 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
