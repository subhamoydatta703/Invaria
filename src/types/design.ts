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

export type HldSectionKey =
  | "functionalReqs"
  | "nonFunctionalReqs"
  | "estimation"
  | "apiDesign"
  | "dataModel"
  | "architectureDiagram"
  | "deepDive"
  | "bottlenecks"
  | "tradeoffs";

export type HldTemplateDraft = Record<HldSectionKey, string>;

export type HldInterviewerMode =
  | "rubric"
  | "interviewer"
  | "tradeoff"
  | "concept";

export interface HldSectionRubricItem {
  section: HldSectionKey;
  label: string;
  score: number; // 0-10
  feedback: string;
}

export interface HldRubricFeedback {
  overallScore: number; // 0-100
  summary: string;
  strengths: string[];
  gaps: string[];
  sections: HldSectionRubricItem[];
  followUpQuestion: string;
}

export interface HldPrerequisiteLink {
  code: string;
  slug: string;
  title: string;
  why: string;
}

export interface HldExercisePayload {
  kind: "hld";
  scaleTargets: string[];
  keyRequirements: string[];
  starterMermaid: string;
  referenceMermaid?: string;
  rubricFocus: string[];
  prerequisites?: HldPrerequisiteLink[];
  studyGuideMd?: string;
}

export type DesignExercisePayload =
  | ConceptExercisePayload
  | EstimateExercisePayload
  | ScenarioExercisePayload
  | HldExercisePayload;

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
