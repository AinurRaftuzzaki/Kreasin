import { redirect } from "next/navigation";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/types";

export interface AuthenticatedSession {
  userId: string;
  email: string;
  profile: ProfileRow;
}

export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: profile as ProfileRow,
  };
}

export async function requireAuth(
  nextPath = "/"
): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

export async function requireAdmin(): Promise<AuthenticatedSession> {
  const session = await requireAuth("/admin");
  if (session.profile.role !== "admin") {
    redirect("/");
  }
  return session;
}
