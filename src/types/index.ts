export interface Story {
  id: string;
  title: string;
  author: string;
  locationName: string;
  latitude: number;
  longitude: number;
  summary: string;
  baseText: string;
  category: "novela" | "microcuento";
  audioUrl?: string;
  coverImage: string;
  characterName?: string;
  characterGender?: "female" | "male" | "neutral";
  timePeriod?: string;
}

export interface Route {
  id: string;
  title: string;
  description: string;
  storyIds: string[];
  emoji: string;
  duration: string;
  distance: string;
}

export interface UserProgress {
  storyId: string;
  visited: boolean;
  completed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  requirement: number;
}
