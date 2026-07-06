// Health-check: confirms required env vars exist without exposing values.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const request_id = crypto.randomUUID();
  const required = ["LOVABLE_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];
  const status: Record<string, boolean> = {};
  const missing: string[] = [];

  for (const name of required) {
    const present = !!Deno.env.get(name);
    status[name] = present;
    if (!present) missing.push(name);
  }

  const ok = missing.length === 0;
  console.log(`[health-check ${request_id}] ok=${ok} missing=${missing.join(",") || "none"}`);

  return new Response(
    JSON.stringify({
      ok,
      request_id,
      env: status,
      missing,
      message: ok
        ? "All required environment variables are configured."
        : `Missing environment variables: ${missing.join(", ")}`,
    }),
    {
      status: ok ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    },
  );
});
