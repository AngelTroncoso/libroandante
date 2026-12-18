import { describe, it, expect, vi } from "vitest";
import { requestGoogleAI } from "../../supabase/functions/_shared/google-ai";

describe("Google AI Studio sin respaldo de pago", () => {
  it("una cuota agotada hace una sola solicitud a Google y devuelve un aviso para esperar", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("quota exhausted", { status: 429 }));
    const response = await requestGoogleAI({ messages: [] }, "test-only-key", fetcher);
    expect(response.status).toBe(429);
    expect((await response.json()).error).toContain("no se activará un servicio de pago");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
  });
  it("sin clave no solicita a Google ni a otro proveedor", async () => {
    const fetcher = vi.fn<typeof fetch>();
    const response = await requestGoogleAI({}, undefined, fetcher);
    expect(response.status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("conserva mensajes, streaming y herramientas y no coloca la clave en el cuerpo", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("data: [DONE]\n\n"));
    const payload = { messages: [{ role: "user", content: "Hola Clara" }], stream: true, tools: [{ type: "function" }] };
    const response = await requestGoogleAI(payload, "test-only-key", fetcher);
    expect(await response.text()).toBe("data: [DONE]\n\n");
    const options = fetcher.mock.calls[0][1];
    expect(JSON.parse(String(options?.body))).toEqual({ ...payload, model: "gemini-3.1-flash-lite" });
    expect(String(options?.body)).not.toContain("test-only-key");
  });
});
