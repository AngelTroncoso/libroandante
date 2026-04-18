import { X } from "lucide-react";

type RoutePoint = {
  lat: number;
  lng: number;
  type: "book" | "literary" | "metro" | "cafe";
  label: string;
  quote?: string;
  kind?: "explicit" | "thematic";
};

interface RouteStopsPanelProps {
  points: RoutePoint[];
  storyTitle: string;
  onClose: () => void;
  onStopClick: (lat: number, lng: number) => void;
}

const typeEmoji: Record<RoutePoint["type"], string> = {
  book: "📖",
  literary: "📍",
  metro: "🚇",
  cafe: "☕",
};

const typeLabel: Record<RoutePoint["type"], string> = {
  book: "Libro",
  literary: "Lugar literario",
  metro: "Metro",
  cafe: "Café literario",
};

export const RouteStopsPanel = ({ points, storyTitle, onClose, onStopClick }: RouteStopsPanelProps) => {
  return (
    <aside className="absolute left-4 top-20 bottom-24 z-[1000] flex w-80 max-w-[calc(100vw-2rem)] animate-slide-up flex-col rounded-xl bg-card/95 shadow-card backdrop-blur-lg">
      <header className="flex items-start justify-between gap-2 border-b border-border/50 p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
            Ruta literaria
          </p>
          <h2 className="mt-0.5 line-clamp-2 text-sm font-bold text-foreground">{storyTitle}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {points.length} {points.length === 1 ? "parada" : "paradas"}
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-full bg-secondary p-1.5 transition-colors hover:bg-secondary/80"
          aria-label="Cerrar panel"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </header>

      <ol className="flex-1 space-y-3 overflow-y-auto p-4">
        {points.map((point, idx) => (
          <li key={`${idx}-${point.type}`}>
            <button
              onClick={() => onStopClick(point.lat, point.lng)}
              className="group flex w-full gap-3 rounded-lg border border-border/40 bg-background/40 p-3 text-left transition-all hover:border-primary/40 hover:bg-background/70"
            >
              <div className="flex flex-col items-center gap-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-base">
                  {typeEmoji[point.type]}
                </span>
                {idx < points.length - 1 && (
                  <span className="h-full min-h-[1rem] w-px border-l border-dashed border-primary/40" />
                )}
              </div>
              <div className="flex-1 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {typeLabel[point.type]}
                  </span>
                  {point.kind && point.type === "literary" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                        point.kind === "explicit"
                          ? "bg-primary/20 text-primary"
                          : "bg-accent/20 text-accent-foreground"
                      }`}
                    >
                      {point.kind === "explicit" ? "Mencionado" : "Temática"}
                    </span>
                  )}
                </div>
                <h3 className="mt-0.5 text-sm font-semibold text-foreground group-hover:text-primary">
                  {point.label}
                </h3>
                {point.quote && (
                  <p className="mt-1 line-clamp-3 text-xs italic text-muted-foreground">
                    "{point.quote}"
                  </p>
                )}
              </div>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
};
