import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import { createAdminClient } from "@/utils/server";

type EditPhoneProps = {
  params: Promise<{ id: string }>;
};

// Loading boundary.
export default function EditPhonePage({ params }: EditPhoneProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="text-sm text-slate-600">Loading phone details...</p>
          </div>
        </div>
      }
    >
      <EditPhoneContent params={params} />
    </Suspense>
  );
}

// Protected Edit Phone page.
async function EditPhoneContent({ params }: EditPhoneProps) {
  const { id } = await params;
  const phoneId = Number(id);

  if (!Number.isSafeInteger(phoneId) || phoneId < 1) {
    notFound();
  }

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

  // Retrieve the selected phone.
  const { data: phone, error } = await supabase
    .from("phones")
    .select("*")
    .eq("id", phoneId)
    .maybeSingle();

  if (error) {
    console.error("Error loading phone:", error);
    throw new Error("Unable to load phone details.");
  }

  if (!phone) {
    notFound();
  }

  // Server action for updating the selected phone.
  async function updatePhone(formData: FormData) {
    "use server";

    const supabase = await createAdminClient();

    // Verify administrator permissions again.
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

    // Retrieve submitted form values.
    const name = String(formData.get("name") ?? "").trim();

    const brand = String(formData.get("brand") ?? "").trim();

    const priceValue = String(formData.get("price") ?? "").trim();

    const stockValue = String(formData.get("stock") ?? "").trim();

    const price = Number(priceValue);
    const stock = Number(stockValue);

    const image_url = String(formData.get("image_url") ?? "").trim();

    const description = String(formData.get("description") ?? "").trim();

    // Validate product information.
    if (
      !name ||
      !brand ||
      !priceValue ||
      !stockValue ||
      !image_url ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      throw new Error("Invalid product information.");
    }

    // Update product details and inventory.
    const { data: updatedPhone, error: updateError } = await supabase
      .from("phones")

      .update({
        name,
        manufacturer: brand,
        price,
        stock,
        image_url,
      })

      .eq("id", phoneId)
      .select("id, name, stock")
      .maybeSingle();

    // Display detailed database errors in the terminal.
    if (updateError) {
      console.error("Supabase update error:", {
        message: updateError.message,
        code: updateError.code,
        details: updateError.details,
        hint: updateError.hint,
      });

      throw new Error("Failed to update phone. Check the server terminal.");
    }

    // Check whether Supabase actually updated the product.
    if (!updatedPhone) {
      console.error(
        "No product was updated. Check the product ID and RLS policies.",
      );

      throw new Error(
        "Phone could not be updated. Check administrator permissions.",
      );
    }

    console.log("Phone updated successfully:", updatedPhone);

    // Refresh affected pages and API routes.
    revalidatePath("/");
    revalidatePath("/phones");
    revalidatePath(`/phones/${phoneId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/phones");
    revalidatePath(`/admin/phones/edit/${phoneId}`);
    revalidatePath("/api/phones");
    revalidatePath(`/api/phones/${phoneId}`);

    // Return to Manage Phones.
    redirect("/admin/phones");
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
      <h1 className="mt-5 text-3xl font-bold text-slate-900">Edit Phone</h1>

      <p className="mt-2 text-slate-600">
        Update {phone.name} details, price and inventory.
      </p>

      {/* Edit Phone Form */}
      <form
        action={updatePhone}
        className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm"
      >
        {/* Product Image */}
        {phone.image_url && (
          <div className="flex justify-center rounded-xl bg-slate-50 p-6">
            <img
              src={phone.image_url}
              alt={phone.name}
              className="h-48 object-contain"
            />
          </div>
        )}

        {/* Current Inventory */}
        <div className="flex items-center justify-between rounded-lg bg-slate-100 p-4">
          <div>
            <p className="text-sm text-slate-500">Current Inventory</p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {phone.stock ?? "Unlimited"}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              phone.stock === null || Number(phone.stock) > 0
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {phone.stock === null || Number(phone.stock) > 0
              ? "In Stock"
              : "Out of Stock"}
          </span>
        </div>

        {/* Phone Name */}
        <div>
          <label htmlFor="name" className="font-medium">
            Phone Name
          </label>

          <input
            id="name"
            name="name"
            type="text"
            defaultValue={phone.name}
            className={inputStyle}
            required
          />
        </div>

        {/* Brand */}
        <div>
          <label htmlFor="brand" className="font-medium">
            Brand
          </label>

          <input
            id="brand"
            name="brand"
            type="text"
            defaultValue={phone.brand ?? phone.manufacturer ?? ""}
            className={inputStyle}
            required
          />
        </div>

        {/* Price and Stock */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="font-medium">
              Price (CAD)
            </label>

            <input
              id="price"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={phone.price}
              className={inputStyle}
              required
            />
          </div>

          <div>
            <label htmlFor="stock" className="font-medium">
              Stock Quantity
            </label>

            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              defaultValue={phone.stock ?? ""}
              className={inputStyle}
              required
            />

            <p className="mt-2 text-xs text-slate-500">
              Enter the new total available quantity.
            </p>
          </div>
        </div>

        {/* Image URL */}
        <div>
          <label htmlFor="image_url" className="font-medium">
            Image URL
          </label>

          <input
            id="image_url"
            name="image_url"
            type="text"
            defaultValue={phone.image_url ?? ""}
            className={inputStyle}
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="font-medium">
            Description
          </label>

          <textarea
            id="description"
            name="description"
            defaultValue={phone.description ?? ""}
            rows={5}
            className={inputStyle}
          />
        </div>

        {/* Form Buttons */}
        <div className="flex flex-wrap gap-4 border-t pt-6">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            Save Changes
          </button>

          <Link
            href="/admin/phones"
            className="rounded-lg border border-slate-300 px-6 py-3 font-medium transition hover:bg-slate-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
