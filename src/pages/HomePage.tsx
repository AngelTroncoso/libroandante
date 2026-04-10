import { useNavigate } from "react-router-dom";
import { MapPin, BookOpen, ChevronRight, Sparkles, Clock, Route as RouteIcon } from "lucide-react";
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
      {/* Hero - Asymmetric */}
      <div className="relative overflow-hidden bg-gradient-hero px-5 pb-8 pt-12">
        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-accent/8 blur-3xl" />
        <div className="relative flex items-end gap-5">
          {/* Left text */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold leading-tight">
              <span className="text-gradient-gold">Santiago</span>
              <br />
              <span className="text-foreground">Literario</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Explora la ciudad a través<br />de sus historias
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => navigate("/map")}
                className="flex items-center gap-2 rounded-full bg-gradient-gold px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform active:scale-95"
              >
                <MapPin className="h-4 w-4" />
                Mapa
              </button>
              <button
                onClick={() => navigate("/stories")}
                className="flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-2.5 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-secondary"
              >
                <BookOpen className="h-4 w-4" />
                Historias
              </button>
            </div>
          </div>
          {/* Right - stacked preview images */}
          <div className="relative h-36 w-28 shrink-0">
            <img
              src={stories[0]?.coverImage}
              alt={stories[0]?.title}
              className="absolute right-0 top-0 h-24 w-20 rounded-lg object-cover shadow-card ring-1 ring-border/30"
              style={{ transform: "rotate(6deg)" }}
            />
            <img
              src={stories[1]?.coverImage}
              alt={stories[1]?.title}
              className="absolute bottom-0 left-0 h-24 w-20 rounded-lg object-cover shadow-card ring-1 ring-border/30"
              style={{ transform: "rotate(-4deg)" }}
            />
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-card/40 px-4 py-3 backdrop-blur-sm">
          <Sparkles className="h-4 w-4 shrink-0 text-primary" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">Progreso</span>
              <span className="text-xs text-muted-foreground">
                {visitedCount}/{stories.length}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-gold transition-all"
                style={{ width: `${(visitedCount / stories.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Destacadas - asymmetric grid */}
      <section className="mt-6 px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Destacadas</h2>
          <button
            onClick={() => navigate("/stories")}
            className="flex items-center text-xs font-medium text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        {/* Asymmetric: 1 large + 2 small stacked */}
        <div className="mt-3 grid grid-cols-5 gap-3">
          {/* Large card */}
          <button
            onClick={() => navigate(`/story/${featured[0]?.id}`)}
            className="group col-span-3 overflow-hidden rounded-xl bg-card shadow-card transition-transform active:scale-[0.98]"
          >
            <div className="relative">
              <img
                src={featured[0]?.coverImage}
                alt={featured[0]?.title}
                className="h-44 w-full object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <span className="inline-block rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {featured[0]?.category === "novela" ? "Novela" : "Microcuento"}
                </span>
                <h3 className="mt-1 text-sm font-bold text-foreground">{featured[0]?.title}</h3>
                <p className="text-xs text-muted-foreground">{featured[0]?.author}</p>
              </div>
            </div>
          </button>
          {/* Two stacked small */}
          <div className="col-span-2 flex flex-col gap-3">
            {featured.slice(1, 3).map((story) => (
              <button
                key={story.id}
                onClick={() => navigate(`/story/${story.id}`)}
                className="group flex-1 overflow-hidden rounded-xl bg-card shadow-card transition-transform active:scale-[0.98]"
              >
                <div className="relative h-full">
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="inline-block rounded-full bg-primary/90 px-1.5 py-0.5 text-[9px] font-bold text-primary-foreground">
                      {story.category === "novela" ? "Novela" : "Micro"}
                    </span>
                    <h3 className="mt-0.5 line-clamp-1 text-xs font-bold text-foreground">{story.title}</h3>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        {/* Horizontal scroll for the rest */}
        <div className="scrollbar-hide -mx-5 mt-3 flex gap-3 overflow-x-auto px-5">
          {featured.slice(3).map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>

      {/* Rutas Literarias */}
      <section className="mt-8 px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Rutas Literarias</h2>
          <button
            onClick={() => navigate("/routes")}
            className="flex items-center text-xs font-medium text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="scrollbar-hide -mx-5 mt-3 flex gap-3 overflow-x-auto px-5">
          {routes.slice(0, 4).map((route) => (
            <button
              key={route.id}
              onClick={() => navigate(`/routes`)}
              className="flex min-w-[220px] flex-col gap-2 rounded-xl border border-border/50 bg-card p-4 shadow-card transition-colors hover:bg-secondary"
            >
              <span className="text-3xl">{route.emoji}</span>
              <h3 className="text-sm font-semibold text-foreground">{route.title}</h3>
              <div className="flex items-center gap-3 text-muted-foreground">
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="h-3 w-3" /> {route.duration}
                </span>
                <span className="text-[11px]">{route.distance}</span>
              </div>
              <span className="mt-auto text-[11px] text-primary">{route.storyIds.length} historias →</span>
            </button>
          ))}
        </div>
      </section>

      {/* Novelas - horizontal */}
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
