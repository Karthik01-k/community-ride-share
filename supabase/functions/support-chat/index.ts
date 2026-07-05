// Lovable AI Gateway-powered support chat.
// Uses LOVABLE_API_KEY (auto-provisioned by Lovable Cloud).

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, lang } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("Missing LOVABLE_API_KEY");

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

    if (res.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit — try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (res.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`AI gateway error ${res.status}: ${errTxt}`);
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content ?? "I'm here — could you say a bit more?";
    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("support-chat error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
