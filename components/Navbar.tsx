"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Smartphone, Search, ShoppingCart, Menu, X } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { name: "Home", href: "/" },
    { name: "All Phones", href: "/phones" },
    { name: "Apple", href: "/phones?brand=Apple" },
    { name: "Samsung", href: "/phones?brand=Samsung" },
    { name: "Google", href: "/phones?brand=Google" },
    { name: "About", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      {/* Announcement Bar */}
      <div className="bg-slate-900 px-4 py-2 text-center text-xs text-white">
        Discover the latest smartphones at PhoneHub
      </div>

      {/* Main Navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Smartphone className="h-8 w-8 text-blue-600" />

          <span className="text-2xl font-bold tracking-tight text-slate-900">
            Phone<span className="text-blue-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/phones?search=${encodeURIComponent(search)}`);
          }}
          className="hidden max-w-lg flex-1 items-center gap-3 rounded-xl bg-slate-100 px-4 py-3 lg:flex"
        >
          <Search className="h-5 w-5 text-slate-500" />

          <input
            type="search"
            aria-label="Search smartphones"
            placeholder="Search smartphones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 outline-none"
          />
        </form>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <ShoppingCart className="h-6 w-6" />
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Login
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
          className="text-slate-900 md:hidden"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden border-t border-slate-100 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`border-b-2 py-4 text-sm font-semibold transition ${
                pathname === link.href
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-600 hover:border-blue-600 hover:text-blue-600"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <nav className="space-y-4 border-t px-6 py-5 md:hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/phones?search=${encodeURIComponent(search)}`);
              setIsOpen(false);
            }}
            className="flex items-center gap-3 rounded-lg bg-slate-100 p-3"
          >
            <Search size={20} className="text-slate-500" />

            <input
              type="search"
              aria-label="Search smartphones"
              placeholder="Search smartphones..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-slate-900 outline-none"
            />
          </form>

          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block font-medium text-slate-700 hover:text-blue-600"
            >
              {link.name}
            </Link>
          ))}

          <Link
            href="/cart"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 text-slate-700"
          >
            <ShoppingCart size={20} />
            Shopping Cart
          </Link>

          <div className="flex gap-3 border-t pt-4">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="flex-1 rounded-lg border py-3 text-center font-semibold text-slate-700"
            >
              Login
            </Link>

            <Link
              href="/signup"
              onClick={() => setIsOpen(false)}
              className="flex-1 rounded-lg bg-blue-600 py-3 text-center font-semibold text-white"
            >
              Sign Up
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
