import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { requestGoogleAI } from "../_shared/google-ai.ts";

const BodySchema = z.object({ route: z.object({ title: z.string().min(1).max(300), distance: z.string().max(100), duration: z.string().max(100) }), stories: z.array(z.object({ title: z.string().min(1).max(300), author: z.string().max(200), locationName: z.string().max(300), timePeriod: z.string().max(200).optional(), summary: z.string().max(10000) })).min(1).max(30) });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new Response(JSON.stringify({ error: "Los datos enviados no son válidos." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { route, stories } = parsed.data;

    const storiesDesc = stories
      .map((s, i) => `${i + 1}. "${s.title}" de ${s.author} — ${s.locationName} (${s.timePeriod || "s/f"}): ${s.summary}`)
      .join("\n");

    const prompt = `Eres un guía literario experto en Santiago de Chile. Genera una narrativa conectora para la ruta "${route.title}" (${route.distance}, ${route.duration}).

PARADAS:
${storiesDesc}

REGLAS:
- Describe el recorrido como si caminaras por Santiago, conectando cada parada.
- Incluye detalles del ambiente urbano entre paradas (calles, árboles, edificios, sonidos de la ciudad).
- Conecta temáticamente las obras literarias entre sí.
- Tono evocador pero accesible, como un guía apasionado.
- Máximo 200 palabras.
- Escribe directamente la narrativa, sin títulos.`;

    const response = await requestGoogleAI({
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
        temperature: 0.85,
    }, Deno.env.get("GOOGLE_AI_API_KEY"));

    if (!response.ok) {
      return new Response(await response.text(), { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "No se pudo generar la descripción.";

    return new Response(JSON.stringify({ description: text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-route error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Error desconocido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
