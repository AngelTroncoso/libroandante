import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { route, stories } = await req.json();
    const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");
    if (!GOOGLE_AI_API_KEY) throw new Error("GOOGLE_AI_API_KEY not configured");

    const storiesDesc = stories
      .map((s: any, i: number) => `${i + 1}. "${s.title}" de ${s.author} — ${s.locationName} (${s.timePeriod || "s/f"}): ${s.summary}`)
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

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 400, temperature: 0.85 },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Error al generar descripción" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No se pudo generar la descripción.";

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
