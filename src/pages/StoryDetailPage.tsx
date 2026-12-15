import { useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, MapPin, BookOpen, MessageCircle, Volume2, Sparkles, Check, Loader2, Route as RouteIcon } from "lucide-react";
import { getStoryById } from "@/data/stories";
import { useProgress } from "@/contexts/ProgressContext";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { functionErrorMessage } from "@/lib/function-errors";
import BookCover from "@/components/BookCover";

const StoryDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const story = getStoryById(id || "");
  const { markVisited, markCompleted, isVisited, isCompleted } = useProgress();
  const [showExpanded, setShowExpanded] = useState(false);
  const [expandedText, setExpandedText] = useState("");
  const [isExpanding, setIsExpanding] = useState(false);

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

  const handleExpand = async () => {
    if (expandedText) {
      setShowExpanded(!showExpanded);
      return;
    }

    setShowExpanded(true);
    setIsExpanding(true);

    try {
      const response = await supabase.functions.invoke("expand-story", {
        body: {
          story: {
            title: story.title,
            author: story.author,
            location: story.locationName,
            timePeriod: story.timePeriod,
            characterName: story.characterName,
            baseText: story.baseText,
            summary: story.summary,
          },
        },
      });

      if (response.error) throw new Error(await functionErrorMessage(response.error, "No se pudo generar la expansión. Intenta de nuevo."));

      setExpandedText(response.data.expanded);
    } catch (e: any) {
      console.error("Expand error:", e);
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo generar la expansión. Intenta de nuevo.",
        variant: "destructive",
      });
      setShowExpanded(false);
    } finally {
      setIsExpanding(false);
    }
  };

  return (
    <main className="min-h-screen pb-8">
      <Helmet>
        <title>{`${story.title} — ${story.author} · Santiago Literario`}</title>
        <meta name="description" content={story.summary.slice(0, 155)} />
        <link rel="canonical" href={`https://libroandante.lovable.app/story/${story.id}`} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${story.title} — ${story.author}`} />
        <meta property="og:description" content={story.summary.slice(0, 155)} />
        <meta property="og:url" content={`https://libroandante.lovable.app/story/${story.id}`} />
        <meta property="og:image" content={story.coverImage} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: story.title,
          author: { "@type": "Person", name: story.author },
          description: story.summary,
          image: story.coverImage,
          inLanguage: "es",
          contentLocation: { "@type": "Place", name: story.locationName },
        })}</script>
      </Helmet>
      {/* Hero image */}
      <div className="relative h-64">
        <BookCover story={story} loading="eager" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <button
          onClick={() => {
            if (window.history.length > 1) navigate(-1);
            else navigate("/");
          }}
          aria-label="Volver al inicio"
          className="absolute left-4 top-4 rounded-full bg-card/80 p-2 backdrop-blur-sm transition-transform active:scale-95 hover:bg-card"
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
          <button aria-label="Reproducir audio de la historia" className="rounded-xl border border-border bg-card p-3">
            <Volume2 className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        <button
          onClick={() => navigate("/map", { state: { autoRouteStoryId: story.id } })}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-card py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
        >
          <RouteIcon className="h-4 w-4" />
          Explorar ruta literaria en el mapa
        </button>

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

        {/* Expand with AI */}
        <button
          onClick={handleExpand}
          disabled={isExpanding}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
        >
          {isExpanding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {isExpanding ? "Generando..." : showExpanded ? "Ocultar expansión IA" : "Expandir con IA"}
        </button>

        {showExpanded && (
          <div className="mt-3 animate-fade-in rounded-xl border border-primary/20 bg-card p-4">
            {isExpanding ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Generando expansión literaria...
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line">{expandedText}</p>
            )}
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
    </main>
  );
};

export default StoryDetailPage;
