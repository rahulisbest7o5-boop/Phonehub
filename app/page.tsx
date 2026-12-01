export const instant = false;

type Phone = {
  id: number;
  name: string;
  manufacturer: string | null;
  storage: string | null;
  camera: string | null;
  battery: string | null;
  image_url: string | null;
};

export default async function Home() {
  const response = await fetch("http://localhost:3000/api/phones", {
    cache: "no-store",
  });

  if (!response.ok) {
    return <main>Failed to load phones.</main>;
  }

  const result = await response.json();
  const phones: Phone[] = result.phones ?? [];

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">PhoneHub</h1>

      <p className="mt-2 text-gray-600">Explore our available smartphones</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {phones.map((phone) => (
          <div
            key={phone.id}
            className="rounded-xl border p-5 shadow-sm transition hover:shadow-lg"
          >
            {/* Phone Image */}
            <div className="mb-4 flex h-64 items-center justify-center rounded-lg bg-gray-100">
              {phone.image_url ? (
                <img
                  src={phone.image_url}
                  alt={phone.name}
                  className="h-full w-full object-contain p-4"
                />
              ) : (
                <p className="text-gray-400">No image available</p>
              )}
            </div>

            {/* Phone Details */}
            <h2 className="text-xl font-semibold">{phone.name}</h2>

            <div className="mt-3 space-y-1">
              <p>Brand: {phone.manufacturer ?? "N/A"}</p>
              <p>Storage: {phone.storage ?? "N/A"}</p>
              <p>Camera: {phone.camera ?? "N/A"}</p>
              <p>Battery: {phone.battery ?? "N/A"}</p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
