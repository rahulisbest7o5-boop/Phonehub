import Link from "next/link";
import { createAdminClient } from "@/utils/server";

export default async function AdminDashboard() {
  const supabase = await createAdminClient();

  const { count, error } = await supabase
    .from("phones")
    .select("*", { count: "exact", head: true });

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>

      <p className="mt-2 text-slate-600">
        Welcome to the PhoneHub administration panel.
      </p>

      {/* Dashboard Statistics */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Smartphones</p>

          <h2 className="mt-3 text-4xl font-bold text-blue-600">
            {error ? "Unavailable" : (count ?? 0)}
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
              error ? "text-red-600" : "text-green-600"
            }`}
          >
            {error ? "Connection Error" : "Connected"}
          </h2>
        </div>
      </div>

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
