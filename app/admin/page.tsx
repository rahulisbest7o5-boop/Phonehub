import Link from "next/link";
import { createAdminClient } from "@/utils/server";

interface OrderItemSummary {
  id: string | number;
  status: string;
  created_at: string;
  items: unknown;
}

function getOrderItemSummary(items: unknown) {
  if (!Array.isArray(items)) {
    return "Order items";
  }

  const names = items
    .map((item: unknown) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return null;

      const record = item as Record<string, unknown>;
      const phone =
        record.phone && typeof record.phone === "object"
          ? (record.phone as Record<string, unknown>)
          : null;
      const name =
        record.name ??
        record.phone_name ??
        record.product_name ??
        phone?.name;
      const quantity = record.quantity;

      if (typeof name !== "string") return null;
      return typeof quantity === "number" && quantity > 1
        ? `${name} × ${quantity}`
        : name;
    })
    .filter((name): name is string => name !== null);

  if (names.length === 0) {
    return `${items.length} ${items.length === 1 ? "item" : "items"}`;
  }

  const visibleNames = names.slice(0, 2).join(", ");
  return names.length > 2
    ? `${visibleNames} + ${names.length - 2} more`
    : visibleNames;
}

function getStatusClasses(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "processing":
      return "bg-blue-100 text-blue-800";
    case "shipped":
      return "bg-violet-100 text-violet-800";
    case "delivered":
      return "bg-green-100 text-green-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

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
          <span className="text-sm text-slate-500">
            Showing {orders?.length ?? 0} of {orderCount ?? 0}
          </span>
        </div>

        {orderError ? (
          <p role="alert" className="p-6 text-red-600">
            Could not load orders. Check the orders table access policies.
          </p>
        ) : orders && orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th scope="col" className="px-6 py-3 font-semibold">
                    Order
                  </th>
                  <th scope="col" className="px-6 py-3 font-semibold">
                    Placed
                  </th>
                  <th scope="col" className="px-6 py-3 font-semibold">
                    Items
                  </th>
                  <th scope="col" className="px-6 py-3 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(orders as OrderItemSummary[]).map((order) => {
                  const status = order.status || "Unknown";
                  return (
                    <tr key={order.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        #{String(order.id).slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                      <td className="max-w-sm px-6 py-4 text-slate-600">
                        {getOrderItemSummary(order.items)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(status)}`}
                        >
                          {status.replace(/[_-]/g, " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
