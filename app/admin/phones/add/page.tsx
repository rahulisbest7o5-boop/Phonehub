/*
 * Author: Rahul Thakur
 * Program: PhoneHub Product Management
 * Allows administrators to add smartphones
 * with automatic IDs and optional images.
 */

import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/utils/server";
import ImageUpload from "@/components/ImageUpload";

export default function AddPhonePage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-slate-600">
          Loading phone form...
        </div>
      }
    >
      <AddPhoneContent />
    </Suspense>
  );
}

// Add phone server action.
async function addPhone(formData: FormData) {
  "use server";

  const supabase = await createAdminClient();

  // Verify administrator permissions.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  if (user.app_metadata?.role !== "admin") {
    redirect("/");
  }

  // Retrieve product information.
  const name = String(formData.get("name") ?? "").trim();

  const manufacturer = String(formData.get("manufacturer") ?? "").trim();

  const priceValue = String(formData.get("price") ?? "").trim();

  const stockValue = String(formData.get("stock") ?? "").trim();

  const price = Number(priceValue);
  const stock = Number(stockValue);

  const storage = String(formData.get("storage") ?? "").trim() || null;

  // Validate product information.
  if (
    !name ||
    !manufacturer ||
    !priceValue ||
    !stockValue ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 2147483647
  ) {
    throw new Error("Invalid product information.");
  }

  // Optional image upload.
  let image_url: string | null = null;
  let uploadedPath: string | null = null;

  const image = formData.get("image");

  if (image instanceof File && image.size > 0) {
    const extensions: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };

    const extension = extensions[image.type];

    if (!extension) {
      throw new Error("Invalid image format.");
    }

    if (image.size > 4 * 1024 * 1024) {
      throw new Error("Image must be smaller than 4 MB.");
    }

    const filePath = `products/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("phone-images")
      .upload(filePath, image, {
        contentType: image.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Image upload error:", uploadError);
      throw new Error("Failed to upload product image.");
    }

    uploadedPath = filePath;

    const { data: imageData } = supabase.storage
      .from("phone-images")
      .getPublicUrl(filePath);

    image_url = imageData.publicUrl;
  }

  // Insert phone with automatically generated IDs.
  const { error } = await supabase.from("phones").insert({
    name,
    manufacturer,
    price,
    stock,
    storage,
    camera: null,
    battery: null,
    screen: null,
    release_date: null,
    image_url,
  });

  if (error) {
    console.error("Supabase insert error:", error);

    // Attempt to remove the uploaded image if insertion fails.
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage
        .from("phone-images")
        .remove([uploadedPath]);

      if (cleanupError) {
        console.error("Image cleanup error:", cleanupError);
      }
    }

    throw new Error(`Failed to add phone: ${error.message}`);
  }

  // Refresh affected pages.
  revalidatePath("/");
  revalidatePath("/phones");
  revalidatePath("/admin");
  revalidatePath("/admin/phones");
  revalidatePath("/api/phones");

  // Redirect with success confirmation.
  redirect("/admin/phones?success=added");
}

// Protected Add Phone page.
async function AddPhoneContent() {
  const supabase = await createAdminClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  if (user.app_metadata?.role !== "admin") {
    redirect("/");
  }

  const inputStyle =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-3xl">
      {/* Back Navigation */}
      <Link
        href="/admin/phones"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        ← Back to Manage Phones
      </Link>

      {/* Page Header */}
      <h1 className="mt-5 text-3xl font-bold text-slate-900">Add New Phone</h1>

      <p className="mt-2 text-slate-600">
        Add a smartphone to your product catalogue.
      </p>

      <form
        action={addPhone}
        className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm"
      >
        {/* Phone Name */}
        <div>
          <label htmlFor="name" className="font-medium">
            Phone Name *
          </label>

          <input
            id="name"
            name="name"
            type="text"
            className={inputStyle}
            required
          />
        </div>

        {/* Manufacturer */}
        <div>
          <label htmlFor="manufacturer" className="font-medium">
            Manufacturer *
          </label>

          <select
            id="manufacturer"
            name="manufacturer"
            className={inputStyle}
            required
          >
            <option value="">Select manufacturer</option>
            <option value="Apple">Apple</option>
            <option value="Samsung">Samsung</option>
            <option value="Google">Google</option>
            <option value="OnePlus">OnePlus</option>
            <option value="Motorola">Motorola</option>
            <option value="Xiaomi">Xiaomi</option>
            <option value="Sony">Sony</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Price and Stock */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="font-medium">
              Price (CAD) *
            </label>

            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0.00"
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="stock" className="font-medium">
              Stock Quantity *
            </label>

            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              max="2147483647"
              step="1"
              defaultValue={0}
              className={inputStyle}
              required
            />
          </div>
        </div>

        {/* Storage */}
        <div>
          <label htmlFor="storage" className="font-medium">
            Storage (Optional)
          </label>

          <input
            id="storage"
            name="storage"
            type="text"
            className={inputStyle}
          />
        </div>

        {/* Optional Product Image */}
        <section className="border-t border-slate-200 pt-6">
          <ImageUpload />
        </section>

        {/* Form Buttons */}
        <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-6">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            + Add Phone
          </button>

          <Link
            href="/admin/phones"
            className="rounded-lg border border-slate-300 px-6 py-3 font-medium hover:bg-slate-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
