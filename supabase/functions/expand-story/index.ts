import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { requestGoogleAI } from "../_shared/google-ai.ts";

const BodySchema = z.object({ story: z.object({ title: z.string().min(1).max(300), author: z.string().max(200), location: z.string().max(300), timePeriod: z.string().max(200).optional(), characterName: z.string().max(200).optional(), baseText: z.string().min(1).max(15000) }) });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new Response(JSON.stringify({ error: "Los datos enviados no son válidos." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { story } = parsed.data;

    const prompt = `Eres un escritor literario chileno. Expande el siguiente texto narrativo ambientado en ${story.location}, Santiago de Chile, en la época de ${story.timePeriod || "la historia"}.

REGLAS:
- Mantén el estilo y tono del autor original (${story.author}).
- Agrega detalles sensoriales: olores, sonidos, texturas, colores, clima de Santiago.
- Incluye referencias a calles, barrios o landmarks reales de Santiago.
- Máximo 2 párrafos adicionales (150-200 palabras).
- No repitas el texto original, solo expande desde donde termina.

TEXTO ORIGINAL:
"${story.baseText}"

CONTEXTO:
- Título: ${story.title}
- Personaje: ${story.characterName}
- Ubicación: ${story.location}

Escribe la expansión directamente, sin títulos ni explicaciones:`;

    const response = await requestGoogleAI({
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
        temperature: 0.9,
    }, Deno.env.get("GOOGLE_AI_API_KEY"));

    if (!response.ok) {
      return new Response(await response.text(), { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "No se pudo generar la expansión.";

    return new Response(JSON.stringify({ expanded: text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("expand-story error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Error desconocido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
