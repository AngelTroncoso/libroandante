import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { story } = await req.json();
    const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");
    if (!GOOGLE_AI_API_KEY) throw new Error("GOOGLE_AI_API_KEY not configured");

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

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.9 },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Error al generar expansión" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No se pudo generar la expansión.";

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
