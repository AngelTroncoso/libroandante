

# Plan: Integrar IA con tu clave de Google AI Studio

## Resumen

Tu clave API de Google AI Studio se almacenará como secreto seguro en Lovable Cloud. Se crearán 3 edge functions (backend) que usan esa clave para llamar a la API de Gemini. El frontend nunca verá la clave.

## Paso 1: Almacenar tu clave API de forma segura

- Usaré la herramienta `add_secret` para pedirte tu clave de Google AI Studio (nombre: `GOOGLE_AI_API_KEY`)
- La clave queda encriptada en Lovable Cloud, accesible solo desde edge functions

## Paso 2: Crear Edge Function `chat-character`

**Archivo:** `supabase/functions/chat-character/index.ts`

- Recibe mensajes + contexto de la historia (personaje, ubicación, época, resumen)
- System prompt que hace al modelo actuar como el personaje literario (usando los prompts que definimos antes)
- Llama a `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`
- Streaming SSE para respuestas token-by-token
- Manejo de errores (rate limit, clave inválida)

## Paso 3: Crear Edge Function `expand-story`

**Archivo:** `supabase/functions/expand-story/index.ts`

- Recibe texto base + metadata de la historia
- System prompt para expandir narrativa con detalles sensoriales y ambientación en Santiago
- Retorna texto expandido (sin streaming)

## Paso 4: Crear Edge Function `generate-route-description`

**Archivo:** `supabase/functions/generate-route-description/index.ts`

- Recibe las historias de una ruta
- Genera narrativa conectora describiendo el recorrido y conexiones literarias

## Paso 5: Actualizar `ChatPage.tsx`

- Reemplazar respuestas mock por streaming real desde `chat-character`
- Indicador "escribiendo..." mientras llega la respuesta
- Manejo de errores con toasts

## Paso 6: Actualizar `StoryDetailPage.tsx`

- Botón "Expandir con IA" llama a `expand-story`
- Muestra texto expandido con animación
- Estado de carga mientras se genera

## Paso 7: Actualizar `RoutesPage.tsx`

- Botón "Generar descripción" por ruta
- Muestra narrativa IA debajo de cada ruta

## Detalles Técnicos

| Archivo | Acción |
|---------|--------|
| `supabase/functions/chat-character/index.ts` | Crear |
| `supabase/functions/expand-story/index.ts` | Crear |
| `supabase/functions/generate-route-description/index.ts` | Crear |
| `src/pages/ChatPage.tsx` | Modificar |
| `src/pages/StoryDetailPage.tsx` | Modificar |
| `src/pages/RoutesPage.tsx` | Modificar |

- **Modelo**: Gemini 2.0 Flash (rápido y económico)
- **API**: Google AI Studio REST API directa con tu clave
- **Auth**: `GOOGLE_AI_API_KEY` almacenada como secreto seguro
- **Streaming**: SSE para el chat, invocación simple para expansión y rutas

