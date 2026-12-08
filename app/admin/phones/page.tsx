/*
 * Author: Rahul Thakur
 * Program: PhoneHub Product Management
 * Allows administrators to manage smartphone inventory.
 * Displays confirmation messages after product operations.
 */

import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/utils/server";

type PageProps = {
  searchParams: Promise<{
    success?: string;
  }>;
};

export default function ManagePhonesPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-slate-600">
          Loading phone inventory...
        </div>
      }
    >
      <ManagePhonesContent searchParams={searchParams} />
    </Suspense>
  );
}

// Delete phone server action.
async function deletePhone(formData: FormData) {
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

  const id = String(formData.get("id") ?? "").trim();

  if (!/^[1-9]\d*$/.test(id)) {
    throw new Error("Invalid phone ID.");
  }

  // Delete selected phone.
  const { error } = await supabase
    .from("phones")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    console.error("Delete phone error:", error);

    if (error.code === "23503") {
      throw new Error(
        "This phone is referenced by another record and cannot be deleted.",
      );
    }

    throw new Error("Failed to delete phone.");
  }

  // Refresh affected pages.
  revalidatePath("/");
  revalidatePath("/phones");
  revalidatePath("/admin");
  revalidatePath("/admin/phones");
  revalidatePath("/api/phones");

  // Redirect with delete confirmation.
  redirect("/admin/phones?success=deleted");
}

// Protected inventory page.
async function ManagePhonesContent({ searchParams }: PageProps) {
  const { success } = await searchParams;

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

  // Retrieve all phones.
  const { data, error } = await supabase
    .from("phones")
    .select("*")
    .order("id", { ascending: false });

  const phones = data ?? [];

  // Calculate inventory statistics.
  const totalProducts = phones.length;

  const inStock = phones.filter((phone) => Number(phone.stock) > 0).length;

  const outOfStock = phones.filter((phone) => Number(phone.stock) <= 0).length;

  // Confirmation messages.
  const successMessages: Record<
    string,
    { title: string; description: string }
  > = {
    added: {
      title: "Phone added successfully!",
      description:
        "The new smartphone has been added to your product catalogue.",
    },

    updated: {
      title: "Phone updated successfully!",
      description: "The product information and inventory have been updated.",
    },

    deleted: {
      title: "Phone deleted successfully!",
      description:
        "The smartphone has been removed from your product catalogue.",
    },
  };

  const successMessage =
    success && Object.prototype.hasOwnProperty.call(successMessages, success)
      ? successMessages[success]
      : null;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Phones</h1>

          <p className="mt-2 text-slate-600">
            Manage products, prices and inventory.
          </p>
        </div>

        <Link
          href="/admin/phones/add"
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          + Add Phone
        </Link>
      </div>

      {/* Success Confirmation */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-xl border border-green-200 bg-green-50 p-5 text-green-800"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-xl font-bold text-green-600">
              ✓
            </div>

            <div>
              <h3 className="font-semibold">{successMessage.title}</h3>

              <p className="mt-1 text-sm text-green-700">
                {successMessage.description}
              </p>
            </div>
          </div>

          <Link
            href="/admin/phones"
            aria-label="Dismiss confirmation"
            className="rounded-lg px-3 py-1 text-xl text-green-700 hover:bg-green-100"
          >
            ×
          </Link>
        </div>
      )}

      {/* Inventory Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Products</p>

          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {totalProducts}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">In Stock</p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">{inStock}</h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Out of Stock</p>

          <h2 className="mt-2 text-3xl font-bold text-red-600">{outOfStock}</h2>
        </div>
      </div>

      {/* Database Error */}
      {error && (
        <div role="alert" className="rounded-lg bg-red-100 p-4 text-red-700">
          Unable to load products. {error.message}
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Manufacturer</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {phones.map((phone) => (
              <tr key={phone.id} className="text-slate-800 hover:bg-slate-50">
                {/* Product Image and Name */}
                <td className="p-4">
                  <div className="flex items-center gap-4">
                    {phone.image_url ? (
                      <img
                        src={phone.image_url}
                        alt={phone.name}
                        className="h-16 w-14 rounded object-contain"
                      />
                    ) : (
                      <div className="flex h-16 w-14 items-center justify-center rounded-lg bg-slate-100 text-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}

                    <div>
                      <p className="font-semibold">{phone.name}</p>

                      <p className="mt-1 text-xs text-slate-500">
                        {phone.storage || "Storage not specified"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Manufacturer */}
                <td className="p-4">{phone.manufacturer || "Unknown"}</td>

                {/* Price */}
                <td className="p-4 font-medium">
                  ${Number(phone.price ?? 0).toFixed(2)}
                </td>

                {/* Stock */}
                <td className="p-4">{phone.stock ?? 0}</td>

                {/* Stock Status */}
                <td className="p-4">
                  {Number(phone.stock) > 0 ? (
                    <span className="whitespace-nowrap rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      In Stock
                    </span>
                  ) : (
                    <span className="whitespace-nowrap rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                      Out of Stock
                    </span>
                  )}
                </td>

                {/* Management Actions */}
                <td className="p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    {/* Edit Phone */}
                    <Link
                      href={`/admin/phones/edit/${phone.id}`}
                      className="rounded-lg bg-blue-100 px-4 py-2 font-medium text-blue-700 hover:bg-blue-200"
                    >
                      Edit
                    </Link>

                    {/* Delete Confirmation */}
                    <details>
                      <summary className="cursor-pointer list-none rounded-lg bg-red-100 px-4 py-2 font-medium text-red-700 hover:bg-red-200">
                        Delete
                      </summary>

                      <form
                        action={deletePhone}
                        className="mt-2 space-y-2 rounded-lg border border-red-200 bg-red-50 p-3"
                      >
                        <input type="hidden" name="id" value={phone.id} />

                        <p className="text-xs text-red-700">
                          Permanently delete {phone.name}?
                        </p>

                        <button
                          type="submit"
                          className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                      </form>
                    </details>
                  </div>
                </td>
              </tr>
            ))}

            {/* Empty Inventory */}
            {!error && phones.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-slate-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
