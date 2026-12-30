import type { DriverMeta, DriverParamType } from "@/types/dsa";

function cppReturnType(t: DriverParamType | "void"): string {
  switch (t) {
    case "void":
      return "void";
    case "int":
      return "int";
    case "boolean":
      return "bool";
    case "string":
      return "string";
    case "int[]":
      return "vector<int>";
    case "string[]":
      return "vector<string>";
    case "char[]":
      return "vector<char>";
    case "int[][]":
      return "vector<vector<int>>";
    case "char[][]":
      return "vector<vector<char>>";
    case "string[][]":
      return "vector<vector<string>>";
    case "ListNode":
    case "ListNodeCycle":
      return "ListNode*";
    case "TreeNode":
      return "TreeNode*";
  }
}

function cppParamType(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "int";
    case "boolean":
      return "bool";
    case "string":
      return "string";
    case "int[]":
      return "vector<int>&";
    case "string[]":
      return "vector<string>&";
    case "char[]":
      return "vector<char>&";
    case "int[][]":
      return "vector<vector<int>>&";
    case "char[][]":
      return "vector<vector<char>>&";
    case "string[][]":
      return "vector<vector<string>>&";
    case "ListNode":
    case "ListNodeCycle":
      return "ListNode*";
    case "TreeNode":
      return "TreeNode*";
  }
}

function cppReturnDefault(t: DriverParamType | "void"): string {
  switch (t) {
    case "void":
      return "";
    case "int":
      return "0";
    case "boolean":
      return "false";
    case "string":
      return '""';
    case "int[]":
    case "string[]":
    case "char[]":
    case "int[][]":
    case "char[][]":
    case "string[][]":
      return "{}";
    case "ListNode":
    case "ListNodeCycle":
    case "TreeNode":
      return "nullptr";
  }
}

export function generateCppStarterCode(meta: DriverMeta): string {
  if (meta.mode === "class_ops") {
    const className = meta.className || "Solution";
    const ctorParams = (meta.constructorParams ?? [])
      .map((t, idx) => `${cppParamType(t)} arg${idx + 1}`)
      .join(", ");

    const methodBlocks = Object.entries(meta.methods ?? {})
      .map(([name, spec]) => {
        const params = spec.params
          .map((t, idx) => `${cppParamType(t)} arg${idx + 1}`)
          .join(", ");
        const ret = cppReturnType(spec.returnType);
        const retLine =
          spec.returnType === "void"
            ? ""
            : `\n        return ${cppReturnDefault(spec.returnType)};`;
        return `    ${ret} ${name}(${params}) {\n        // Write your implementation here${retLine}\n    }`;
      })
      .join("\n\n");

    return `class ${className} {
public:
    ${className}(${ctorParams}) {
        // Initialize state
    }

${methodBlocks}
};`;
  }

  const params = meta.params
    .map((p) => `${cppParamType(p.type)} ${p.name}`)
    .join(", ");
  const ret = cppReturnType(meta.returnType);
  const def = cppReturnDefault(meta.returnType);

  return `class Solution {
public:
    ${ret} ${meta.functionName}(${params}) {
        // Write your solution here
        return ${def};
    }
};`;
}
