"use client";

import { useEffect, useId, useState } from "react";

export function MermaidDiagram({
  chart,
  caption,
}: {
  chart: string;
  caption?: string;
}) {
  const reactId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [themeKey, setThemeKey] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const syncTheme = () => {
      const isLight = document.documentElement.classList.contains("light");
      setThemeKey(isLight ? "light" : "dark");
    };
    syncTheme();
    window.addEventListener("invaria-theme-change", syncTheme);
    return () => window.removeEventListener("invaria-theme-change", syncTheme);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function renderDiagram() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: themeKey === "light" ? "default" : "dark",
          themeVariables:
            themeKey === "light"
              ? {
                  primaryColor: "#e6f5f3",
                  primaryBorderColor: "#0f766e",
                  primaryTextColor: "#0f172a",
                  lineColor: "#475569",
                }
              : {
                  background: "#171821",
                  primaryColor: "#21222D",
                  primaryBorderColor: "#A9DFD8",
                  primaryTextColor: "#F4F5F7",
                  lineColor: "#A9DFD8",
                  secondaryColor: "#171821",
                  tertiaryColor: "#21222D",
                },
          flowchart: {
            curve: "basis",
            useMaxWidth: true,
          },
        });
        const id = `invaria-mmd-${reactId}-${themeKey}-${Date.now()}`;
        const { svg: rendered } = await mermaid.render(id, chart);
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to render diagram."
          );
        }
      }
    }
    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, reactId, themeKey]);

  return (
    <div className="rounded-2xl border border-[#2C2D3A] bg-[#171821] p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold tracking-wider text-[#A9DFD8] uppercase">
          Architecture Diagram
        </span>
        {caption && (
          <span className="text-[11px] text-[#87888C]">{caption}</span>
        )}
      </div>

      {error ? (
        <pre className="overflow-x-auto rounded-lg bg-[#21222D] p-3 font-mono text-xs text-zinc-300">
          {chart}
        </pre>
      ) : svg ? (
        <div
          className="flex items-center justify-center overflow-x-auto py-2 [&_svg]:max-h-[340px] [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex h-36 items-center justify-center text-xs text-[#87888C]">
          Rendering diagram...
        </div>
      )}
    </div>
  );
}
