import { Story } from "@/types";
import { useNavigate } from "react-router-dom";
import { MapPin, BookOpen } from "lucide-react";
import { useProgress } from "@/contexts/ProgressContext";

interface StoryCardProps {
  story: Story;
  variant?: "horizontal" | "vertical" | "compact";
}

const StoryCard = ({ story, variant = "vertical" }: StoryCardProps) => {
  const navigate = useNavigate();
  const { isVisited } = useProgress();
  const visited = isVisited(story.id);

  if (variant === "horizontal") {
    return (
      <button
        onClick={() => navigate(`/story/${story.id}`)}
        className="flex min-w-[280px] gap-3 rounded-lg bg-card p-3 shadow-card transition-transform active:scale-[0.98]"
      >
        <img
          src={story.coverImage}
          alt={story.title}
          className="h-20 w-20 rounded-md object-cover"
        />
        <div className="flex flex-1 flex-col items-start text-left">
          <span className="text-xs font-medium text-primary">{story.author}</span>
          <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{story.title}</h3>
          <div className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="text-xs">{story.locationName}</span>
          </div>
          {visited && (
            <span className="mt-1 rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-medium text-primary">
              Visitada
            </span>
          )}
        </div>
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        onClick={() => navigate(`/story/${story.id}`)}
        className="flex items-center gap-3 rounded-lg bg-card p-3 transition-colors hover:bg-secondary"
      >
        <img
          src={story.coverImage}
          alt={story.title}
          className="h-12 w-12 rounded-md object-cover"
        />
        <div className="flex-1 text-left">
          <h3 className="text-sm font-semibold text-foreground">{story.title}</h3>
          <span className="text-xs text-muted-foreground">{story.author}</span>
        </div>
        <BookOpen className="h-4 w-4 text-muted-foreground" />
      </button>
    );
  }

  return (
    <button
      onClick={() => navigate(`/story/${story.id}`)}
      className="group min-w-[160px] overflow-hidden rounded-xl bg-card shadow-card transition-transform active:scale-[0.97]"
    >
      <div className="relative">
        <img
          src={story.coverImage}
          alt={story.title}
          className="h-36 w-full object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card/90 to-transparent" />
        <div className="absolute bottom-2 left-2 right-2">
          <span className="rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            {story.category === "novela" ? "Novela" : "Microcuento"}
          </span>
        </div>
      </div>
      <div className="p-3 text-left">
        <h3 className="line-clamp-1 text-sm font-bold text-foreground">{story.title}</h3>
        <p className="text-xs text-muted-foreground">{story.author}</p>
        <div className="mt-1 flex items-center gap-1 text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="text-[10px]">{story.locationName}</span>
        </div>
      </div>
    </button>
  );
};

export default StoryCard;
