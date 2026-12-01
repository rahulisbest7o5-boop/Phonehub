"use client";

import Link from "next/link";
import {
  Smartphone,
  Search,
  ShoppingCart,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Smartphone size={30} className="text-blue-600" />

          <span className="text-2xl font-bold tracking-tight">
            Phone<span className="text-blue-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 font-medium text-gray-700 lg:flex">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>

          <Link href="/shop" className="hover:text-blue-600">
            Shop
          </Link>

          <Link href="/shop?brand=Apple" className="hover:text-blue-600">
            Apple
          </Link>

          <Link href="/shop?brand=Samsung" className="hover:text-blue-600">
            Samsung
          </Link>

          <Link href="/shop?brand=Google" className="hover:text-blue-600">
            Google
          </Link>
        </div>

        {/* Navigation Icons */}
        <div className="flex items-center gap-5">
          <Link
            href="/shop"
            aria-label="Search products"
            className="hidden hover:text-blue-600 sm:block"
          >
            <Search size={22} />
          </Link>

          <Link
            href="/login"
            aria-label="My account"
            className="hover:text-blue-600"
          >
            <UserRound size={22} />
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="hover:text-blue-600"
          >
            <ShoppingCart size={22} />
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="grid gap-4 border-t border-gray-200 bg-white p-6 lg:hidden">
          {[
            { name: "Home", href: "/" },
            { name: "Shop", href: "/shop" },
            { name: "Apple", href: "/shop?brand=Apple" },
            { name: "Samsung", href: "/shop?brand=Samsung" },
            { name: "Google", href: "/shop?brand=Google" },
          ].map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="font-medium hover:text-blue-600"
            >
              {item.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
