import { useNavigate } from "react-router-dom";
import { MapPin, BookOpen, ChevronRight, Sparkles } from "lucide-react";
import { stories } from "@/data/stories";
import { routes } from "@/data/routes";
import { useProgress } from "@/contexts/ProgressContext";
import StoryCard from "@/components/StoryCard";

const HomePage = () => {
  const navigate = useNavigate();
  const { visitedCount } = useProgress();
  const featured = stories.slice(0, 6);
  const novels = stories.filter((s) => s.category === "novela").slice(0, 6);
  const micro = stories.filter((s) => s.category === "microcuento");

  return (
    <div className="safe-bottom min-h-screen pb-4">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-hero px-5 pb-6 pt-12">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <h1 className="text-2xl font-bold">
            <span className="text-gradient-gold">Santiago</span>{" "}
            <span className="text-foreground">Literario</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Explora la ciudad a través de sus historias
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => navigate("/map")}
              className="flex items-center gap-2 rounded-full bg-gradient-gold px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform active:scale-95"
            >
              <MapPin className="h-4 w-4" />
              Explorar mapa
            </button>
            <button
              onClick={() => navigate("/stories")}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <BookOpen className="h-4 w-4" />
              Historias
            </button>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-card/50 px-3 py-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">
              {visitedCount} de {stories.length} historias exploradas
            </span>
            <div className="ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-gold transition-all"
                style={{ width: `${(visitedCount / stories.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Destacadas */}
      <section className="mt-6 px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Destacadas</h2>
          <button
            onClick={() => navigate("/stories")}
            className="flex items-center text-xs text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="scrollbar-hide -mx-5 mt-3 flex gap-3 overflow-x-auto px-5">
          {featured.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>

      {/* Rutas */}
      <section className="mt-8 px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Rutas Literarias</h2>
          <button
            onClick={() => navigate("/routes")}
            className="flex items-center text-xs text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="mt-3 space-y-3">
          {routes.slice(0, 3).map((route) => (
            <button
              key={route.id}
              onClick={() => navigate(`/routes`)}
              className="flex w-full items-center gap-3 rounded-xl bg-card p-4 shadow-card transition-colors hover:bg-secondary"
            >
              <span className="text-2xl">{route.emoji}</span>
              <div className="flex-1 text-left">
                <h3 className="text-sm font-semibold text-foreground">{route.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {route.duration} · {route.distance} · {route.storyIds.length} historias
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </section>

      {/* Novelas */}
      <section className="mt-8 px-5">
        <h2 className="text-lg font-bold text-foreground">Novelas</h2>
        <div className="scrollbar-hide -mx-5 mt-3 flex gap-3 overflow-x-auto px-5">
          {novels.map((story) => (
            <StoryCard key={story.id} story={story} variant="horizontal" />
          ))}
        </div>
      </section>

      {/* Microcuentos */}
      <section className="mt-8 px-5">
        <h2 className="text-lg font-bold text-foreground">Microcuentos</h2>
        <div className="mt-3 space-y-2">
          {micro.map((story) => (
            <StoryCard key={story.id} story={story} variant="compact" />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
