import type { ExampleItem } from "../../src/types/dsa";

export interface ProblemClarification {
  statement: string;
  examples: ExampleItem[];
}

export type ClarificationMap = Record<string, ProblemClarification>;
