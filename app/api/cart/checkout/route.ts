import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedCartClient } from "../../../../utils/cart-server";

export async function POST() {
  try {
    const { supabase, user } =
      await getAuthenticatedCartClient();

    // Verify authentication.
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to check out." },
        { status: 401 }
      );
    }

    // Process checkout and reduce stock.
    const { data, error } = await supabase.rpc(
      "complete_demo_checkout"
    );

    if (error) {
      console.error("Checkout error:", error.message);

      if (error.message.includes("Your cart is empty")) {
        return NextResponse.json(
          { error: "Your cart is empty." },
          { status: 400 }
        );
      }

      if (
        error.message.includes("Not enough stock") ||
        error.message.includes("no longer available")
      ) {
        return NextResponse.json(
          { error: error.message },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Unable to complete demo checkout." },
        { status: 500 }
      );
    }

    // Refresh affected pages.
    revalidatePath("/");
    revalidatePath("/phones");
    revalidatePath("/cart");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/phones");

    // Return checkout information.
    return NextResponse.json(data);

  } catch (error) {
    console.error(
      "Error completing demo checkout:",
      error
    );

    return NextResponse.json(
      { error: "Unable to complete demo checkout." },
      { status: 500 }
    );
  }
}