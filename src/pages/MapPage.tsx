import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { stories } from "@/data/stories";
import { useProgress } from "@/contexts/ProgressContext";
import { MapPin, BookOpen, X, Sun, Moon, Route as RouteIcon, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Story } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { metroStations, literaryCafes } from "@/data/landmarks";
import { findNearest } from "@/lib/geo";
import { RouteStopsPanel } from "@/components/RouteStopsPanel";
import BookCover from "@/components/BookCover";

const SANTIAGO_CENTER: [number, number] = [-33.4372, -70.6506];

type RoutePoint = {
  lat: number;
  lng: number;
  type: "book" | "literary" | "metro" | "cafe";
  label: string;
  quote?: string;
  kind?: "explicit" | "thematic";
};

type BookRoute = {
  storyId: string;
  points: RoutePoint[];
};

const createMarkerIcon = (visited: boolean) =>
  L.divIcon({
    className: "custom-marker",
    html: `<div class="story-marker ${visited ? "visited" : ""}">📖</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const createLandmarkIcon = (type: "literary" | "metro" | "cafe") => {
  const emoji = type === "metro" ? "🚇" : type === "cafe" ? "☕" : "📍";
  const size = type === "literary" ? 32 : 28;
  return L.divIcon({
    className: "custom-marker",
    html: `<div class="landmark-marker ${type}">${emoji}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const FlyToStory = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 15, { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
};

const FitRouteBounds = ({ points }: { points: { lat: number; lng: number }[] }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length < 2) return;
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.flyToBounds(bounds, { padding: [80, 80], maxZoom: 15, duration: 0.8 });
  }, [points, map]);
  return null;
};

const MapResizer = ({ deps }: { deps: unknown[] }) => {
  const map = useMap();
  useEffect(() => {
    const invalidate = () => map.invalidateSize();
    const t0 = setTimeout(invalidate, 0);
    const t1 = setTimeout(invalidate, 250);
    const t2 = setTimeout(invalidate, 600);
    const container = map.getContainer();
    const ro = new ResizeObserver(() => invalidate());
    ro.observe(container);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, ...deps]);
  return null;
};

const MapPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isVisited } = useProgress();
  const [selected, setSelected] = useState<Story | null>(null);
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number } | null>(null);
  const [lightMode, setLightMode] = useState(false);
  const [bookRoute, setBookRoute] = useState<BookRoute | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [osrmFallback, setOsrmFallback] = useState(false);
  const [lastRouteStory, setLastRouteStory] = useState<Story | null>(null);

  // Ordena puntos con vecino-más-cercano (greedy TSP) empezando desde el libro
  const orderPointsNearest = (pts: RoutePoint[]): RoutePoint[] => {
    if (pts.length <= 2) return pts;
    const remaining = [...pts];
    const first = remaining.shift();
    if (!first) return [];
    const ordered: RoutePoint[] = [first];
    const dist = (a: RoutePoint, b: RoutePoint) => {
      const dx = a.lat - b.lat;
      const dy = a.lng - b.lng;
      return dx * dx + dy * dy;
    };
    while (remaining.length) {
      const last = ordered[ordered.length - 1];
      let bestIdx = 0;
      let bestD = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = dist(last, remaining[i]);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      ordered.push(remaining.splice(bestIdx, 1)[0]);
    }
    return ordered;
  };

  // Trae la geometría real (calles) usando OSRM público (con caché en sessionStorage)
  const fetchRoadGeometry = async (pts: RoutePoint[]): Promise<[number, number][] | null> => {
    if (pts.length < 2) return null;
    const coords = pts.map((p) => `${p.lng.toFixed(5)},${p.lat.toFixed(5)}`).join(";");
    const cacheKey = `osrm:${coords}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached) as [number, number][];
    } catch {}
    try {
      const url = `https://router.project-osrm.org/route/v1/foot/${coords}?overview=simplified&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const line = data?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
      if (!line) return null;
      const latlng = line.map(([lng, lat]) => [lat, lng] as [number, number]);
      try { sessionStorage.setItem(cacheKey, JSON.stringify(latlng)); } catch {}
      return latlng;
    } catch (e) {
      console.warn("OSRM route failed, fallback to straight line", e);
      return null;
    }
  };


  const generateRoute = async (story: Story) => {
    setRouteLoading(true);
    setFlyTo(null);
    setRouteError(null);
    setOsrmFallback(false);
    setLastRouteStory(story);
    try {
      const { data, error } = await supabase.functions.invoke("generate-book-route", {
        body: { story },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const literaryPlaces: Array<{ name: string; lat: number; lng: number; quote: string; kind?: "explicit" | "thematic" }> =
        data?.places ?? [];

      // Punto de inicio: el libro
      const points: RoutePoint[] = [
        {
          lat: story.latitude,
          lng: story.longitude,
          type: "book",
          label: story.title,
        },
      ];

      // Anclas para buscar metro/café cercanos: lugares literarios o, si no hay, el libro
      const anchors = literaryPlaces.length > 0 ? literaryPlaces : [{ lat: story.latitude, lng: story.longitude, name: story.locationName, quote: "" }];
      // Si no hay lugares literarios, ampliamos el radio para garantizar paradas alrededor del libro
      const searchRadiusKm = literaryPlaces.length > 0 ? 0.8 : 3;

      const usedMetro = new Set<string>();
      const usedCafe = new Set<string>();

      for (const place of literaryPlaces) {
        points.push({
          lat: place.lat,
          lng: place.lng,
          type: "literary",
          label: place.name,
          quote: place.quote,
          kind: place.kind,
        });
      }

      for (const anchor of anchors) {
        const metro = findNearest(anchor, metroStations, searchRadiusKm);
        if (metro && !usedMetro.has(metro.id)) {
          usedMetro.add(metro.id);
          points.push({ lat: metro.lat, lng: metro.lng, type: "metro", label: `Metro ${metro.name}` });
        }
        const cafe = findNearest(anchor, literaryCafes, searchRadiusKm);
        if (cafe && !usedCafe.has(cafe.id)) {
          usedCafe.add(cafe.id);
          points.push({
            lat: cafe.lat,
            lng: cafe.lng,
            type: "cafe",
            label: cafe.name,
            quote: cafe.description,
          });
        }
      }

      if (points.length <= 1) {
        toast({
          title: "Sin paradas adicionales",
          description: "No se encontraron lugares cercanos para esta historia.",
        });
        setBookRoute({ storyId: story.id, points });
        setRouteGeometry(null);
      } else {
        const ordered = orderPointsNearest(points);
        // Pedimos la geometría por calles ANTES de pintar la ruta,
        // para que las paradas y el trazado aparezcan a la par.
        const geom = await fetchRoadGeometry(ordered);
        setRouteGeometry(geom);
        setOsrmFallback(!geom);
        setBookRoute({ storyId: story.id, points: ordered });
        toast({
          title: "Ruta literaria generada",
          description: geom
            ? `${ordered.length - 1} paradas conectadas siguiendo las calles.`
            : `${ordered.length - 1} paradas conectadas (trazado directo).`,
        });
      }
    } catch (e) {
      console.error("generateRoute error:", e);
      const msg = e instanceof Error ? e.message : "Inténtalo de nuevo.";
      setRouteError(msg);
      toast({
        title: "Error al generar ruta",
        description: e instanceof Error ? e.message : "Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setRouteLoading(false);
    }
  };

  const clearRoute = () => {
    setBookRoute(null);
    setRouteGeometry(null);
    setRouteError(null);
    setOsrmFallback(false);
  };

  const autoRouteStoryId = (location.state as { autoRouteStoryId?: string } | null)?.autoRouteStoryId;
  useEffect(() => {
    if (!autoRouteStoryId) return;
    const story = stories.find((s) => s.id === autoRouteStoryId);
    if (!story) return;
    setSelected(story);
    generateRoute(story);
    navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRouteStoryId]);

  const activeRouteForSelected = bookRoute && selected && bookRoute.storyId === selected.id;
  const polylinePositions: [number, number][] =
    bookRoute?.points.map((p) => [p.lat, p.lng]) ?? [];

  return (
    <main
      className={`relative w-full ${lightMode ? "map-light" : ""}`}
      style={{ height: "100dvh" }}
    >
      <Helmet>
        <title>Mapa Literario de Santiago — Santiago Literario</title>
        <meta name="description" content="Mapa interactivo de Santiago de Chile con historias literarias geolocalizadas y generador de rutas literarias con metro y cafés." />
        <link rel="canonical" href="https://libroandante.lovable.app/map" />
        {/* Preconectar a los CDNs de tiles para acelerar la carga inicial */}
        <link rel="preconnect" href="https://a.basemaps.cartocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://b.basemaps.cartocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://c.basemaps.cartocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://d.basemaps.cartocdn.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://router.project-osrm.org" />
        <meta property="og:title" content="Mapa Literario de Santiago — Santiago Literario" />
        <meta property="og:description" content="Mapa interactivo de Santiago con historias literarias geolocalizadas y rutas." />
        <meta property="og:url" content="https://libroandante.lovable.app/map" />
      </Helmet>
      <MapContainer
        center={SANTIAGO_CENTER}
        zoom={13}
        className="h-full w-full"
        zoomControl={false}
        preferCanvas={false}
        fadeAnimation={false}
        markerZoomAnimation={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com">CARTO</a>'
          subdomains={["a", "b", "c", "d"]}
          maxZoom={19}
          updateWhenIdle={true}
          updateWhenZooming={false}
          keepBuffer={2}
          crossOrigin={true}
          eventHandlers={{ load: () => setMapReady(true) }}
          url={
            lightMode
              ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          }
        />

        <MapResizer deps={[!!bookRoute, !!selected, lightMode]} />
        {bookRoute && bookRoute.points.length > 1 && <FitRouteBounds points={bookRoute.points} />}
        {flyTo && <FlyToStory lat={flyTo.lat} lng={flyTo.lng} />}

        {stories.map((story) => (
          <Marker
            key={story.id}
            position={[story.latitude, story.longitude]}
            icon={createMarkerIcon(isVisited(story.id))}
            eventHandlers={{
              click: () => {
                setSelected(story);
                setFlyTo({ lat: story.latitude, lng: story.longitude });
              },
            }}
          />
        ))}

        {/* Trazado de la ruta: por calles (OSRM) si disponible, sino dashed recta */}
        {bookRoute && polylinePositions.length > 1 && (
          routeGeometry && routeGeometry.length > 1 ? (
            <Polyline
              positions={routeGeometry}
              pathOptions={{
                className: "literary-route",
                weight: 5,
                opacity: 0.9,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
          ) : (
            <Polyline
              positions={polylinePositions}
              pathOptions={{
                className: "literary-route",
                weight: 3,
                dashArray: "8 8",
                opacity: 0.7,
              }}
            />
          )
        )}

        {/* Marcadores extra de la ruta */}
        {bookRoute?.points
          .filter((p) => p.type !== "book")
          .map((p, idx) => (
            <Marker
              key={`${bookRoute.storyId}-${idx}-${p.type}`}
              position={[p.lat, p.lng]}
              icon={createLandmarkIcon(p.type as "literary" | "metro" | "cafe")}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{p.label}</strong>
                  {p.kind && p.type === "literary" && (
                    <div className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                      {p.kind === "explicit" ? "Mencionado en el libro" : "Sugerencia temática"}
                    </div>
                  )}
                  {p.quote && <p className="mt-1 italic text-xs">"{p.quote}"</p>}
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {/* Skeleton de carga del mapa */}
      {!mapReady && (
        <div className="pointer-events-none absolute inset-0 z-[900] animate-pulse bg-gradient-to-br from-background via-muted/40 to-background">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-full bg-card/80 px-4 py-2 shadow-card backdrop-blur-md">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-xs font-medium text-foreground">Cargando mapa…</span>
            </div>
          </div>
        </div>
      )}

      {/* Estado de error de la ruta (OSRM o backend) */}
      {routeError && (
        <div className="absolute bottom-24 left-4 right-4 z-[1001] mx-auto max-w-md animate-slide-up rounded-xl border border-destructive/40 bg-card/95 p-3 shadow-card backdrop-blur-lg">
          <div className="flex items-start gap-2">
            <X className="mt-0.5 h-4 w-4 text-destructive" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-foreground">No se pudo generar la ruta</p>
              <p className="text-[11px] text-muted-foreground">{routeError}</p>
            </div>
            <div className="flex gap-1">
              {lastRouteStory && (
                <Button variant="ghost"
                  onClick={() => generateRoute(lastRouteStory)}
                  className="rounded-full bg-gradient-gold px-3 py-1 text-[11px] font-semibold text-primary-foreground"
                >
                  Reintentar
                </Button>
              )}
              <Button variant="ghost"
                onClick={() => setRouteError(null)}
                className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-foreground"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Aviso de fallback OSRM (trazado directo) */}
      {bookRoute && osrmFallback && !routeError && (
        <div className="absolute bottom-24 left-4 right-4 z-[1000] mx-auto max-w-sm rounded-full border border-border bg-card/90 px-3 py-1.5 text-center text-[11px] text-muted-foreground shadow-card backdrop-blur-md">
          Mostrando trazado directo (calles no disponibles).
        </div>
      )}


      {/* Panel lateral con la lista de paradas */}
      {bookRoute && (
        <RouteStopsPanel
          points={bookRoute.points}
          storyTitle={
            stories.find((s) => s.id === bookRoute.storyId)?.title ?? "Ruta literaria"
          }
          onClose={clearRoute}
          onStopClick={(lat, lng) => setFlyTo({ lat, lng })}
        />
      )}

      {/* Header overlay */}
      <div className="absolute left-3 right-3 top-3 z-[1000] flex flex-wrap items-center justify-between gap-2 rounded-lg glass-panel px-4 py-3 md:left-4 md:right-4">
        <div>
          <h1 className="text-lg font-bold text-foreground">
            <span className="text-gradient-gold">Mapa</span> Literario
          </h1>
          <p className="text-xs text-muted-foreground">Santiago · {stories.length} historias</p>
        </div>
        <div className="flex items-center gap-2">
          {bookRoute && (
            <Button variant="ghost"
              onClick={clearRoute}
              className="rounded-full bg-card/80 px-3 py-2 text-xs font-medium text-foreground shadow-card backdrop-blur-md hover:bg-card"
            >
              Limpiar ruta
            </Button>
          )}
          <label className="flex items-center gap-2 rounded-full bg-card/80 px-3 py-2 shadow-card backdrop-blur-md">
            {lightMode ? (
              <Sun className="h-4 w-4 text-primary" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-xs font-medium text-foreground">
              {lightMode ? "Encendido" : "Oscuro"}
            </span>
            <Switch checked={lightMode} onCheckedChange={setLightMode} aria-label="Modo de luz" />
          </label>
        </div>
      </div>

      {/* Selected story card */}
      {selected && (
        <div className={`absolute bottom-24 left-4 right-4 z-[1000] animate-slide-up rounded-lg glass-panel p-4 md:left-auto md:w-96 ${activeRouteForSelected ? "hidden md:block" : ""}`}>
          <Button variant="ghost"
            onClick={() => setSelected(null)}
            aria-label="Cerrar tarjeta de historia"
            className="absolute right-3 top-3 rounded-full bg-secondary p-1"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </Button>
          <div className="flex gap-3">
            <BookCover
              story={selected}
              className="h-24 w-20 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1 pr-4">
              <span className="text-xs font-medium text-primary">{selected.author}</span>
              <h2 className="text-base font-bold text-foreground">{selected.title}</h2>
              <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="text-xs">{selected.locationName}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                {selected.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="ghost"
                  onClick={() => navigate(`/story/${selected.id}`)}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-gold px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-glow"
                >
                  <BookOpen className="h-3 w-3" />
                  Leer historia
                </Button>
                {activeRouteForSelected ? (
                  <Button variant="ghost"
                    onClick={clearRoute}
                    className="flex items-center gap-1.5 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-semibold text-foreground"
                  >
                    <X className="h-3 w-3" />
                    Limpiar ruta
                  </Button>
                ) : (
                  <Button variant="ghost"
                    onClick={() => generateRoute(selected)}
                    disabled={routeLoading}
                    className="flex items-center gap-1.5 rounded-full border border-primary/40 bg-card px-4 py-1.5 text-xs font-semibold text-primary disabled:opacity-60"
                  >
                    {routeLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RouteIcon className="h-3 w-3" />
                    )}
                    {routeLoading ? "Generando..." : "Generar ruta literaria"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MapPage;
