"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Smartphone, Search, Loader2 } from "lucide-react";

interface Phone {
  id: number;
  name: string;
  brand: string;
  price: number;
  image_url: string;
}

export default function PhonesContent() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const searchParams = useSearchParams();

  const brand = searchParams.get("brand") || "";
  const search = searchParams.get("search") || "";

  // Fetch phones from API
  useEffect(() => {
    async function loadPhones() {
      try {
        const response = await fetch("/api/phones", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load smartphones.");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setPhones(data);
        } else if (Array.isArray(data?.phones)) {
          setPhones(data.phones);
        } else if (Array.isArray(data?.data)) {
          setPhones(data.data);
        } else {
          throw new Error("Invalid API response format.");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadPhones();
  }, []);

  // Filter by brand and search
  const filteredPhones = phones.filter((phone) => {
    const matchesBrand =
      !brand || phone.brand?.toLowerCase() === brand.toLowerCase();

    const matchesSearch =
      !search ||
      phone.name?.toLowerCase().includes(search.toLowerCase()) ||
      phone.brand?.toLowerCase().includes(search.toLowerCase());

    return matchesBrand && matchesSearch;
  });

  const brands = ["Apple", "Samsung", "Google"];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">
            {brand ? `${brand} Smartphones` : "All Smartphones"}
          </h1>

          <p className="mt-3 text-slate-600">
            Explore our collection of smartphones.
          </p>
        </div>

        {/* Brand Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          <Link
            href="/phones"
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              !brand
                ? "bg-blue-600 text-white"
                : "border bg-white text-slate-700 hover:bg-blue-50"
            }`}
          >
            All Phones
          </Link>

          {brands.map((item) => (
            <Link
              key={item}
              href={`/phones?brand=${encodeURIComponent(item)}`}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                brand.toLowerCase() === item.toLowerCase()
                  ? "bg-blue-600 text-white"
                  : "border bg-white text-slate-700 hover:bg-blue-50"
              }`}
            >
              {item}
            </Link>
          ))}
        </div>

        {/* Search Results */}
        {search && (
          <div className="mb-6 flex items-center gap-2 text-slate-600">
            <Search size={18} />
            Search results for: &quot;{search}&quot;
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center py-24">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />

            <p className="mt-4 text-slate-500">Loading smartphones...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
            {error}
          </div>
        )}

        {/* Product Count */}
        {!loading && !error && (
          <p className="mb-6 text-sm text-slate-500">
            Showing {filteredPhones.length} smartphones
          </p>
        )}

        {/* Empty State */}
        {!loading && !error && filteredPhones.length === 0 && (
          <div className="rounded-2xl border bg-white p-16 text-center">
            <Smartphone className="mx-auto h-12 w-12 text-slate-400" />

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No smartphones found
            </h2>

            <p className="mt-2 text-slate-500">
              Try another brand or search keyword.
            </p>

            <Link
              href="/phones"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              View All Phones
            </Link>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPhones.map((phone) => (
              <div
                key={phone.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                {/* Product Image */}
                <div className="flex h-64 items-center justify-center overflow-hidden bg-slate-100 p-6">
                  {phone.image_url ? (
                    <img
                      src={phone.image_url}
                      alt={phone.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <Smartphone className="h-20 w-20 text-slate-300" />
                  )}
                </div>

                {/* Product Information */}
                <div className="p-5">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                    {phone.brand}
                  </span>

                  <h2 className="mt-4 text-xl font-bold text-slate-900">
                    {phone.name}
                  </h2>

                  <p className="mt-4 text-2xl font-bold text-slate-900">
                    ${Number(phone.price).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
