"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import {
  Smartphone,
  Search,
  ShoppingCart,
  LayoutDashboard,
} from "lucide-react";
import { useCart } from "./CartProvider";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "All Phones", href: "/phones" },
  { name: "Apple", href: "/phones?brand=Apple" },
  { name: "Samsung", href: "/phones?brand=Samsung" },
  { name: "Google", href: "/phones?brand=Google" },
  { name: "About", href: "/about" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const { itemCount } = useCart();

  const [supabase] = useState(() =>
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    ),
  );

  // Check authentication status.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Sign out the current user.
  async function handleSignOut() {
    setError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    setUser(null);
    router.replace("/login");
    router.refresh();
  }

  // Search smartphones.
  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (search.trim()) {
      router.push(`/phones?search=${encodeURIComponent(search.trim())}`);
    }
  }

  // Check administrator access.
  const isAdmin = user?.app_metadata?.role === "admin";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      {/* Main Navbar */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Smartphone className="h-9 w-9 text-blue-600" />

          <span className="text-2xl font-bold text-slate-900">
            Phone<span className="text-blue-600">Hub</span>
          </span>
        </Link>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="order-last flex w-full items-center gap-3 rounded-xl bg-slate-100 px-4 py-3 lg:order-none lg:max-w-xl lg:flex-1"
        >
          <Search className="h-5 w-5 text-slate-500" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search smartphones..."
            aria-label="Search smartphones"
            className="w-full bg-transparent text-sm text-slate-900 outline-none"
          />
        </form>

        {/* Right Section */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Dark Mode Toggle */}
          <ThemeToggle />

          {/* Shopping Cart */}
          <Link
            href="/cart"
            aria-label={`Shopping cart, ${itemCount} items`}
            className="relative text-slate-700 transition hover:text-blue-600"
          >
            <ShoppingCart className="h-7 w-7" />

            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Authentication */}
          {loading ? (
            <div className="h-11 w-32 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="flex flex-wrap items-center gap-3 border-l border-slate-200 pl-4">
              {/* Profile Avatar */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-lg font-bold text-blue-600">
                {user.email?.charAt(0).toUpperCase() || "U"}
              </div>

              {/* User Information */}
              <div className="hidden xl:block">
                <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
                  {user.email}
                </p>

                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                    isAdmin
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isAdmin ? "Admin" : "User"}
                </span>
              </div>

              {/* Admin Dashboard */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
                    pathname.startsWith("/admin")
                      ? "bg-blue-800"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  <LayoutDashboard className="h-5 w-5" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              {/* Sign Out */}
              <button
                type="button"
                onClick={handleSignOut}
                className="whitespace-nowrap rounded-xl border border-blue-600 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* Login */}
              <Link
                href="/login"
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>

              {/* Sign Up */}
              <Link
                href="/signup"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <p role="alert" className="px-6 pb-3 text-center text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Navigation Links */}
      <nav className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-start gap-8 overflow-x-auto px-6 md:justify-center">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`whitespace-nowrap border-b-2 py-4 text-sm font-medium transition ${
                pathname === link.href
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-600 hover:text-blue-600"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
