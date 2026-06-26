import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    const body = await req.json();
    const events = Array.isArray(body) ? body : [body];
    const results: { event: string; success: boolean; error?: string }[] = [];

    for (const event of events) {
      const { event_type, phone_number, brand_name, lob_name, channels } = event;

      if (!event_type || !phone_number || !brand_name || !lob_name) {
        results.push({
          event: `${event_type || "unknown"}`,
          success: false,
          error: "Missing required fields: event_type, phone_number, brand_name, lob_name",
        });
        continue;
      }

      // Look up lob_id by joining brands + lobs by name
      const { data: lobRows, error: lobErr } = await supabase
        .from("lobs")
        .select("id, brand_id, brands!inner(name)")
        .eq("name", lob_name)
        .eq("brands.name", brand_name)
        .limit(1);

      const lobId = lobRows?.[0]?.id ?? null;

      // Log the event
      await supabase.from("consent_events").insert({
        event_type,
        phone_number,
        brand_name,
        lob_name,
        channels: channels ?? [],
        lob_id: lobId,
        processed: !!lobId,
        error_message: lobErr?.message || (!lobId ? `LOB not found: ${brand_name} / ${lob_name}` : null),
      });

      if (!lobId) {
        results.push({
          event: event_type,
          success: false,
          error: `LOB not found: ${brand_name} / ${lob_name}`,
        });
        continue;
      }

      // Update user_consents based on event type
      if (event_type === "granted") {
        const now = new Date();
        const validTill = new Date(now.getTime() + 365 * 3 * 24 * 60 * 60 * 1000);
        const fmt = (d: Date) =>
          d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

        const { error: upsertErr } = await supabase
          .from("user_consents")
          .upsert(
            {
              phone_number,
              lob_id: lobId,
              consent_enabled: true,
              consent_date: fmt(now),
              valid_till: fmt(validTill),
              preferred_channels: channels ?? ["SMS"],
            },
            { onConflict: "phone_number,lob_id" }
          );

        if (upsertErr) {
          results.push({ event: event_type, success: false, error: upsertErr.message });
          continue;
        }
      } else if (event_type === "revoked") {
        const { error: revokeErr } = await supabase
          .from("user_consents")
          .update({ consent_enabled: false, preferred_channels: [] })
          .eq("phone_number", phone_number)
          .eq("lob_id", lobId);

        if (revokeErr) {
          results.push({ event: event_type, success: false, error: revokeErr.message });
          continue;
        }
      } else if (event_type === "updated") {
        const { error: updateErr } = await supabase
          .from("user_consents")
          .update({ preferred_channels: channels ?? [] })
          .eq("phone_number", phone_number)
          .eq("lob_id", lobId);

        if (updateErr) {
          results.push({ event: event_type, success: false, error: updateErr.message });
          continue;
        }
      }

      results.push({ event: event_type, success: true });
    }

    return new Response(JSON.stringify({ processed: results.length, results }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
