import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { createAdminClient } from "@/utils/server";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100">
          <p className="animate-pulse text-lg font-medium text-slate-600">
            Loading admin dashboard...
          </p>
        </div>
      }
    >
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  // Prevent static prerendering of authentication.
  await connection();

  // Create the Supabase server client.
  const supabase = await createAdminClient();

  // Retrieve the authenticated user.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Redirect unauthenticated users.
  if (error || !user) {
    redirect("/login");
  }

  // Prevent regular customers from accessing admin pages.
  if (user.app_metadata?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex flex-col md:flex-row">
        {/* Admin Sidebar */}
        <aside className="w-full shrink-0 bg-slate-900 p-6 text-white md:min-h-screen md:w-64">
          {/* Admin Logo */}
          <h2 className="text-2xl font-bold">
            Phone<span className="text-blue-400">Hub</span>
          </h2>

          <p className="mt-1 text-sm text-slate-400">Administration Panel</p>

          {/* Administrator Profile */}
          <div className="my-6 rounded-xl bg-slate-800 p-4">
            <p className="text-sm font-semibold text-blue-400">Administrator</p>

            <p className="mt-1 truncate text-xs text-slate-300">{user.email}</p>
          </div>

          {/* Admin Navigation */}
          <nav className="flex flex-col gap-3">
            <Link
              href="/admin"
              className="rounded-lg px-4 py-3 font-medium transition hover:bg-slate-800"
            >
              Dashboard
            </Link>

            <Link
              href="/admin#orders"
              className="rounded-lg px-4 py-3 font-medium transition hover:bg-slate-800"
            >
              Order Tracker
            </Link>

            <Link
              href="/admin/phones"
              className="rounded-lg px-4 py-3 font-medium transition hover:bg-slate-800"
            >
              Manage Phones
            </Link>

            <Link
              href="/admin/phones/add"
              className="rounded-lg px-4 py-3 font-medium transition hover:bg-slate-800"
            >
              + Add Phone
            </Link>

            <div className="my-3 border-t border-slate-700" />

            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-4 py-3 text-center font-medium transition hover:bg-blue-700"
            >
              Back to Store
            </Link>
          </nav>
        </aside>

        {/* Admin Page Content */}
        <main className="min-w-0 flex-1 p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
