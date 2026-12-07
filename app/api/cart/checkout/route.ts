import { NextResponse } from "next/server";
import { getAuthenticatedCartClient } from "../../../../utils/cart-server";

const DEMO_TAX_RATE = 0.05;

export async function POST() {
  try {
    const { supabase, user } = await getAuthenticatedCartClient();
    if (!user) {
      return NextResponse.json(
        { error: "Sign in to check out." },
        { status: 401 },
      );
    }

    const { data: cartRows, error: cartError } = await supabase
      .from("cart_items")
      .select("phone_id, quantity")
      .eq("user_id", user.id);

    if (cartError) throw cartError;
    if (cartRows.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 },
      );
    }

    const { data: phones, error: phonesError } = await supabase
      .from("phones")
      .select("id, name, price, stock")
      .in(
        "id",
        cartRows.map((item) => item.phone_id),
      );

    if (phonesError) throw phonesError;

    const phonesById = new Map(phones.map((phone) => [phone.id, phone]));
    let subtotalCents = 0;

    for (const item of cartRows) {
      const phone = phonesById.get(item.phone_id);
      if (!phone) {
        return NextResponse.json(
          { error: "A phone in your cart is no longer available." },
          { status: 409 },
        );
      }
      if (phone.stock !== null && item.quantity > phone.stock) {
        return NextResponse.json(
          { error: `${phone.name} no longer has enough stock.` },
          { status: 409 },
        );
      }

      const price = Number(phone.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new Error(`Phone ${phone.id} has an invalid price.`);
      }

      subtotalCents += Math.round(price * 100) * item.quantity;
    }

    const taxCents = Math.round(subtotalCents * DEMO_TAX_RATE);
    const { error: deleteError } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) throw deleteError;

    return NextResponse.json({
      success: true,
      demo: true,
      reference: crypto.randomUUID(),
      itemCount: cartRows.reduce((count, item) => count + item.quantity, 0),
      subtotal: subtotalCents / 100,
      tax: taxCents / 100,
      taxRate: DEMO_TAX_RATE,
      total: (subtotalCents + taxCents) / 100,
    });
  } catch (error) {
    console.error("Error completing demo checkout:", error);
    return NextResponse.json(
      { error: "Unable to complete demo checkout." },
      { status: 500 },
    );
  }
}
