"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";

interface Phone {
  id: number;
  name: string;
  brand: string;
  price: number;
  image_url: string | null;
}

const featuredPhoneStorageKey = "phonehub-featured-phone-ids";

export default function FeaturedPhones() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFeaturedPhones() {
      try {
        const response = await fetch("/api/phones", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to load featured phones.");
        }

        const data: { phones?: Phone[] } = await response.json();

        if (!Array.isArray(data.phones)) {
          throw new Error("Invalid phone data returned by the API.");
        }

        const shuffledPhones = [...data.phones];
        for (let index = shuffledPhones.length - 1; index > 0; index--) {
          const randomIndex = Math.floor(Math.random() * (index + 1));
          [shuffledPhones[index], shuffledPhones[randomIndex]] = [
            shuffledPhones[randomIndex],
            shuffledPhones[index],
          ];
        }

        const previousSelection =
          window.sessionStorage.getItem(featuredPhoneStorageKey)?.split(",") ??
          [];
        const previousIds = new Set(previousSelection);
        const selectedPhones = shuffledPhones
          .filter((phone) => !previousIds.has(String(phone.id)))
          .slice(0, 4);
        const selectedIds = new Set(selectedPhones.map((phone) => phone.id));

        for (const phone of shuffledPhones) {
          if (selectedPhones.length === 4) break;
          if (!selectedIds.has(phone.id)) {
            selectedPhones.push(phone);
            selectedIds.add(phone.id);
          }
        }

        if (
          selectedPhones.length > 1 &&
          selectedPhones.map((phone) => phone.id).join(",") ===
            previousSelection.join(",")
        ) {
          const firstPhone = selectedPhones.shift();
          if (firstPhone) selectedPhones.push(firstPhone);
        }

        window.sessionStorage.setItem(
          featuredPhoneStorageKey,
          selectedPhones.map((phone) => phone.id).join(","),
        );
        setPhones(selectedPhones);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadFeaturedPhones();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 font-semibold uppercase tracking-widest text-blue-600">
            A fresh selection each visit
          </p>
          <h2 className="text-3xl font-bold text-slate-900">
            Featured Phones
          </h2>
        </div>
        <Link
          href="/phones"
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          View all phones
        </Link>
      </div>

      {loading && (
        <p className="py-12 text-center text-slate-500">
          Loading featured phones...
        </p>
      )}

      {error && (
        <p role="status" className="rounded-xl bg-red-50 p-5 text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && phones.length === 0 && (
        <p className="rounded-xl border bg-white p-8 text-center text-slate-500">
          No phones are available yet.
        </p>
      )}

      {!loading && !error && phones.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {phones.map((phone) => (
            <Link
              key={phone.id}
              href={`/phones?phone=${phone.id}`}
              className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              aria-label={`View details for ${phone.name}`}
            >
              <div className="flex h-56 items-center justify-center overflow-hidden bg-slate-100 p-6">
                {phone.image_url ? (
                  <img
                    src={phone.image_url}
                    alt={phone.name}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Smartphone className="h-20 w-20 text-slate-300" />
                )}
              </div>
              <div className="p-5">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  {phone.brand}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {phone.name}
                </h3>
                <p className="mt-3 text-xl font-bold text-slate-900">
                  ${Number(phone.price).toFixed(2)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
