"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import type { Difficulty } from "@/types/dsa";

interface PatternOption {
  slug: string;
  name: string;
}

export function NewProblemForm({ patterns }: { patterns: PatternOption[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [patternSlug, setPatternSlug] = useState(patterns[0]?.slug ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [leetcodeNumber, setLeetcodeNumber] = useState("");
  const [leetcodeUrl, setLeetcodeUrl] = useState("");
  const [statementMd, setStatementMd] = useState("");
  const [functionName, setFunctionName] = useState("solve");
  const [pythonFunctionName, setPythonFunctionName] = useState("solve");
  const [paramsJson, setParamsJson] = useState(
    '[{"name":"nums","type":"int[]"}]'
  );
  const [returnType, setReturnType] = useState("int");
  const [testCasesJson, setTestCasesJson] = useState(
    '[{"id":"t1","label":"Example 1","args":[[1,2,3]],"expected":6}]'
  );
  const [hint1, setHint1] = useState("");
  const [hint2, setHint2] = useState("");
  const [hint3, setHint3] = useState("");
  const [javaStarter, setJavaStarter] = useState(`class Solution {
    public int solve(int[] nums) {
        return 0;
    }
}`);
  const [tsStarter, setTsStarter] = useState(`export function solve(nums: number[]): number {
  return 0;
}`);
  const [pyStarter, setPyStarter] = useState(`def solve(nums: list[int]) -> int:
    return 0`);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const params = JSON.parse(paramsJson);
      const testCases = JSON.parse(testCasesJson);

      setSaving(true);
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          patternSlug,
          difficulty,
          leetcodeNumber: leetcodeNumber ? Number(leetcodeNumber) : null,
          leetcodeUrl: leetcodeUrl || null,
          statementMd,
          constraints: [],
          examples: [],
          hints: [
            { tier: 1, title: "Pattern Nudge", content: hint1 || "Identify the core pattern invariant." },
            { tier: 2, title: "Key Invariant", content: hint2 || "Think about what state you need to maintain." },
            { tier: 3, title: "Step-by-Step", content: hint3 || "Trace an example by hand before coding." },
          ],
          starterCode: {
            java: javaStarter,
            typescript: tsStarter,
            python: pyStarter,
          },
          testCases,
          driverMeta: {
            functionName,
            pythonFunctionName,
            params,
            returnType,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create problem.");
      }

      router.push(`/problems/${data.problem.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid form data.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Problem Title *
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Subarray Sum Equals K"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Pattern *
          </label>
          <select
            value={patternSlug}
            onChange={(e) => setPatternSlug(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
          >
            {patterns.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Difficulty
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              LC #
            </label>
            <input
              type="number"
              value={leetcodeNumber}
              onChange={(e) => setLeetcodeNumber(e.target.value)}
              placeholder="560"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
          </div>
          <div className="col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              LeetCode URL
            </label>
            <input
              value={leetcodeUrl}
              onChange={(e) => setLeetcodeUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">
          Problem Statement (Markdown) *
        </label>
        <textarea
          required
          rows={4}
          value={statementMd}
          onChange={(e) => setStatementMd(e.target.value)}
          placeholder="Describe the problem in your own words..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Hint Tier 1 (Nudge)
          </label>
          <input
            value={hint1}
            onChange={(e) => setHint1(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Hint Tier 2 (Invariant)
          </label>
          <input
            value={hint2}
            onChange={(e) => setHint2(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Hint Tier 3 (Steps)
          </label>
          <input
            value={hint3}
            onChange={(e) => setHint3(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Function Name (Java/TS)
          </label>
          <input
            value={functionName}
            onChange={(e) => setFunctionName(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Function Name (Python)
          </label>
          <input
            value={pythonFunctionName}
            onChange={(e) => setPythonFunctionName(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Return Type
          </label>
          <select
            value={returnType}
            onChange={(e) => setReturnType(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          >
            <option value="int">int</option>
            <option value="boolean">boolean</option>
            <option value="string">string</option>
            <option value="int[]">int[]</option>
            <option value="int[][]">int[][]</option>
            <option value="string[][]">string[][]</option>
            <option value="ListNode">ListNode</option>
            <option value="TreeNode">TreeNode</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Params JSON
          </label>
          <textarea
            rows={3}
            value={paramsJson}
            onChange={(e) => setParamsJson(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Test Cases JSON
          </label>
          <textarea
            rows={3}
            value={testCasesJson}
            onChange={(e) => setTestCasesJson(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Java Starter Code
          </label>
          <textarea
            rows={5}
            value={javaStarter}
            onChange={(e) => setJavaStarter(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            TypeScript Starter Code
          </label>
          <textarea
            rows={5}
            value={tsStarter}
            onChange={(e) => setTsStarter(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Python Starter Code
          </label>
          <textarea
            rows={5}
            value={pyStarter}
            onChange={(e) => setPyStarter(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
      >
        <PlusCircle className="h-4 w-4" />
        {saving ? "Creating..." : "Create Problem"}
      </button>
    </form>
  );
}
