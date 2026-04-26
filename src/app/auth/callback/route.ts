// Supabase OAuth / magic-link callback. Exchanges the code for a session,
// then redirects to the role-aware home (`/today` for clients, `/coach` for coaches).

import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/today";

  if (code) {
    const supabase = createServer();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
