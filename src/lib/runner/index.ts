import { Judge0CodeRunner } from "./judge0";
import { LocalCodeRunner } from "./local";
import type { CodeRunner } from "./types";

export function getCodeRunner(): CodeRunner {
  const provider = (process.env.CODE_RUNNER_PROVIDER || "local").toLowerCase();
  if (provider === "judge0") {
    return new Judge0CodeRunner();
  }
  return new LocalCodeRunner();
}

export * from "./types";
export { detectLocalRuntimes } from "./local";
