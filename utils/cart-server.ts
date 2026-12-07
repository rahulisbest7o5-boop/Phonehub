import { cookies } from "next/headers";
import { createClient } from "./supabase";

export async function getAuthenticatedCartClient() {
  const supabase = createClient(await cookies());
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }
  if (!session) {
    return { supabase, user: null };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  return { supabase, user };
}
