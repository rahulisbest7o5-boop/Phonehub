import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !publishableKey) {
      throw new Error("Missing Supabase URL or publishable key in .env.local");
    }

    const { id } = await params;
    const phoneId = Number(id);

    if (!Number.isInteger(phoneId) || phoneId < 1) {
      return NextResponse.json({ error: "Invalid phone ID" }, { status: 400 });
    }

    const supabase = createClient(url, publishableKey);
    const { data: phone, error } = await supabase
      .from("phones")
      .select("*")
      .eq("id", phoneId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!phone) {
      return NextResponse.json({ error: "Phone not found" }, { status: 404 });
    }

    return NextResponse.json({
      phone: {
        ...phone,
        brand: phone.brand ?? phone.manufacturer ?? "",
      },
    });
  } catch (error) {
    console.error("Error loading phone:", error);

    return NextResponse.json(
      { error: "Failed to load phone" },
      { status: 500 },
    );
  }
}
