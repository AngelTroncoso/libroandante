## Objetivo
Hacer que la voz de ElevenLabs cambie según si el personaje es hombre o mujer (con opción "neutro" como respaldo).

## Cambios

### 1. `src/types/index.ts`
Añadir campo opcional `gender?: "female" | "male" | "neutral"` a `Story`.

### 2. `src/data/stories.ts`
Etiquetar cada historia con `gender` según el personaje (ej. La Manuela y Clara → `female`; Aniceto, Andrés, Pablo, Altazor, El poeta → `male`, etc.). Donde sea ambiguo, usar `neutral`.

### 3. `src/pages/ChatPage.tsx`
Al llamar al edge function `tts-character`, enviar `gender: story.gender` en el body (junto al `text`).

### 4. `supabase/functions/tts-character/index.ts`
- Mapear `gender` a un `voiceId` de ElevenLabs:
  - `female` → `EXAVITQu4vr4xnSDxMaL` (Sarah)
  - `male` → `JBFqnCBsd6RMkjVDRZzb` (George) — voz adulta cálida en español
  - `neutral` / default → mantener Sarah
- Si el cliente envía `voiceId` explícito, este prevalece sobre el mapeo por género.

## Notas técnicas
- No requiere migraciones ni nuevas secrets (ya existe `ELEVENLABS_API_KEY`).
- El fallback a TTS del navegador sigue activo si ElevenLabs falla.
- Cambios mínimos, solo presentación/voz; no se toca la lógica del chat ni del streaming.
