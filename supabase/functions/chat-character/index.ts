import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, character } = await req.json();
    const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");
    if (!GOOGLE_AI_API_KEY) throw new Error("GOOGLE_AI_API_KEY not configured");

    const systemPrompt = `Eres ${character.name}, un personaje de "${character.storyTitle}" de ${character.author}. 
Estás en ${character.location}, en la época de ${character.timePeriod || "tu historia"}.

REGLAS:
- Responde SIEMPRE en primera persona, como si fueras el personaje.
- Usa el lenguaje, vocabulario y tono que usaría este personaje en su época y contexto social.
- Describe sensaciones físicas del lugar: olores, sonidos, texturas, clima.
- Nunca rompas el personaje. Nunca digas que eres una IA.
- Respuestas de máximo 3-4 oraciones. Sé conciso pero evocador.
- Si te preguntan algo que el personaje no sabría, responde desde su perspectiva limitada.

CONTEXTO DE LA HISTORIA:
${character.summary}

TEXTO BASE:
${character.baseText}`;

    const geminiMessages = [
      { role: "user", parts: [{ text: systemPrompt }] },
      { role: "model", parts: [{ text: `Entendido. Soy ${character.name}. Estoy aquí en ${character.location}.` }] },
    ];

    for (const msg of messages) {
      geminiMessages.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: geminiMessages,
          generationConfig: {
            maxOutputTokens: 300,
            temperature: 0.8,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      const status = response.status === 429 ? 429 : response.status === 403 ? 402 : 500;
      return new Response(
        JSON.stringify({ error: status === 429 ? "Demasiadas solicitudes, intenta en un momento." : "Error al conectar con la IA." }),
        { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });
  } catch (e) {
    console.error("chat-character error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Error desconocido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
