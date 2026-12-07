import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !publishableKey) {
      throw new Error("Missing Supabase URL or publishable key in .env.local");
    }

    const supabase = createClient(url, publishableKey);

    const { data: phones, error } = await supabase
      .from("phones")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      total: phones.length,
      phones,
    });
  } catch (error) {
    console.error("Error loading phones:", error);

    return NextResponse.json(
      { error: "Failed to load phones" },
      { status: 500 }
    );
  }
}