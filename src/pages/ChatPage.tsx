import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { getStoryById } from "@/data/stories";
import { useState, useRef, useEffect } from "react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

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
  const scrollRef = useRef<HTMLDivElement>(null);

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

  if (!story) return null;

  const handleSend = (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", content: msg },
      {
        role: "assistant",
        content: `🔮 El chat con IA estará disponible cuando se conecte Lovable Cloud. Por ahora, imagina que ${story.characterName} te responde desde ${story.locationName}, en la época de ${story.timePeriod || "su historia"}.`,
      },
    ]);
    setInput("");
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur-lg">
        <button onClick={() => navigate(-1)} className="rounded-full p-1">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <img src={story.coverImage} alt="" className="h-9 w-9 rounded-full object-cover" />
        <div>
          <h1 className="text-sm font-bold text-foreground">{story.characterName}</h1>
          <p className="text-[10px] text-muted-foreground">{story.title}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-gradient-gold text-primary-foreground rounded-br-sm"
                  : "bg-card text-foreground rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={scrollRef} />

        {/* Suggested questions */}
        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-secondary"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border bg-card p-3 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={`Pregunta a ${story.characterName}...`}
            className="flex-1 rounded-full border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="rounded-full bg-gradient-gold p-2.5 text-primary-foreground shadow-glow disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
