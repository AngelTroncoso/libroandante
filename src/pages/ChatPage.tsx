import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { getStoryById } from "@/data/stories";
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import BookCover from "@/components/BookCover";
import { Button } from "@/components/ui/button";
import { AudioWaveform } from "@/components/AudioWaveform";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Web Speech API types (not in standard TS lib)
type SRConstructor = new () => any;
const getSpeechRecognition = (): SRConstructor | null => {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
};

const suggestedQuestions = [
  "¿Cómo es tu vida aquí?",
  "¿Qué sientes en este momento?",
  "Cuéntame sobre este lugar",
  "¿Qué esperas del futuro?",
];

const ChatPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const story = getStoryById(id || "");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [activeAudio, setActiveAudio] = useState<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const lastSpokenRef = useRef<string>("");
  const speechSupported = !!getSpeechRecognition();
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (story) {
      setMessages([
        {
          role: "assistant",
          content: `Hola, soy ${story.characterName || "un personaje"} de "${story.title}". Estoy aquí en ${story.locationName}. ¿Qué quieres saber sobre mí o mi historia?`,
        },
      ]);
    }
  }, [story?.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (ttsSupported) window.speechSynthesis.getVoices();
    return () => {
      try { recognitionRef.current?.abort?.(); } catch {}
      audioElRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, []);

  if (!story) return null;

  const speakBrowser = (text: string) => {
    if (!ttsSupported) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "es-CL";
      utter.rate = 0.95;
      const voices = window.speechSynthesis.getVoices();
      const esVoice =
        voices.find((v) => v.lang?.toLowerCase().startsWith("es-cl")) ||
        voices.find((v) => v.lang?.toLowerCase().startsWith("es-")) ||
        voices.find((v) => v.lang?.toLowerCase().startsWith("es"));
      if (esVoice) utter.voice = esVoice;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn("Browser TTS error:", e);
    }
  };

  const stopSpeaking = () => {
    setActiveAudio(null);
    setIsSpeaking(false);
    if (audioUrlRef.current) { URL.revokeObjectURL(audioUrlRef.current); audioUrlRef.current = null; }
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.src = "";
      } catch {}
      audioElRef.current = null;
    }
    if (ttsSupported) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  };

  const speak = async (text: string) => {
    if (!voiceEnabled || !text) return;
    if (lastSpokenRef.current === text) return;
    lastSpokenRef.current = text;
    stopSpeaking();

    // Try ElevenLabs first via edge function
    try {
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/tts-character`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, gender: story.characterGender }),
        }
      );
      if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioElRef.current = audio;
      audioUrlRef.current = url;
      setActiveAudio(audio);
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
      audio.onerror = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
      await audio.play();
    } catch (e) {
      console.warn("ElevenLabs TTS failed, fallback to browser:", e);
      speakBrowser(text);
    }
  };


  const toggleVoice = () => {
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
    }
  };

  const toggleMic = () => {
    if (!speechSupported) {
      toast({
        title: "Micrófono no disponible",
        description: "Tu navegador no soporta reconocimiento de voz. Prueba Chrome o Safari móvil.",
        variant: "destructive",
      });
      return;
    }
    if (isListening) {
      try { recognitionRef.current?.stop(); } catch {}
      return;
    }
    const SR = getSpeechRecognition();
    if (!SR) return;
    stopSpeaking();
    const rec = new SR();
    rec.lang = "es-CL";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += transcript;
        else interim += transcript;
      }
      setInterimText(interim);
    };
    rec.onerror = (e: any) => {
      console.warn("SpeechRecognition error:", e.error);
      if (e.error === "not-allowed") {
        toast({ title: "Permiso denegado", description: "Habilita el micrófono en tu navegador.", variant: "destructive" });
      }
      setIsListening(false);
      setInterimText("");
    };
    rec.onend = () => {
      setIsListening(false);
      setInterimText("");
      const toSend = finalText.trim();
      if (toSend) handleSend(toSend);
    };
    recognitionRef.current = rec;
    setIsListening(true);
    try {
      // Ensure TTS isn't speaking over the mic
      if (ttsSupported) window.speechSynthesis.cancel();
      rec.start();
    } catch (err) {
      console.warn("rec.start failed", err);
      setIsListening(false);
    }
  };


  const handleSend = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: msg };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    // Prepare messages for the API (skip the initial greeting)
    const apiMessages = updatedMessages.slice(1).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-character`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: apiMessages,
            character: {
              name: story.characterName || "Personaje",
              storyTitle: story.title,
              author: story.author,
              location: story.locationName,
              timePeriod: story.timePeriod,
              summary: story.summary,
              baseText: story.baseText,
            },
          }),
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Error de conexión" }));
        throw new Error(err.error || "Error al conectar con la IA");
      }

      // Parse SSE stream from Gemini
      if (!response.body) throw new Error("La respuesta de Google llegó vacía. Intenta de nuevo.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIdx: number;
        while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIdx);
          buffer = buffer.slice(newlineIdx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ") || line.trim() === "") continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const text = parsed.choices?.[0]?.delta?.content;
            if (text) {
              assistantContent += text;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant" && prev.length > 1 && prev[prev.length - 2]?.role === "user") {
                  return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
                }
                return [...prev, { role: "assistant", content: assistantContent }];
              });
            }
          } catch {
            // partial JSON, skip
          }
        }
      }

      // If no content was streamed, add a fallback
      if (!assistantContent) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "No pude responder en este momento. Intenta de nuevo." },
        ]);
      } else {
        speak(assistantContent);
      }
    } catch (e: any) {
      console.error("Chat error:", e);
      toast({
        title: "Error",
        description: e.message || "No se pudo conectar con la IA",
        variant: "destructive",
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Hubo un error al conectar con la IA. Intenta de nuevo." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="mx-auto flex h-[100dvh] max-w-4xl flex-col bg-background md:border-x md:border-border">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-card/95 px-4 py-4 backdrop-blur-lg">
        <Button variant="ghost" onClick={() => navigate(`/story/${story.id}`)} aria-label="Volver" className="rounded-full p-1">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </Button>
        <BookCover story={story} alt="" className="h-12 w-9 rounded-md object-cover" />
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold text-foreground truncate">{story.characterName}</h1>
          <p className="text-[10px] text-muted-foreground truncate">{story.title}</p>
        </div>
        <Button variant="ghost"
          onClick={toggleVoice}
          aria-label={voiceEnabled ? "Silenciar voz del personaje" : "Activar voz del personaje"}
          aria-pressed={voiceEnabled}
          className={`rounded-full p-2 transition-colors ${
            voiceEnabled ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-secondary"
          }`}
        >
          {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6 md:px-8">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed md:max-w-[75%] ${
                msg.role === "user"
                  ? "bg-gradient-gold text-primary-foreground rounded-br-sm"
                  : "border border-border bg-card text-foreground rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-card px-4 py-2.5">
              <div className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        <div ref={scrollRef} />

        {/* Suggested questions */}
        {messages.length <= 1 && !isLoading && (
          <div className="flex flex-wrap gap-2 pt-2">
            {suggestedQuestions.map((q) => (
              <Button variant="ghost"
                key={q}
                onClick={() => handleSend(q)}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-secondary"
              >
                {q}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {(isListening || isSpeaking) && (
          <div className="mb-3 border-b border-border pb-2">
            <div className="flex items-center gap-2 text-xs text-accent"><Volume2 className="h-3 w-3" />{isListening ? "Escuchando" : `${story.characterName} está hablando`}</div>
            <AudioWaveform listening={isListening} audio={activeAudio} />
          </div>
        )}
        {isListening && (
          <div className="mb-2 flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs text-primary">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="truncate">{interimText || "Escuchando..."}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="chat-input" className="sr-only">Mensaje para {story.characterName}</label>
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={isListening ? "Habla ahora..." : `Pregunta a ${story.characterName}...`}
            aria-label={`Mensaje para ${story.characterName}`}
            disabled={isLoading || isListening}
            className="min-w-0 flex-1 rounded-md border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
          />
          {speechSupported && (
            <Button variant="ghost"
              onClick={toggleMic}
              disabled={isLoading}
              aria-label={isListening ? "Detener micrófono" : "Hablar por micrófono"}
              aria-pressed={isListening}
              className={`rounded-full p-2.5 transition-colors disabled:opacity-40 ${
                isListening
                  ? "bg-destructive text-destructive-foreground animate-pulse"
                  : "bg-secondary text-foreground hover:bg-secondary/80"
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          )}
          <Button variant="ghost"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading || isListening}
            aria-label="Enviar mensaje"
            className="rounded-full bg-gradient-gold p-2.5 text-primary-foreground shadow-glow disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </main>
  );
};

export default ChatPage;
