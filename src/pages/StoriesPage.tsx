import { stories } from "@/data/stories";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import StoryCard from "@/components/StoryCard";
import { Search } from "lucide-react";

const StoriesPage = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "novela" | "microcuento">("all");

  const filtered = stories.filter((s) => {
    const matchSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.author.toLowerCase().includes(search.toLowerCase()) ||
      s.locationName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || s.category === filter;
    return matchSearch && matchFilter;
  });

  return (
    <main className="safe-bottom min-h-screen px-5 pb-4 pt-12">
      <Helmet>
        <title>Catálogo de Historias Literarias — Santiago Literario</title>
        <meta name="description" content="Explora el catálogo de novelas y microcuentos ambientados en Santiago de Chile. Busca por título, autor o lugar." />
        <link rel="canonical" href="https://libroandante.lovable.app/stories" />
        <meta property="og:title" content="Catálogo de Historias Literarias — Santiago Literario" />
        <meta property="og:description" content="Novelas y microcuentos ambientados en Santiago de Chile, buscables por título, autor o lugar." />
        <meta property="og:url" content="https://libroandante.lovable.app/stories" />
      </Helmet>
      <h1 className="text-xl font-bold text-foreground">
        <span className="text-gradient-gold">Catálogo de Historias Literarias</span>
      </h1>

      {/* Search */}
      <div className="relative mt-4">
        <label htmlFor="story-search" className="sr-only">Buscar historias</label>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="story-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título, autor o lugar..."
          aria-label="Buscar por título, autor o lugar"
          className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Filters */}
      <div className="mt-3 flex gap-2">
        {(["all", "novela", "microcuento"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === f
                ? "bg-gradient-gold text-primary-foreground shadow-glow"
                : "bg-card text-muted-foreground"
            }`}
          >
            {f === "all" ? "Todas" : f === "novela" ? "Novelas" : "Microcuentos"}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {filtered.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          No se encontraron historias
        </p>
      )}
    </main>
  );
};

export default StoriesPage;
