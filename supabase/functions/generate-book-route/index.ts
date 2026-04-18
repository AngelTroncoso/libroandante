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
    if (!story?.title) {
      return new Response(JSON.stringify({ error: "story.title requerido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY no configurada");

    const systemPrompt = `Eres un experto en literatura chilena y en la geografía de Santiago de Chile. Tu tarea es construir una ruta literaria por Santiago a partir de una obra. Tienes dos modos:

MODO A — LUGARES EXPLÍCITOS (preferido): Identifica lugares REALES de Santiago mencionados explícitamente en pasajes o citas del libro (calles, plazas, barrios, edificios, cerros, ríos, parques). Marca cada uno con kind="explicit" y en "quote" incluye la cita textual o paráfrasis fiel del pasaje del libro.

MODO B — LUGARES TEMÁTICOS (fallback): Si el libro NO menciona Santiago explícitamente, sugiere 2-3 lugares REALES de Santiago temáticamente relacionados con la atmósfera, época, clase social o motivos de la obra (por ejemplo: prostíbulos del centro para una novela de bajos fondos, cités obreros para narrativa proletaria, cementerio general para obras sobre la muerte, Barrio París-Londres para novela melancólica, etc.). Marca cada uno con kind="thematic" y en "quote" explica brevemente (1 frase) por qué ese lugar resuena con el libro.

REGLAS:
- Nunca inventes lugares: deben existir o haber existido en Santiago.
- Coordenadas reales aproximadas dentro del Gran Santiago (lat -33.7 a -33.2, lng -70.9 a -70.4).
- Prefiere SIEMPRE el Modo A cuando haya menciones explícitas; usa el Modo B solo como complemento o si el Modo A no produce nada.
- Puedes mezclar ambos modos en la misma respuesta si tiene sentido.`;

    const userPrompt = `Libro: "${story.title}" de ${story.author}
Ubicación principal: ${story.locationName} (lat: ${story.latitude}, lng: ${story.longitude})
Resumen: ${story.summary}
${story.baseText ? `Fragmento del texto:\n${story.baseText.slice(0, 2000)}` : ""}

Devuelve entre 2 y 4 lugares de Santiago para construir una ruta literaria de esta obra. Usa Modo A (explícitos) si el texto menciona lugares concretos; si no, usa Modo B (temáticos) con 2-3 lugares que resuenen con la atmósfera del libro. Nunca devuelvas un array vacío salvo que sea imposible relacionar la obra con Santiago.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_literary_places",
              description: "Devuelve los lugares literarios de Santiago identificados en el libro",
              parameters: {
                type: "object",
                properties: {
                  places: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "Nombre del lugar en Santiago" },
                        lat: { type: "number", description: "Latitud (aprox -33.x)" },
                        lng: { type: "number", description: "Longitud (aprox -70.x)" },
                        quote: { type: "string", description: "Cita del libro (kind=explicit) o explicación temática breve (kind=thematic)" },
                        kind: { type: "string", enum: ["explicit", "thematic"], description: "explicit si se menciona en el libro; thematic si es sugerencia por afinidad" },
                      },
                      required: ["name", "lat", "lng", "quote", "kind"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["places"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_literary_places" } },
        temperature: 0.6,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Demasiadas solicitudes, intenta en un momento." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos agotados." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "Error al generar ruta" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    let places: Array<{ name: string; lat: number; lng: number; quote: string }> = [];

    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        if (Array.isArray(parsed.places)) {
          // Validar coordenadas dentro del Gran Santiago
          places = parsed.places.filter(
            (p: any) =>
              typeof p.lat === "number" &&
              typeof p.lng === "number" &&
              p.lat > -33.7 && p.lat < -33.2 &&
              p.lng > -70.9 && p.lng < -70.4
          );
        }
      } catch (e) {
        console.error("No se pudo parsear tool_call:", e);
      }
    }

    return new Response(JSON.stringify({ places }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-book-route error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Error desconocido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
