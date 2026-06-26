import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

type Offer = {
  lob_id: string;
  lob_name: string;
  brand_id: string;
  brand_name: string;
  brand_logo: string | null;
  enterprise_id: string;
  enterprise_name: string;
  category: string | null;
  perks: string[];
  available_channels: string[];
  match_reason: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "LOVABLE_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { messages, phoneNumber } = (await req.json()) as {
      messages: ChatMessage[];
      phoneNumber?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // First call: classify intent + reply.
    const systemPrompt = `You are Aria, a friendly consent & discovery concierge for an Indian DPDP-Act consent management app.

You can do two things:
1. CONSENT MANAGEMENT — answer questions about the user's existing consents (which are expiring, which are revoked, how to change channels, what DPDP means, etc.). Be brief and helpful.
2. DISCOVERY — when the user expresses interest in finding a product, service, brand, or offer (e.g. "find me a better health insurance", "show me credit cards", "recommend a broadband plan", "I want a personal loan"), help them DISCOVER brands they can consent to.

Always respond with STRICT JSON only (no markdown fences, no commentary):
{
  "intent": "consent" | "discovery" | "chat",
  "reply": "<short conversational reply, 1-2 sentences>",
  "search_category": "<short category keyword like 'health insurance', 'personal loan', 'credit card', 'broadband' — only when intent=discovery, else empty string>"
}

Keep replies warm, concise, never more than 2 short sentences. Never invent specific brand names. Never include JSON in the "reply" text.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error("AI gateway error", aiRes.status, errText);
      const status = aiRes.status === 429 || aiRes.status === 402 ? aiRes.status : 500;
      const errorMsg = aiRes.status === 429
        ? "Too many requests — please slow down."
        : aiRes.status === 402
        ? "AI credits exhausted. Please add credits in your workspace."
        : "AI service error";
      return new Response(JSON.stringify({ error: errorMsg }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const raw = aiJson.choices?.[0]?.message?.content ?? "{}";
    let parsed: { intent?: string; reply?: string; search_category?: string } = {};
    try {
      parsed = JSON.parse(raw);
    } catch (_e) {
      parsed = { intent: "chat", reply: String(raw).slice(0, 400), search_category: "" };
    }

    const intent = parsed.intent ?? "chat";
    const reply = parsed.reply ?? "";
    const category = (parsed.search_category ?? "").toLowerCase().trim();

    let offers: Offer[] = [];

    if (intent === "discovery" && category) {
      // Find brands/LOBs whose name or category text matches the keywords.
      const tokens = category.split(/\s+/).filter((t) => t.length > 2);
      const orFilter = tokens
        .flatMap((t) => [`name.ilike.%${t}%`, `category.ilike.%${t}%`])
        .join(",");

      const { data: brands } = await supabase
        .from("brands")
        .select("id,name,category,logo_url,enterprise_id")
        .or(orFilter || "name.ilike.%a%")
        .limit(8);

      const brandList = brands ?? [];
      const brandIds = brandList.map((b) => b.id);
      const entIds = Array.from(new Set(brandList.map((b) => b.enterprise_id)));

      const [{ data: lobs }, { data: ents }] = await Promise.all([
        supabase
          .from("lobs")
          .select("id,name,brand_id,perks,available_channels")
          .in("brand_id", brandIds.length ? brandIds : ["00000000-0000-0000-0000-000000000000"]),
        supabase
          .from("enterprises")
          .select("id,name")
          .in("id", entIds.length ? entIds : ["00000000-0000-0000-0000-000000000000"]),
      ]);

      // Filter out LOBs the user already has consent enabled for.
      let existingLobIds = new Set<string>();
      if (phoneNumber) {
        const { data: consents } = await supabase
          .from("user_consents")
          .select("lob_id,consent_enabled")
          .eq("phone_number", phoneNumber)
          .eq("consent_enabled", true);
        existingLobIds = new Set((consents ?? []).map((c) => c.lob_id));
      }

      const entMap = new Map((ents ?? []).map((e) => [e.id, e.name]));
      const brandMap = new Map(brandList.map((b) => [b.id, b]));

      offers = (lobs ?? [])
        .filter((l) => !existingLobIds.has(l.id))
        .slice(0, 4)
        .map((l) => {
          const b = brandMap.get(l.brand_id)!;
          return {
            lob_id: l.id,
            lob_name: l.name,
            brand_id: b.id,
            brand_name: b.name,
            brand_logo: b.logo_url,
            enterprise_id: b.enterprise_id,
            enterprise_name: entMap.get(b.enterprise_id) ?? "",
            category: b.category,
            perks: l.perks ?? [],
            available_channels: l.available_channels ?? ["SMS"],
            match_reason: `Matches "${category}"`,
          };
        });
    }

    return new Response(
      JSON.stringify({ intent, reply, category, offers }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("agent-chat error", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});