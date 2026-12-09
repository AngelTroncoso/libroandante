import { useState } from "react";
import { X, ChevronDown, ChevronUp, Route, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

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
const typeEmoji = { book: "📖", literary: "📍", metro: "🚇", cafe: "☕" };
const typeLabel = { book: "Libro", literary: "Lugar literario", metro: "Metro", cafe: "Café literario" };

export const RouteStopsPanel = ({ points, storyTitle, onClose, onStopClick }: RouteStopsPanelProps) => {
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState(0);
  return (
    <aside aria-label="Paradas de la ruta literaria" className={`glass-panel absolute bottom-24 left-3 right-3 z-[1000] flex animate-slide-up flex-col overflow-hidden rounded-lg md:bottom-24 md:left-4 md:right-auto md:top-28 md:w-80 ${expanded ? "max-h-[45dvh] md:max-h-none" : "md:bottom-auto"}`}>
      <header className="flex items-start justify-between gap-2 border-b border-border p-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-xs font-medium text-primary"><Route className="h-3.5 w-3.5" />Ruta literaria</p>
          <h2 className="mt-1 line-clamp-2 text-sm font-semibold">{storyTitle}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{points.length} {points.length === 1 ? "parada" : "paradas"} · Santiago</p>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-label={expanded ? "Contraer paradas" : "Expandir paradas"}>{expanded ? <ChevronDown /> : <ChevronUp />}</Button>
        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={onClose} aria-label="Cerrar panel"><X /></Button>
      </header>
      {expanded && <ol className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {points.map((point, index) => (
          <li key={`${index}-${point.type}`} className="relative">
            <Button variant="ghost" onClick={() => { setActive(index); onStopClick(point.lat, point.lng); }} aria-current={index === active ? "step" : undefined}
              className={`group mb-1 flex h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-md px-2 py-3 text-left hover:bg-secondary ${index === active ? "bg-secondary" : ""}`}>
              <div className="flex shrink-0 flex-col items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-base" aria-hidden="true">{typeEmoji[point.type]}</span><span className="font-mono text-[10px] text-muted-foreground">{String(index + 1).padStart(2, "0")}</span></div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-normal text-muted-foreground"><span>{typeLabel[point.type]}</span>{point.kind && point.type === "literary" && <span className={point.kind === "explicit" ? "text-primary" : "text-accent"}>{point.kind === "explicit" ? "Mencionado" : "Sugerencia temática"}</span>}</div>
                <h3 className="text-sm font-semibold leading-5 group-hover:text-primary">{point.label}</h3>
                {point.quote && <p className="mt-1.5 line-clamp-3 text-xs font-normal leading-relaxed text-muted-foreground">{point.quote}</p>}
              </div>
              <MapPin className={`mt-1 h-3 w-3 shrink-0 ${index === active ? "text-primary" : "text-muted-foreground"}`} />
            </Button>
          </li>
        ))}
      </ol>}
    </aside>
  );
};
