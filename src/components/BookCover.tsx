import { Story } from "@/types";
import { useBookCover } from "@/hooks/useBookCover";
import { cn } from "@/lib/utils";

interface BookCoverProps {
  story: Pick<Story, "id" | "title" | "author" | "coverImage">;
  className?: string;
  alt?: string;
  loading?: "lazy" | "eager";
}

const BookCover = ({ story, className, alt, loading = "lazy" }: BookCoverProps) => {
  const { coverUrl, isLoading } = useBookCover(story);
  return (
    <img
      src={coverUrl}
      alt={alt ?? story.title}
      loading={loading}
      onError={(e) => {
        const img = e.currentTarget;
        if (img.src !== story.coverImage) img.src = story.coverImage;
      }}
      className={cn(
        "transition-opacity duration-300",
        isLoading ? "opacity-70" : "opacity-100",
        className,
      )}
    />
  );
};

export default BookCover;
