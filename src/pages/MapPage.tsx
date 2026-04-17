import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { stories } from "@/data/stories";
import { useProgress } from "@/contexts/ProgressContext";
import { MapPin, BookOpen, X, Sun, Moon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Story } from "@/types";

const SANTIAGO_CENTER: [number, number] = [-33.4372, -70.6506];

const createMarkerIcon = (visited: boolean) =>
  L.divIcon({
    className: "custom-marker",
    html: `<div class="story-marker ${visited ? "visited" : ""}">📖</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const FlyToStory = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 15, { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
};

const MapPage = () => {
  const navigate = useNavigate();
  const { isVisited } = useProgress();
  const [selected, setSelected] = useState<Story | null>(null);
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number } | null>(null);
  const [lightMode, setLightMode] = useState(false);

  return (
    <div className={`relative h-screen w-full ${lightMode ? "map-light" : ""}`}>
      <MapContainer
        center={SANTIAGO_CENTER}
        zoom={13}
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com">CARTO</a>'
          url={
            lightMode
              ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          }
        />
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
      </MapContainer>

      {/* Header overlay */}
      <div className="absolute left-0 right-0 top-0 z-[1000] flex items-start justify-between gap-3 bg-gradient-to-b from-background/90 to-transparent px-5 pb-8 pt-4">
        <div>
          <h1 className="text-lg font-bold text-foreground">
            <span className="text-gradient-gold">Mapa</span> Literario
          </h1>
          <p className="text-xs text-muted-foreground">{stories.length} historias por descubrir</p>
        </div>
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

      {/* Selected story card */}
      {selected && (
        <div className="absolute bottom-20 left-4 right-4 z-[1000] animate-slide-up rounded-xl bg-card/95 p-4 shadow-card backdrop-blur-lg">
          <button
            onClick={() => setSelected(null)}
            className="absolute right-3 top-3 rounded-full bg-secondary p-1"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
          <div className="flex gap-3">
            <img
              src={selected.coverImage}
              alt={selected.title}
              className="h-24 w-20 rounded-lg object-cover"
            />
            <div className="flex-1">
              <span className="text-xs font-medium text-primary">{selected.author}</span>
              <h3 className="text-base font-bold text-foreground">{selected.title}</h3>
              <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="text-xs">{selected.locationName}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                {selected.summary}
              </p>
              <button
                onClick={() => navigate(`/story/${selected.id}`)}
                className="mt-3 flex items-center gap-1.5 rounded-full bg-gradient-gold px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-glow"
              >
                <BookOpen className="h-3 w-3" />
                Leer historia
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPage;
