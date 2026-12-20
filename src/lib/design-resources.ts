import rawResources from "@/data/design-resources.json";
import type { DesignLessonResources } from "@/types/design";

const RESOURCES = rawResources as Record<string, DesignLessonResources>;

export function getDesignResources(moduleOrLessonSlug: string): DesignLessonResources {
  return (
    RESOURCES[moduleOrLessonSlug] ?? {
      videos: [],
      reading: [],
    }
  );
}

export function buildLectureYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
