import Link from "next/link";
import { Smartphone, ShieldCheck, Headphones } from "lucide-react";

export default function AboutPage() {
  const features = [
    {
      icon: Smartphone,
      title: "Latest Smartphones",
      description:
        "Explore smartphones from popular brands including Apple, Samsung and Google.",
    },
    {
      icon: ShieldCheck,
      title: "Product Information",
      description:
        "Discover product specifications and features to make informed decisions.",
    },
    {
      icon: Headphones,
      title: "Customer Focus",
      description:
        "Enjoy a simple and user-friendly experience when exploring smartphones.",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-slate-900 px-6 py-20 text-center text-white">
        <p className="mb-4 font-semibold tracking-widest text-blue-400">
          GET TO KNOW US
        </p>

        <h1 className="text-4xl font-bold md:text-6xl">
          About Phone<span className="text-blue-500">Hub</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
          Your destination for discovering the latest smartphones.
        </p>
      </section>

      {/* Who We Are */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-slate-900">Who We Are</h2>

          <p className="mt-5 leading-relaxed text-slate-600">
            PhoneHub is an online smartphone platform designed to help customers
            discover and explore mobile devices. We bring popular smartphone
            brands together in one convenient and easy-to-use platform.
          </p>
        </div>

        {/* Features */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-xl bg-blue-50">
                  <Icon className="h-8 w-8 text-blue-600" />
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mission Section */}
      <section className="border-y border-slate-200 bg-white px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-slate-900">Our Mission</h2>

        <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-slate-600">
          Our mission is to make smartphone discovery simple, convenient and
          accessible. We aim to help customers find the right device for their
          needs and preferences.
        </p>

        <Link
          href="/phones"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Explore Smartphones
        </Link>
      </section>
    </main>
  );
}
