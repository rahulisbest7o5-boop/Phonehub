import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import OrderTable, { type OrderRecord } from "@/components/OrderTable";
import { createAdminClient } from "@/utils/server";

const PAGE_SIZE = 20;

export default function AdminOrdersPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-slate-500">Loading orders...</p>
      }
    >
      <AdminOrdersContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const requestedPage = Number(pageParam);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const supabase = await createAdminClient();
  const { data: orders, count, error } = await supabase
    .from("orders")
    .select("id, status, created_at, items", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (error) {
    console.error("Error loading admin orders:", error);

    return (
      <section>
        <h1 className="text-3xl font-bold text-slate-900">Order Tracker</h1>
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-5 text-red-700">
          Could not load orders. Check the orders table access policies.
        </p>
      </section>
    );
  }

  const totalOrders = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalOrders / PAGE_SIZE));
  if (page > totalPages) {
    redirect(
      totalOrders > 0
        ? `/admin/orders?page=${totalPages}`
        : "/admin/orders",
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Order Tracker</h1>
          <p className="mt-2 text-slate-600">
            Track customer orders and their current fulfillment status.
          </p>
        </div>
        <p className="text-sm text-slate-500">
          {totalOrders} {totalOrders === 1 ? "order" : "orders"}
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-white shadow-sm">
        {orders.length > 0 ? (
          <OrderTable orders={orders as OrderRecord[]} />
        ) : (
          <p className="p-10 text-center text-slate-500">
            No orders yet. Orders will appear here after customers check out.
          </p>
        )}
      </div>

      {totalOrders > PAGE_SIZE && (
        <nav
          aria-label="Order pages"
          className="mt-6 flex items-center justify-between"
        >
          {page > 1 ? (
            <Link
              href={`/admin/orders?page=${page - 1}`}
              className="rounded-lg border bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/admin/orders?page=${page + 1}`}
              className="rounded-lg border bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </section>
  );
}
