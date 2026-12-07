
import Link from "next/link";
import FeaturedPhones from "../components/FeaturedPhones";

export default function Home() {
  const brands = ["Apple", "Samsung", "Google"];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Hero Section */}
      <section className="bg-slate-900 px-6 py-24 text-white">
        <div className="mx-auto max-w-7xl text-center">

          <p className="mb-4 font-semibold text-blue-400">
            WELCOME TO PHONEHUB
          </p>

          <h1 className="mb-6 text-4xl font-bold md:text-6xl">
            Find Your Next Smartphone
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-300">
            Discover the latest smartphones from your favourite
            brands. Explore features and find the right phone for you.
          </p>

          <Link
            href="/phones"
            className="inline-block rounded-lg bg-blue-600 px-8 py-3 font-semibold transition hover:bg-blue-700"
          >
            Explore Phones
          </Link>

        </div>
      </section>

      <FeaturedPhones />

      {/* Brands Section */}
      <section className="mx-auto max-w-7xl px-6 py-16">

        <h2 className="mb-10 text-center text-3xl font-bold text-slate-900">
          Shop by Brand
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {brands.map((brand) => (
            <Link
              key={brand}
              href={`/phones?brand=${encodeURIComponent(brand)}`}
              className="rounded-xl border bg-white p-10 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-2xl font-semibold text-slate-900">
                {brand}
              </h3>

              <p className="mt-2 text-slate-500">
                Explore smartphones
              </p>
            </Link>
          ))}
        </div>

      </section>

    </main>
  );
}