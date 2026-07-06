// Lovable AI Gateway-powered support chat.
// Uses LOVABLE_API_KEY (auto-provisioned by Lovable Cloud).

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const request_id = crypto.randomUUID();

  try {
    const { messages, lang } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return json(500, { error: "Missing LOVABLE_API_KEY on server", request_id });
    }

    const systemPrompt =
      `You are Riya, a friendly support agent for RideBuddy, a non-commercial ride-sharing app in India ` +
      `where travelers split fuel costs equally. Be concise (2-3 sentences), warm, and helpful. ` +
      `Reply in the user's language: ${lang || "en"} (en=English, hi=Hindi, ta=Tamil, te=Telugu). ` +
      `For refunds/payment failures/safety issues, direct the user to email support@ridebuddy.app or call 1800-000-000.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: systemPrompt }, ...(messages || [])],
      }),
    });

    if (!res.ok) {
      const raw = await res.text();
      let upstream_request_id: string | undefined;
      try { upstream_request_id = JSON.parse(raw)?.request_id; } catch { /* noop */ }
      const msg = res.status === 429
        ? "Rate limit — please retry in a moment."
        : res.status === 402
        ? "AI credits exhausted. Please add credits."
        : `AI gateway error ${res.status}`;
      console.error(`[support-chat ${request_id}] ${msg}: ${raw}`);
      return json(res.status, { error: msg, request_id, upstream_request_id, upstream_status: res.status });
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content ?? "I'm here — could you say a bit more?";
    return json(200, { reply, request_id });
  } catch (e) {
    console.error(`[support-chat ${request_id}] error`, e);
    return json(500, { error: (e as Error).message, request_id });
  }
});
