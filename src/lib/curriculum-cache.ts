import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const CURRICULUM_CACHE_TAG = "curriculum";

export const getCachedCurriculumSummary = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "dsa" },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        orderIndex: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
            twinProblemSlug: true,
          },
        },
      },
    });
  },
  ["curriculum-summary-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedLldCurriculumSummary = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "lld" },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        mentalModel: true,
        orderIndex: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
            twinProblemSlug: true,
          },
        },
      },
    });
  },
  ["lld-curriculum-summary-v1"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedPatternList = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "dsa" },
      orderBy: { orderIndex: "asc" },
      select: { slug: true, name: true },
    });
  },
  ["pattern-list-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedPatternDetail = unstable_cache(
  async (slug: string) => {
    return prisma.pattern.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        mentalModel: true,
        whenToUse: true,
        templateJava: true,
        templateTs: true,
        templatePython: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            leetcodeUrl: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
          },
        },
      },
    });
  },
  ["pattern-detail-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);
