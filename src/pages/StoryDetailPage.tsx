import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, BookOpen, MessageCircle, Volume2, Sparkles, Check } from "lucide-react";
import { getStoryById } from "@/data/stories";
import { useProgress } from "@/contexts/ProgressContext";
import { useState, useEffect } from "react";

const StoryDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const story = getStoryById(id || "");
  const { markVisited, markCompleted, isVisited, isCompleted } = useProgress();
  const [showExpanded, setShowExpanded] = useState(false);

  useEffect(() => {
    if (story) markVisited(story.id);
  }, [story?.id]);

  if (!story) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Historia no encontrada</p>
      </div>
    );
  }

  const completed = isCompleted(story.id);

  return (
    <div className="min-h-screen pb-8">
      {/* Hero image */}
      <div className="relative h-64">
        <img src={story.coverImage} alt={story.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 top-4 rounded-full bg-card/80 p-2 backdrop-blur-sm"
        >
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <div className="absolute bottom-4 left-5 right-5">
          <span className="rounded-full bg-primary/90 px-2.5 py-1 text-xs font-bold text-primary-foreground">
            {story.category === "novela" ? "Novela" : "Microcuento"}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-foreground">{story.title}</h1>
          <p className="text-sm text-primary">{story.author}</p>
          <div className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="text-xs">{story.locationName}</span>
            {story.timePeriod && (
              <>
                <span className="mx-1">·</span>
                <span className="text-xs">{story.timePeriod}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-5">
        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => navigate(`/chat/${story.id}`)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-gold py-3 text-sm font-semibold text-primary-foreground shadow-glow"
          >
            <MessageCircle className="h-4 w-4" />
            Hablar con {story.characterName || "personaje"}
          </button>
          <button className="rounded-xl border border-border bg-card p-3">
            <Volume2 className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Summary */}
        <section className="mt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            Resumen
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{story.summary}</p>
        </section>

        {/* Base text */}
        <section className="mt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            Historia
          </h2>
          <div className="mt-2 rounded-xl bg-card p-4">
            <p className="text-sm leading-relaxed text-foreground/90">{story.baseText}</p>
          </div>
        </section>

        {/* Expand with AI placeholder */}
        <button
          onClick={() => setShowExpanded(!showExpanded)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
        >
          <Sparkles className="h-4 w-4" />
          {showExpanded ? "Ocultar expansión IA" : "Expandir con IA"}
        </button>

        {showExpanded && (
          <div className="mt-3 animate-fade-in rounded-xl border border-primary/20 bg-card p-4">
            <p className="text-xs text-muted-foreground italic">
              🔮 La expansión con IA estará disponible cuando se conecte Lovable Cloud con el servicio de IA.
              Aquí se generará una versión extendida de la historia con más detalles sensoriales y ambientación.
            </p>
          </div>
        )}

        {/* Mark as completed */}
        {!completed ? (
          <button
            onClick={() => markCompleted(story.id)}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80"
          >
            <Check className="h-4 w-4" />
            Marcar como completada
          </button>
        ) : (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-primary/10 py-3 text-sm font-medium text-primary">
            <Check className="h-4 w-4" />
            Historia completada ✨
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryDetailPage;
