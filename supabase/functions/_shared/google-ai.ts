// The OpenAI-compatible Gemini endpoint preserves existing SSE and tool-call shapes.
export async function requestGoogleAI(
  payload: Record<string, unknown>,
  apiKey: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const headers = { "Content-Type": "application/json" };
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Falta configurar la clave de Google AI Studio." }), { status: 503, headers });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetcher("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: { ...headers, Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ ...payload, model: "gemini-3.1-flash-lite" }),
      signal: controller.signal,
    });
    if (response.ok) return response;
    // Consume but never expose or log provider responses: they may contain credential details.
    const rawFailure = await response.json().catch(() => null);
    const failure = Array.isArray(rawFailure) ? rawFailure[0] : rawFailure;
    const invalidKey = failure?.error?.details?.some((detail: { reason?: string }) => detail.reason === "API_KEY_INVALID") || /key/i.test(failure?.error?.message ?? "");
    const status = response.status;
    console.warn("Google AI HTTP status", status);
    const error = invalidKey
      ? "La clave de Google AI Studio no es válida o caducó. Actualízala para activar la IA; no se usarán créditos como respaldo."
      : status === 429
      ? "Google AI Studio alcanzó su cuota disponible. Espera y vuelve a intentarlo; no se activará un servicio de pago."
      : status === 401 || status === 403
      ? "Google no autorizó la solicitud. Revisa la clave y el acceso al modelo en Google AI Studio."
      : status === 402
      ? "Google no tiene cuota disponible para esta solicitud. No se activará un servicio de pago."
      : "Google AI Studio no está disponible en este momento. Vuelve a intentarlo.";
    const providerCode = typeof failure?.error?.status === "string" ? failure.error.status : undefined;
    return new Response(JSON.stringify({ error, providerStatus: status, providerCode }), { status: invalidKey ? 403 : [401, 402, 403, 429].includes(status) ? status : 503, headers });
  } catch {
    return new Response(JSON.stringify({ error: "No se pudo conectar con Google AI Studio. Vuelve a intentarlo." }), { status: 503, headers });
  } finally {
    clearTimeout(timeout);
  }
}
