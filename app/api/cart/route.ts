import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedCartClient } from "../../../utils/cart-server";

const cartItemSchema = z.object({
  phoneId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99).default(1),
});

function unauthorizedResponse() {
  return NextResponse.json({ error: "Sign in to use your cart." }, { status: 401 });
}

function invalidBodyResponse() {
  return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
}

export async function GET() {
  try {
    const { supabase, user } = await getAuthenticatedCartClient();
    if (!user) return unauthorizedResponse();

    const { data: cartRows, error: cartError } = await supabase
      .from("cart_items")
      .select("phone_id, quantity")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (cartError) throw cartError;
    if (cartRows.length === 0) return NextResponse.json({ items: [] });

    const { data: phones, error: phonesError } = await supabase
      .from("phones")
      .select("*")
      .in(
        "id",
        cartRows.map((item) => item.phone_id),
      );

    if (phonesError) throw phonesError;

    const phonesById = new Map(phones.map((phone) => [phone.id, phone]));
    const items = cartRows.map((item) => {
      const phone = phonesById.get(item.phone_id);
      if (!phone) {
        throw new Error(`Phone ${item.phone_id} in the cart no longer exists.`);
      }

      return {
        phoneId: item.phone_id,
        quantity: item.quantity,
        phone: {
          ...phone,
          brand: phone.brand ?? phone.manufacturer ?? "",
        },
      };
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Error loading cart:", error);
    return NextResponse.json(
      { error: "Failed to load your cart." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedCartClient();
    if (!user) return unauthorizedResponse();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return invalidBodyResponse();
    }

    const parsedBody = cartItemSchema.safeParse(body);
    if (!parsedBody.success) return invalidBodyResponse();

    const { phoneId, quantity } = parsedBody.data;
    const { data: phone, error: phoneError } = await supabase
      .from("phones")
      .select("id, stock")
      .eq("id", phoneId)
      .maybeSingle();

    if (phoneError) throw phoneError;
    if (!phone) {
      return NextResponse.json({ error: "Phone not found." }, { status: 404 });
    }

    const { data: existingItem, error: existingError } = await supabase
      .from("cart_items")
      .select("quantity")
      .eq("user_id", user.id)
      .eq("phone_id", phoneId)
      .maybeSingle();

    if (existingError) throw existingError;

    const updatedQuantity = (existingItem?.quantity ?? 0) + quantity;
    if (updatedQuantity > 99) {
      return NextResponse.json(
        { error: "A maximum of 99 of each phone can be added." },
        { status: 409 },
      );
    }
    if (phone.stock !== null && updatedQuantity > phone.stock) {
      return NextResponse.json(
        { error: "The requested quantity exceeds available stock." },
        { status: 409 },
      );
    }

    const { error: upsertError } = await supabase
      .from("cart_items")
      .upsert(
        {
          user_id: user.id,
          phone_id: phoneId,
          quantity: updatedQuantity,
        },
        { onConflict: "user_id,phone_id" },
      );

    if (upsertError) throw upsertError;

    return NextResponse.json({ phoneId, quantity: updatedQuantity });
  } catch (error) {
    console.error("Error adding to cart:", error);
    return NextResponse.json(
      { error: "Failed to add phone to your cart." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedCartClient();
    if (!user) return unauthorizedResponse();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return invalidBodyResponse();
    }

    const parsedBody = cartItemSchema.safeParse(body);
    if (!parsedBody.success) return invalidBodyResponse();

    const { phoneId, quantity } = parsedBody.data;
    const { data: phone, error: phoneError } = await supabase
      .from("phones")
      .select("stock")
      .eq("id", phoneId)
      .maybeSingle();

    if (phoneError) throw phoneError;
    if (!phone) {
      return NextResponse.json({ error: "Phone not found." }, { status: 404 });
    }
    if (phone.stock !== null && quantity > phone.stock) {
      return NextResponse.json(
        { error: "The requested quantity exceeds available stock." },
        { status: 409 },
      );
    }

    const { data: item, error: updateError } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("user_id", user.id)
      .eq("phone_id", phoneId)
      .select("phone_id, quantity")
      .maybeSingle();

    if (updateError) throw updateError;
    if (!item) {
      return NextResponse.json(
        { error: "That phone is not in your cart." },
        { status: 404 },
      );
    }

    return NextResponse.json({ phoneId: item.phone_id, quantity: item.quantity });
  } catch (error) {
    console.error("Error updating cart:", error);
    return NextResponse.json(
      { error: "Failed to update your cart." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedCartClient();
    if (!user) return unauthorizedResponse();

    const phoneId = Number(new URL(request.url).searchParams.get("phoneId"));
    if (!Number.isInteger(phoneId) || phoneId < 1) {
      return NextResponse.json({ error: "Invalid phone ID." }, { status: 400 });
    }

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id)
      .eq("phone_id", phoneId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing cart item:", error);
    return NextResponse.json(
      { error: "Failed to remove phone from your cart." },
      { status: 500 },
    );
  }
}
