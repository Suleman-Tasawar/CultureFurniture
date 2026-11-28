import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Lock, ShoppingBag } from "lucide-react";
import { checkoutSchema, formatPKR } from "@shared/schemas";
import { storeApi, type OrderDTO } from "../lib/api";
import { useStore } from "../context/StoreContext";
import { authClient } from "../lib/auth-client";

const checkoutFormSchema = checkoutSchema.omit({ items: true });
type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export default function CheckoutPage() {
  const { cartLines, subtotal, shippingFee, total, clearCart, notify } = useStore();
  const { data: session } = authClient.useSession();
  const [placedOrder, setPlacedOrder] = useState<OrderDTO | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: session?.user?.name || "",
      customerEmail: session?.user?.email || "",
      customerPhone: "",
      shippingAddress: "",
      city: "Lahore",
      paymentMethod: "cod",
      notes: "",
    },
  });

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitError(null);
    try {
      const { order } = await storeApi.placeOrder({
        ...values,
        items: cartLines.map((line) => ({
          productId: line.productId,
          finishName: line.finishName,
          quantity: line.quantity,
        })),
      });
      clearCart();
      setPlacedOrder(order);
      notify(`Order ${order.orderNumber} confirmed!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not place order";
      setSubmitError(msg);
      notify(msg, "error");
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-editorial sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-deep/10 text-emerald-deep">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-brass-dark">
            Order Confirmed
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
            Thank you, {placedOrder.customerName}
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Your order <span className="font-semibold text-obsidian">{placedOrder.orderNumber}</span>{" "}
            has been recorded. Our workshop concierge will confirm delivery scheduling
            shortly.
          </p>

          <div className="mt-6 rounded-2xl bg-ivory-warm p-5 text-left text-sm">
            <div className="flex justify-between font-semibold">
              <span>Order Total</span>
              <span className="text-emerald-deep">{formatPKR(placedOrder.total)}</span>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Shipping to: {placedOrder.shippingAddress}, {placedOrder.city}
            </p>
            <ul className="mt-4 space-y-2 border-t border-stone-200 pt-3">
              {placedOrder.items.map((item) => (
                <li key={item.id} className="flex justify-between text-xs">
                  <span>
                    {item.productName} ({item.finishName}) × {item.quantity}
                  </span>
                  <span className="font-medium">{formatPKR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="rounded-full bg-emerald-deep px-6 py-3 text-sm font-semibold text-ivory hover:bg-brass hover:text-obsidian"
            >
              Continue Shopping
            </Link>
            {session?.user && (
              <Link
                to="/account"
                className="rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-obsidian hover:border-emerald-deep"
              >
                View My Orders
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (cartLines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ivory-warm text-walnut">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-serif text-4xl font-semibold text-obsidian">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Add furniture pieces to your bag before checking out.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-emerald-deep px-7 py-3 text-sm font-semibold text-ivory hover:bg-brass hover:text-obsidian"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-obsidian sm:text-5xl">
        Checkout
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        Complete your shipping details to reserve your pieces.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
        >
          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Full Name
              </label>
              <input
                {...register("customerName")}
                placeholder="Suleman Tasawar"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {errors.customerName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.customerName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Email Address
              </label>
              <input
                type="email"
                {...register("customerEmail")}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {errors.customerEmail && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.customerEmail.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Phone Number
              </label>
              <input
                {...register("customerPhone")}
                placeholder="+92 300 1234567"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {errors.customerPhone && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.customerPhone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                City
              </label>
              <input
                {...register("city")}
                placeholder="Lahore"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Street Address
            </label>
            <input
              {...register("shippingAddress")}
              placeholder="House 14, Block C, Gulberg III"
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
            />
            {errors.shippingAddress && (
              <p className="mt-1 text-xs text-red-600">
                {errors.shippingAddress.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Payment Method
            </label>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-300 p-3.5 text-sm has-[:checked]:border-emerald-deep has-[:checked]:bg-emerald-deep/5">
                <input
                  type="radio"
                  value="cod"
                  {...register("paymentMethod")}
                  className="accent-emerald-deep"
                />
                <span>Cash on Delivery</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-300 p-3.5 text-sm has-[:checked]:border-emerald-deep has-[:checked]:bg-emerald-deep/5">
                <input
                  type="radio"
                  value="bank_transfer"
                  {...register("paymentMethod")}
                  className="accent-emerald-deep"
                />
                <span>Bank Transfer (IBFT)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Delivery Notes (Optional)
            </label>
            <textarea
              rows={3}
              {...register("notes")}
              placeholder="Floor access, preferred delivery window, or custom finish request..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep py-3.5 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {isSubmitting ? "Confirming Order..." : `Place Order · ${formatPKR(total)}`}
          </button>
        </form>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-obsidian">
            Order Summary
          </h2>
          <ul className="mt-5 divide-y divide-stone-200">
            {cartLines.map((line) => (
              <li
                key={`${line.productId}-${line.finishName}`}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={line.imageUrl}
                    alt={line.name}
                    className="h-14 w-14 rounded-lg bg-ivory-warm object-cover"
                  />
                  <div>
                    <p className="font-serif text-base font-semibold text-obsidian">
                      {line.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {line.finishName} × {line.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-obsidian">
                  {formatPKR(line.unitPrice * line.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Complimentary" : formatPKR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-emerald-deep">
              <span>Total</span>
              <span>{formatPKR(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
