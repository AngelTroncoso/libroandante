import { useEffect, useState } from "react";
import { Story } from "@/types";
import { getCachedCover, resolveCover } from "@/lib/covers";

export function useBookCover(story: Pick<Story, "id" | "title" | "author" | "coverImage">) {
  const cached = getCachedCover(story.id);
  const [coverUrl, setCoverUrl] = useState<string>(cached ?? story.coverImage);
  const [isLoading, setIsLoading] = useState<boolean>(!cached);

  useEffect(() => {
    let cancelled = false;
    if (cached) {
      setCoverUrl(cached);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    resolveCover(story.id, story.title, story.author).then((url) => {
      if (cancelled) return;
      setCoverUrl(url ?? story.coverImage);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  return { coverUrl, isLoading };
}
