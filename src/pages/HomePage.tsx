import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { MapPin, BookOpen, ArrowUpRight, ArrowRight, Compass, Clock, MessageCircle } from "lucide-react";
import { stories } from "@/data/stories";
import { routes } from "@/data/routes";
import { useProgress } from "@/contexts/ProgressContext";
import BookCover from "@/components/BookCover";
import { Button } from "@/components/ui/button";

const HomePage = () => {
  const navigate = useNavigate();
  const { visitedCount } = useProgress();
  const featured = stories.slice(0, 8);
  const novels = stories.filter((s) => s.category === "novela").slice(0, 6);
  const micro = stories.filter((s) => s.category === "microcuento");

  const shelf = (title: string, items: typeof stories) => (
    <section className="library-section">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Button variant="link" size="sm" onClick={() => navigate("/stories")} className="px-0 text-xs">
          Ver todas <ArrowRight />
        </Button>
      </div>
      <div className="scrollbar-hide -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3 md:-mx-0 md:px-0">
        {items.map((story) => (
          <Button key={story.id} variant="ghost" onClick={() => navigate(`/story/${story.id}`)}
            className="group h-auto w-36 shrink-0 snap-start flex-col items-stretch justify-start gap-0 whitespace-normal p-0 text-left hover:bg-transparent sm:w-40 lg:w-44">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md border border-border bg-card shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/50">
              <BookCover story={story} className="h-full w-full object-cover" />
              <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-md border border-foreground/15 bg-background/85 text-foreground backdrop-blur-md" aria-hidden="true">
                <MessageCircle className="h-4 w-4" />
              </span>
            </div>
            <h3 className="mt-3 line-clamp-2 min-h-10 text-sm font-semibold leading-5">{story.title}</h3>
            <p className="mt-1 truncate text-xs font-normal text-muted-foreground">{story.author}</p>
          </Button>
        ))}
      </div>
    </section>
  );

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
      <header className="border-b border-border/70">
        <div className="mx-auto max-w-7xl px-5 py-7 md:px-8 md:py-9">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Compass className="h-4 w-4 text-primary" /> Santiago, Chile</div>
            <span className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">{visitedCount}</span> / {stories.length} exploradas</span>
          </div>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold leading-tight md:text-4xl">Santiago <span className="text-primary">Literario</span><span className="ml-1 text-accent">.</span></h1>
              <p className="mt-2 text-sm text-muted-foreground">Historias que se leen. Lugares que se viven.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => navigate("/map")} className="shadow-glow"><MapPin /> Explorar mapa <ArrowUpRight /></Button>
              <Button variant="outline" onClick={() => navigate("/stories")}><BookOpen /> Biblioteca</Button>
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <section className="library-section">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3"><span className="section-index">01</span><h2 className="text-xl font-semibold">Rutas Literarias</h2></div>
            <Button variant="link" size="sm" onClick={() => navigate("/routes")} className="px-0 text-xs">Ver todas <ArrowRight /></Button>
          </div>
          <div className="scrollbar-hide -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:px-0 xl:grid-cols-5">
            {routes.map((route, index) => (
              <Button key={route.id} variant="ghost" onClick={() => navigate("/routes")}
                className="route-tile group h-auto w-56 shrink-0 snap-start flex-col items-stretch justify-start gap-0 whitespace-normal rounded-lg border border-border bg-card p-4 text-left md:w-auto">
                <div className="mb-6 flex items-center justify-between"><span className="text-2xl" aria-hidden="true">{route.emoji}</span><ArrowUpRight className="text-muted-foreground transition-colors group-hover:text-primary" /></div>
                <div className="mb-3 flex items-center gap-1.5" aria-hidden="true"><span className="h-1.5 w-1.5 rounded-full bg-primary" /><span className="w-12 border-t border-dashed border-primary/50" /><span className="h-1.5 w-1.5 rounded-full bg-accent" /></div>
                <h3 className="min-h-10 text-sm font-semibold leading-5">{route.title}</h3>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-normal text-muted-foreground"><Clock className="h-3 w-3" />{route.duration} · {route.distance}</div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-normal"><span className="text-primary">{route.storyIds.length} historias</span><span className="font-mono text-muted-foreground">0{index + 1}</span></div>
              </Button>
            ))}
          </div>
        </section>
        {shelf("Destacadas", featured)}
        {shelf("Novelas", novels)}
        {shelf("Microcuentos", micro)}
      </div>
    </main>
  );
};
export default HomePage;
