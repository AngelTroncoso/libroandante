import { routes } from "@/data/routes";
import { stories } from "@/data/stories";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Clock, MapPin, Navigation, Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { functionErrorMessage } from "@/lib/function-errors";
import BookCover from "@/components/BookCover";

const RoutesPage = () => {
  const navigate = useNavigate();
  const [routeDescriptions, setRouteDescriptions] = useState<Record<string, string>>({});
  const [loadingRoute, setLoadingRoute] = useState<string | null>(null);

  const openInGoogleMaps = (route: typeof routes[0]) => {
    const routeStories = route.storyIds
      .map((sid) => stories.find((s) => s.id === sid))
      .filter(Boolean);

    if (routeStories.length === 0) return;

    const origin = `${routeStories[0]!.latitude},${routeStories[0]!.longitude}`;
    const destination = `${routeStories[routeStories.length - 1]!.latitude},${routeStories[routeStories.length - 1]!.longitude}`;
    const waypoints = routeStories
      .slice(1, -1)
      .map((s) => `${s!.latitude},${s!.longitude}`)
      .join("|");

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;
    if (waypoints) url += `&waypoints=${waypoints}`;
    window.open(url, "_blank");
  };

  const generateDescription = async (route: typeof routes[0]) => {
    if (routeDescriptions[route.id]) {
      // Toggle off
      setRouteDescriptions((prev) => {
        const next = { ...prev };
        delete next[route.id];
        return next;
      });
      return;
    }

    setLoadingRoute(route.id);
    const routeStories = route.storyIds
      .map((sid) => stories.find((s) => s.id === sid))
      .filter(Boolean);

    try {
      const response = await supabase.functions.invoke("generate-route-description", {
        body: {
          route: { title: route.title, distance: route.distance, duration: route.duration },
          stories: routeStories.map((s) => ({
            title: s!.title,
            author: s!.author,
            locationName: s!.locationName,
            timePeriod: s!.timePeriod,
            summary: s!.summary,
          })),
        },
      });

      if (response.error) throw new Error(await functionErrorMessage(response.error, "No se pudo generar la descripción. Intenta de nuevo."));
      setRouteDescriptions((prev) => ({ ...prev, [route.id]: response.data.description }));
    } catch (e: any) {
      console.error("Route description error:", e);
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo generar la descripción. Intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setLoadingRoute(null);
    }
  };

  return (
    <div className="safe-bottom min-h-screen px-5 pb-4 pt-12">
      <h1 className="text-xl font-bold text-foreground">
        <span className="text-gradient-gold">Rutas</span> Literarias
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Recorre Santiago siguiendo las huellas de la literatura
      </p>

      <div className="mt-6 space-y-4">
        {routes.map((route) => {
          const routeStories = route.storyIds
            .map((sid) => stories.find((s) => s.id === sid))
            .filter(Boolean);

          return (
            <div key={route.id} className="rounded-xl bg-card p-4 shadow-card">
              <div className="flex items-start gap-3">
                <span className="text-3xl">{route.emoji}</span>
                <div className="flex-1">
                  <h2 className="text-base font-bold text-foreground">{route.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{route.description}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {route.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {route.distance}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {routeStories.map((story, idx) => (
                  <button
                    key={story!.id}
                    onClick={() => navigate(`/story/${story!.id}`)}
                    className="flex w-full items-center gap-3 rounded-lg bg-secondary/50 p-2.5 transition-colors hover:bg-secondary"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <BookCover
                      story={story!}
                      className="h-10 w-10 rounded-md object-cover"
                    />
                    <div className="flex-1 text-left">
                      <h3 className="text-xs font-semibold text-foreground">{story!.title}</h3>
                      <span className="text-[10px] text-muted-foreground">{story!.author}</span>
                    </div>
                    <ChevronRight className="h-3 w-3 text-muted-foreground" />
                  </button>
                ))}
              </div>

              {/* AI description button */}
              <button
                onClick={() => generateDescription(route)}
                disabled={loadingRoute === route.id}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
              >
                {loadingRoute === route.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {routeDescriptions[route.id] ? "Ocultar narrativa IA" : "Generar narrativa IA"}
              </button>

              {routeDescriptions[route.id] && (
                <div className="mt-2 animate-fade-in rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="text-xs leading-relaxed text-foreground/90 whitespace-pre-line">
                    {routeDescriptions[route.id]}
                  </p>
                </div>
              )}

              {/* Google Maps navigation button */}
              <button
                onClick={() => openInGoogleMaps(route)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-gold py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform active:scale-[0.98]"
              >
                <Navigation className="h-4 w-4" />
                Navegar con Google Maps
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RoutesPage;
