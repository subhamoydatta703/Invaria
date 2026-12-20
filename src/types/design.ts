export type DesignExerciseKind = "concept" | "estimate" | "scenario" | "hld";

export interface ConceptExercisePayload {
  kind: "concept";
  question: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  explanation: string;
}

export interface EstimateExercisePayload {
  kind: "estimate";
  question: string;
  unit: string;
  expectedValue: number;
  minAcceptable: number;
  maxAcceptable: number;
  hintFormula: string;
}

export interface ScenarioExercisePayload {
  kind: "scenario";
  question: string;
  options: Array<{ id: string; label: string; rationale: string }>;
  recommendedOptionId: string;
  minJustificationChars?: number;
}

export type DesignExercisePayload =
  | ConceptExercisePayload
  | EstimateExercisePayload
  | ScenarioExercisePayload;

export interface DesignResourceLink {
  title: string;
  url: string;
  source: string;
}

export interface DesignVideoLectureLink {
  title: string;
  channel: string;
  searchQuery: string;
  videoId?: string; // Only populated when verified
}

export interface DesignLessonResources {
  videos: DesignVideoLectureLink[];
  reading: DesignResourceLink[];
}
