"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart, type CheckoutReceipt } from "../../components/CartProvider";

function formatCurrency(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function CartPage() {
  const {
    items,
    loading,
    error,
    isAuthenticated,
    updateQuantity,
    removeItem,
    checkout,
  } = useCart();
  const [actionError, setActionError] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);

  const subtotalCents = items.reduce(
    (total, item) =>
      total + Math.round(Number(item.phone.price) * 100) * item.quantity,
    0,
  );
  const taxCents = Math.round(subtotalCents * 0.05);
  const totalCents = subtotalCents + taxCents;

  async function changeQuantity(phoneId: number, quantity: number) {
    setActionPending(true);
    setActionError("");

    try {
      await updateQuantity(phoneId, quantity);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to update cart.");
    } finally {
      setActionPending(false);
    }
  }

  async function deleteItem(phoneId: number) {
    setActionPending(true);
    setActionError("");

    try {
      await removeItem(phoneId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to remove item.");
    } finally {
      setActionPending(false);
    }
  }

  async function completeDemoCheckout() {
    setActionPending(true);
    setActionError("");

    try {
      setReceipt(await checkout());
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setActionPending(false);
    }
  }

  if (loading && isAuthenticated === null) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-500">
        Loading your cart...
      </main>
    );
  }

  if (isAuthenticated === false) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-lg rounded-2xl border bg-white p-10 text-center shadow-sm">
          <ShoppingCart className="mx-auto h-12 w-12 text-slate-400" />
          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Sign in to view your cart
          </h1>
          <p className="mt-3 text-slate-600">
            Your cart is saved to your PhoneHub account.
          </p>
          <Link
            href="/login"
            className="mt-7 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold text-slate-900">Your Cart</h1>
        <p className="mt-3 text-slate-600">
          Review your items before completing the demo checkout.
        </p>

        {(error || actionError) && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 p-5 text-red-600">
            {actionError || error}
          </p>
        )}

        {receipt && (
          <div
            role="status"
            className="mt-8 rounded-xl border border-green-200 bg-green-50 p-6 text-green-900"
          >
            <h2 className="text-xl font-bold">Demo checkout completed</h2>
            <p className="mt-2">
              No payment was taken. Reference: {receipt.reference}
            </p>
            <p className="mt-1">
              Subtotal {formatCurrency(Math.round(receipt.subtotal * 100))} +
              {" "}5% tax {formatCurrency(Math.round(receipt.tax * 100))} ={" "}
              <strong>{formatCurrency(Math.round(receipt.total * 100))}</strong>
            </p>
          </div>
        )}

        {loading && (
          <p className="py-16 text-center text-slate-500">
            Updating your cart...
          </p>
        )}

        {!loading && !error && items.length === 0 && !receipt && (
          <div className="mt-10 rounded-2xl border bg-white p-12 text-center">
            <ShoppingCart className="mx-auto h-12 w-12 text-slate-400" />
            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              Your cart is empty
            </h2>
            <Link
              href="/phones"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Browse phones
            </Link>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {items.map((item) => {
                const maxQuantity = Math.min(99, item.phone.stock ?? 99);

                return (
                  <article
                    key={item.phoneId}
                    className="flex flex-col gap-5 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/phones?phone=${item.phoneId}`}
                      className="flex h-32 w-full shrink-0 items-center justify-center rounded-xl bg-slate-100 p-4 sm:w-36"
                      aria-label={`View details for ${item.phone.name}`}
                    >
                      {item.phone.image_url ? (
                        <img
                          src={item.phone.image_url}
                          alt={item.phone.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <ShoppingCart className="h-10 w-10 text-slate-300" />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-blue-600">
                        {item.phone.brand}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">
                        {item.phone.name}
                      </h2>
                      <p className="mt-2 text-slate-600">
                        {formatCurrency(Math.round(Number(item.phone.price) * 100))} each
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.phone.name} quantity`}
                        disabled={actionPending || item.quantity <= 1}
                        onClick={() =>
                          changeQuantity(item.phoneId, item.quantity - 1)
                        }
                        className="rounded-lg border p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="min-w-6 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.phone.name} quantity`}
                        disabled={actionPending || item.quantity >= maxQuantity}
                        onClick={() =>
                          changeQuantity(item.phoneId, item.quantity + 1)
                        }
                        className="rounded-lg border p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <p className="min-w-24 text-right text-lg font-bold text-slate-900">
                      {formatCurrency(
                        Math.round(Number(item.phone.price) * 100) *
                          item.quantity,
                      )}
                    </p>

                    <button
                      type="button"
                      aria-label={`Remove ${item.phone.name} from cart`}
                      disabled={actionPending}
                      onClick={() => deleteItem(item.phoneId)}
                      className="self-end rounded-lg p-2 text-red-600 hover:bg-red-50 sm:self-auto"
                    >
                      <Trash2 size={20} />
                    </button>
                  </article>
                );
              })}
            </div>

            <aside className="h-fit rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Order summary</h2>
              <dl className="mt-5 space-y-3 text-slate-600">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(subtotalCents)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Tax (5%)</dt>
                  <dd>{formatCurrency(taxCents)}</dd>
                </div>
                <div className="flex justify-between border-t pt-3 text-lg font-bold text-slate-900">
                  <dt>Total</dt>
                  <dd>{formatCurrency(totalCents)}</dd>
                </div>
              </dl>
              <p className="mt-4 text-sm text-slate-500">
                Demo only. No payment is processed and no shipping address is collected.
              </p>
              <button
                type="button"
                disabled={actionPending}
                onClick={completeDemoCheckout}
                className="mt-6 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionPending ? "Processing demo..." : "Complete demo checkout"}
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
