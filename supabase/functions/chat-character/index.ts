import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { requestGoogleAI } from "../_shared/google-ai.ts";

const BodySchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) })).min(1).max(50),
  character: z.object({ name: z.string().min(1).max(200), storyTitle: z.string().min(1).max(300), author: z.string().max(200), location: z.string().max(300), timePeriod: z.string().max(200).optional(), summary: z.string().max(10000), baseText: z.string().max(15000) }),
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new Response(JSON.stringify({ error: "Los datos enviados no son válidos." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { messages, character } = parsed.data;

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

    const apiMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    const response = await requestGoogleAI({
        messages: apiMessages,
        stream: true,
        max_tokens: 300,
        temperature: 0.8,
    }, Deno.env.get("GOOGLE_AI_API_KEY"));

    if (!response.ok) {
      return new Response(await response.text(), { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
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
