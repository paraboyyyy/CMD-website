import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";

// Reads one row so .github/workflows/database-check.yml can tell whether the database is up.
// The regular reads also count as activity, which keeps a free Supabase project from being paused.
export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabaseConfigured) return Response.json({ database: "not configured" }, { status: 503 });

  const { error } = await createPublicClient().from("research_themes").select("id").limit(1);
  if (error) {
    console.error("Database check failed:", error.message);
    return Response.json({ database: "unreachable" }, { status: 503 });
  }
  return Response.json({ database: "ok" });
}
