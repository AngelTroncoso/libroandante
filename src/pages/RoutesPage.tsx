import { routes } from "@/data/routes";
import { stories } from "@/data/stories";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Clock, MapPin, Navigation } from "lucide-react";

const RoutesPage = () => {
  const navigate = useNavigate();

  const openInGoogleMaps = (route: typeof routes[0]) => {
    const routeStories = route.storyIds
      .map((sid) => stories.find((s) => s.id === sid))
      .filter(Boolean);

    if (routeStories.length === 0) return;

    // Build Google Maps directions URL with waypoints
    const origin = `${routeStories[0]!.latitude},${routeStories[0]!.longitude}`;
    const destination = `${routeStories[routeStories.length - 1]!.latitude},${routeStories[routeStories.length - 1]!.longitude}`;
    const waypoints = routeStories
      .slice(1, -1)
      .map((s) => `${s!.latitude},${s!.longitude}`)
      .join("|");

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;
    if (waypoints) {
      url += `&waypoints=${waypoints}`;
    }

    window.open(url, "_blank");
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
                    <img
                      src={story!.coverImage}
                      alt={story!.title}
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
