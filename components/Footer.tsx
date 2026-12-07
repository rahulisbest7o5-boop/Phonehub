/*
 * Author: Aman Kumar
 * Description: Description: Footer is the section displayed at the bottom of every PhoneHub page. 
 * It does not need any props or state, so we don't need to use "use client". 
 * It uses two arrays with .map() to display the shop and account links using Next.js Link. 
 * It also shows the store's contact information. 
 * The footer has a dark background and includes the PhoneHub logo, a short description, shop links, 
 * account links, contact details, and a copyright message. On mobile screens, everything is shown in one column, 
 * while on larger screens, it is arranged into four columns.
 */

import Link from "next/link";
import { Mail, MapPin, Phone, Smartphone } from "lucide-react";

// Footer link lists
const shopLinks = [
  { name: "All Phones", href: "/phones" },
  { name: "Apple", href: "/phones?brand=Apple" },
  { name: "Samsung", href: "/phones?brand=Samsung" },
  { name: "Google", href: "/phones?brand=Google" },
];

const accountLinks = [
  { name: "About Us", href: "/about" },
  { name: "Login", href: "/login" },
  { name: "Sign Up", href: "/signup" },
  { name: "Cart", href: "/cart" },
];

// Footer
export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Logo and description */}
        <div>
          <Link href="/" className="flex items-center gap-2">
            <Smartphone className="h-8 w-8 text-blue-500" />

            <span className="text-2xl font-bold text-white">
              Phone<span className="text-blue-500">Hub</span>
            </span>
          </Link>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            Browse, compare and buy the latest smartphones from Apple,
            Samsung and Google, all in one place.
          </p>
        </div>

        {/* Shop links */}
        <div>
          <h2 className="mb-4 font-semibold text-white">Shop</h2>

          <ul className="space-y-2 text-sm">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-blue-400">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account and company links */}
        <div>
          <h2 className="mb-4 font-semibold text-white">PhoneHub</h2>

          <ul className="space-y-2 text-sm">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-blue-400">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact details */}
        <div>
          <h2 className="mb-4 font-semibold text-white">Contact Us</h2>

          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              1301 16 Ave NW, Calgary, AB T2M 0L4
            </li>

            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-blue-400" />
              <a href="tel:+14035550142" className="transition hover:text-blue-400">
                403-555-0142
              </a>
            </li>

            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-blue-400" />
              <a
                href="mailto:support@phonehub.ca"
                className="break-all transition hover:text-blue-400"
              >
                support@phonehub.ca
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800 py-5 text-center text-sm text-slate-500">
        © 2026 PhoneHub by Unboxed Inc. All rights reserved.
      </div>
    </footer>
  );
}