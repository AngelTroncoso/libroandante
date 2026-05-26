import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Default Spanish-capable voice (Sarah, female). Multilingual v2 handles es-CL well.
const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
const FEMALE_VOICE_ID = "EXAVITQu4vr4xnSDxMaL"; // Sarah
const MALE_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { text, voiceId, gender } = await req.json();

    if (!text || typeof text !== "string") {
      return new Response(JSON.stringify({ error: "Missing text" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Trim oversized inputs to keep latency/cost reasonable
    const safeText = text.trim().slice(0, 2000);
    const voiceByGender =
      gender === "male" ? MALE_VOICE_ID :
      gender === "female" ? FEMALE_VOICE_ID :
      DEFAULT_VOICE_ID;
    const vId = (typeof voiceId === "string" && voiceId.trim()) || voiceByGender;

    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      return new Response(
        JSON.stringify({ error: "ELEVENLABS_API_KEY no está configurada" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${vId}/stream?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: safeText,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.8,
            style: 0.35,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok || !response.body) {
      const errText = await response.text().catch(() => "");
      console.error("ElevenLabs TTS error:", response.status, errText);
      const msg =
        response.status === 401
          ? "Clave de ElevenLabs inválida."
          : response.status === 429
          ? "Límite de ElevenLabs alcanzado, intenta más tarde."
          : "No se pudo generar la voz.";
      return new Response(JSON.stringify({ error: msg }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-cache",
      },
    });
  } catch (e) {
    console.error("tts-character error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Error desconocido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
