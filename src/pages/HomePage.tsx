import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { MapPin, BookOpen, ChevronRight, Sparkles, Clock } from "lucide-react";
import { stories } from "@/data/stories";
import { routes } from "@/data/routes";
import { useProgress } from "@/contexts/ProgressContext";
import BookCover from "@/components/BookCover";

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
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-accent/8 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-12 md:px-8">
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            <span className="text-gradient-gold">Santiago Literario</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
            Explora la ciudad a través de sus historias.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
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
          <div className="mt-5 inline-flex max-w-sm items-center gap-3 rounded-xl bg-card/40 px-4 py-2.5 backdrop-blur-sm">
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
      </section>

      <div className="mx-auto max-w-7xl">
        {/* Rutas Literarias */}
        <section className="mt-10">
          <div className="flex items-center justify-between px-5 md:px-8">
            <h2 className="text-lg font-bold text-foreground md:text-xl">Rutas Literarias</h2>
            <button
              onClick={() => navigate("/routes")}
              className="flex items-center text-xs font-medium text-primary hover:underline"
            >
              Ver todas <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="scrollbar-hide mt-4 flex gap-3 overflow-x-auto px-5 pb-2 md:hidden">
            {routes.map((route) => (
              <RouteCard key={route.id} route={route} onClick={() => navigate("/routes")} />
            ))}
          </div>
          <div className="mt-4 hidden gap-3 px-8 md:grid md:grid-cols-5">
            {routes.map((route) => (
              <RouteCard key={route.id} route={route} onClick={() => navigate("/routes")} />
            ))}
          </div>
        </section>

        {/* Destacadas */}
        <section className="mt-10">
          <div className="flex items-center justify-between px-5 md:px-8">
            <h2 className="text-lg font-bold text-foreground md:text-xl">Destacadas</h2>
            <button
              onClick={() => navigate("/stories")}
              className="flex items-center text-xs font-medium text-primary hover:underline"
            >
              Ver todas <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="scrollbar-hide mt-4 flex gap-4 overflow-x-auto px-5 pb-2 md:px-8">
            {featured.map((story) => (
              <button
                key={story.id}
                onClick={() => navigate(`/story/${story.id}`)}
                className="group w-40 shrink-0 text-left transition-transform active:scale-[0.97] md:w-44"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-card shadow-card">
                  <BookCover
                    story={story}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
                </div>
                <div className="mt-2 px-0.5">
                  <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{story.title}</h3>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {story.author} · {story.category === "novela" ? "Novela" : "Microcuento"}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Novelas */}
        <section className="mt-10">
          <div className="px-5 md:px-8">
            <h2 className="text-lg font-bold text-foreground md:text-xl">Novelas</h2>
          </div>
          <div className="scrollbar-hide mt-4 flex gap-3 overflow-x-auto px-5 pb-2 md:px-8">
            {novels.map((story) => (
              <button
                key={story.id}
                onClick={() => navigate(`/story/${story.id}`)}
                className="flex w-[280px] shrink-0 gap-3 rounded-xl bg-card p-3 shadow-card transition-colors hover:bg-secondary"
              >
                <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-md">
                  <BookCover story={story} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col justify-center text-left">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {story.author}
                  </span>
                  <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-foreground">{story.title}</h3>
                  <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span className="line-clamp-1 text-[11px]">{story.locationName}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Microcuentos */}
        <section className="mt-10 px-5 pb-6 md:px-8">
          <h2 className="text-lg font-bold text-foreground md:text-xl">Microcuentos</h2>
          <div className="mt-4 max-w-3xl divide-y divide-border/40 rounded-xl bg-card/50">
            {micro.map((story) => (
              <button
                key={story.id}
                onClick={() => navigate(`/story/${story.id}`)}
                className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-secondary/60"
              >
                <div className="aspect-[2/3] w-10 shrink-0 overflow-hidden rounded">
                  <BookCover story={story} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-foreground">{story.title}</h3>
                  <span className="text-xs text-muted-foreground">{story.author}</span>
                </div>
                <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

interface RouteCardProps {
  route: (typeof routes)[number];
  onClick: () => void;
}

const RouteCard = ({ route, onClick }: RouteCardProps) => (
  <button
    onClick={onClick}
    className="flex min-w-[200px] shrink-0 flex-col rounded-xl border border-border/40 bg-card p-4 text-left shadow-card transition-colors hover:bg-secondary md:min-w-0"
  >
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xl">
      {route.emoji}
    </span>
    <h3 className="mt-3 text-sm font-semibold text-foreground">{route.title}</h3>
    <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
      <Clock className="h-3 w-3" />
      <span className="text-[11px]">{route.duration} · {route.distance}</span>
    </div>
    <span className="mt-2 text-[11px] font-medium text-primary">
      {route.storyIds.length} historias →
    </span>
  </button>
);

export default HomePage;
