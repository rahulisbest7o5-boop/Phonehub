import Link from "next/link";
import { createAdminClient } from "@/utils/server";
import OrderTable, { type OrderRecord } from "@/components/OrderTable";

export default async function AdminDashboard() {
  const supabase = await createAdminClient();

  const [
    { count: phoneCount, error: phoneError },
    { data: orders, count: orderCount, error: orderError },
  ] = await Promise.all([
    supabase.from("phones").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("id, status, created_at, items", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(8),
  ]);
  const hasDatabaseError = Boolean(phoneError || orderError);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>

      <p className="mt-2 text-slate-600">
        Welcome to the PhoneHub administration panel.
      </p>

      {/* Dashboard Statistics */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Smartphones</p>

          <h2 className="mt-3 text-4xl font-bold text-blue-600">
            {phoneError ? "Unavailable" : (phoneCount ?? 0)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Orders</p>

          <h2 className="mt-3 text-4xl font-bold text-blue-600">
            {orderError ? "Unavailable" : (orderCount ?? 0)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Access Level</p>

          <h2 className="mt-3 text-2xl font-bold text-green-600">
            Administrator
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Database Status</p>

          <h2
            className={`mt-3 text-2xl font-bold ${
              hasDatabaseError ? "text-red-600" : "text-green-600"
            }`}
          >
            {hasDatabaseError ? "Connection Error" : "Connected"}
          </h2>
        </div>
      </div>

      <section
        id="orders"
        className="mt-10 overflow-hidden rounded-xl border bg-white shadow-sm"
        aria-labelledby="orders-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-6">
          <div>
            <h2
              id="orders-heading"
              className="text-xl font-bold text-slate-900"
            >
              Order Tracker
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Most recent customer orders and their current status.
            </p>
          </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500">
                Showing {orders?.length ?? 0} of {orderCount ?? 0}
              </span>
              <Link
                href="/admin/orders"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                View all
              </Link>
            </div>
        </div>

        {orderError ? (
          <p role="alert" className="p-6 text-red-600">
            Could not load orders. Check the orders table access policies.
          </p>
        ) : orders && orders.length > 0 ? (
            <OrderTable orders={orders as OrderRecord[]} />
        ) : (
          <p className="p-8 text-center text-slate-500">
            No orders yet. Orders will appear here after customers check out.
          </p>
        )}
      </section>

      {/* Quick Actions */}
      <div className="mt-10 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>

        <p className="mt-2 text-slate-600">
          Manage your smartphone catalogue and inventory.
        </p>

        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            href="/admin/phones/add"
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            + Add Phone
          </Link>

          <Link
            href="/admin/phones"
            className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700"
          >
            Manage Phones
          </Link>

          <Link
            href="/"
            className="rounded-lg border px-5 py-3 font-medium text-slate-700 hover:bg-slate-100"
          >
            View Store
          </Link>
        </div>
      </div>
    </div>
  );
}
