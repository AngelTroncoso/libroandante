import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { MapPin, BookOpen, ChevronRight, Sparkles, Clock } from "lucide-react";
import { stories } from "@/data/stories";
import { routes } from "@/data/routes";
import { useProgress } from "@/contexts/ProgressContext";

const HomePage = () => {
  const navigate = useNavigate();
  const { visitedCount } = useProgress();
  const featured = stories.slice(0, 8);
  const novels = stories.filter((s) => s.category === "novela").slice(0, 6);
  const micro = stories.filter((s) => s.category === "microcuento");

  return (
    <main className="safe-bottom min-h-screen">
      <Helmet>
        <title>Santiago Literario — Explora la ciudad a través de sus historias</title>
        <meta name="description" content="Descubre Santiago de Chile a través de novelas, microcuentos y rutas literarias geolocalizadas en un mapa interactivo." />
        <link rel="canonical" href="https://libroandante.lovable.app/" />
        <meta property="og:title" content="Santiago Literario — Explora la ciudad a través de sus historias" />
        <meta property="og:description" content="Descubre Santiago de Chile a través de novelas, microcuentos y rutas literarias geolocalizadas." />
        <meta property="og:url" content="https://libroandante.lovable.app/" />
      </Helmet>
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-hero px-5 pb-6 pt-12">
        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-accent/8 blur-3xl" />
        <div className="relative">
          <h1 className="text-3xl font-bold leading-tight">
            <span className="text-gradient-gold">Santiago Literario</span>
            <span className="mt-1 block text-base font-medium text-foreground">
              Explora la ciudad a través de sus historias
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Explora la ciudad a través de sus historias
          </p>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => navigate("/map")}
              className="flex items-center gap-2 rounded-full bg-gradient-gold px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform active:scale-95"
            >
              <MapPin className="h-4 w-4" />
              Explorar mapa
            </button>
            <button
              onClick={() => navigate("/stories")}
              className="flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-2.5 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-secondary"
            >
              <BookOpen className="h-4 w-4" />
              Historias
            </button>
          </div>
          {/* Progress */}
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-card/40 px-4 py-2.5 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 shrink-0 text-primary" />
            <span className="text-xs text-muted-foreground">
              {visitedCount} de {stories.length} exploradas
            </span>
            <div className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-gold transition-all"
                style={{ width: `${(visitedCount / stories.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Destacadas - uniform horizontal scroll */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-5">
          <h2 className="text-lg font-bold text-foreground">Destacadas</h2>
          <button
            onClick={() => navigate("/stories")}
            className="flex items-center text-xs font-medium text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="scrollbar-hide mt-3 flex gap-3 overflow-x-auto px-5">
          {featured.map((story) => (
            <button
              key={story.id}
              onClick={() => navigate(`/story/${story.id}`)}
              className="group w-40 shrink-0 overflow-hidden rounded-xl bg-card shadow-card transition-transform active:scale-[0.97]"
            >
              <div className="relative aspect-[3/4]">
                <img
                  src={story.coverImage}
                  alt={story.title}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-2.5">
                  <span className="inline-block rounded-full bg-primary/90 px-2 py-0.5 text-[9px] font-bold text-primary-foreground">
                    {story.category === "novela" ? "Novela" : "Microcuento"}
                  </span>
                  <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-tight text-foreground">
                    {story.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{story.author}</p>
                  <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-2.5 w-2.5" />
                    <span className="line-clamp-1 text-[9px]">{story.locationName}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Rutas Literarias - horizontal cards */}
      <section className="mt-8">
        <div className="flex items-center justify-between px-5">
          <h2 className="text-lg font-bold text-foreground">Rutas Literarias</h2>
          <button
            onClick={() => navigate("/routes")}
            className="flex items-center text-xs font-medium text-primary"
          >
            Ver todas <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="scrollbar-hide mt-3 flex gap-3 overflow-x-auto px-5">
          {routes.map((route) => (
            <button
              key={route.id}
              onClick={() => navigate(`/routes`)}
              className="flex min-w-[200px] shrink-0 flex-col rounded-xl border border-border/40 bg-card p-4 shadow-card transition-colors hover:bg-secondary"
            >
              <span className="text-2xl">{route.emoji}</span>
              <h3 className="mt-2 text-sm font-semibold text-foreground">{route.title}</h3>
              <div className="mt-1 flex items-center gap-2 text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span className="text-[11px]">{route.duration} · {route.distance}</span>
              </div>
              <span className="mt-2 text-[11px] font-medium text-primary">
                {route.storyIds.length} historias →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Novelas - horizontal */}
      <section className="mt-8">
        <div className="px-5">
          <h2 className="text-lg font-bold text-foreground">Novelas</h2>
        </div>
        <div className="scrollbar-hide mt-3 flex gap-3 overflow-x-auto px-5">
          {novels.map((story) => (
            <button
              key={story.id}
              onClick={() => navigate(`/story/${story.id}`)}
              className="flex min-w-[260px] shrink-0 gap-3 rounded-xl bg-card p-3 shadow-card transition-transform active:scale-[0.98]"
            >
              <img
                src={story.coverImage}
                alt={story.title}
                className="h-20 w-16 rounded-lg object-cover"
              />
              <div className="flex flex-1 flex-col justify-center text-left">
                <span className="text-[10px] font-semibold text-primary">{story.author}</span>
                <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-foreground">{story.title}</h3>
                <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span className="line-clamp-1 text-[10px]">{story.locationName}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Microcuentos */}
      <section className="mt-8 px-5 pb-4">
        <h2 className="text-lg font-bold text-foreground">Microcuentos</h2>
        <div className="mt-3 space-y-2">
          {micro.map((story) => (
            <button
              key={story.id}
              onClick={() => navigate(`/story/${story.id}`)}
              className="flex w-full items-center gap-3 rounded-xl bg-card p-3 text-left transition-colors hover:bg-secondary"
            >
              <img
                src={story.coverImage}
                alt={story.title}
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-foreground">{story.title}</h3>
                <span className="text-xs text-muted-foreground">{story.author}</span>
              </div>
              <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
