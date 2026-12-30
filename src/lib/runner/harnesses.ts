import type { DriverMeta, DriverParamType, TestCase } from "@/types/dsa";
import { RESULT_END_MARKER, RESULT_START_MARKER } from "./types";

// ==================== JAVA HARNESS ====================

function escapeJavaString(str: string): string {
  return (
    '"' +
    str
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r")
      .replace(/\t/g, "\\t") +
    '"'
  );
}

function toJavaLiteral(val: unknown, type: DriverParamType): string {
  switch (type) {
    case "int":
      return String(Math.trunc(Number(val)));
    case "boolean":
      return val ? "true" : "false";
    case "string":
      return escapeJavaString(String(val ?? ""));
    case "int[]": {
      const arr = Array.isArray(val) ? val : [];
      return `new int[]{${arr.map((n) => Math.trunc(Number(n))).join(", ")}}`;
    }
    case "string[]": {
      const arr = Array.isArray(val) ? val : [];
      return `new String[]{${arr.map((s) => escapeJavaString(String(s))).join(", ")}}`;
    }
    case "char[]": {
      const arr = Array.isArray(val) ? val : [];
      return `new char[]{${arr
        .map((c) => `'${String(c).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`)
        .join(", ")}}`;
    }
    case "int[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `new int[][]{${rows.map((r) => toJavaLiteral(r, "int[]")).join(", ")}}`;
    }
    case "char[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `new char[][]{${rows.map((r) => toJavaLiteral(r, "char[]")).join(", ")}}`;
    }
    case "string[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `new String[][]{${rows.map((r) => toJavaLiteral(r, "string[]")).join(", ")}}`;
    }
    case "ListNode": {
      const arr = Array.isArray(val) ? val : [];
      return `__buildList(new int[]{${arr.map((n) => Math.trunc(Number(n))).join(", ")}})`;
    }
    case "ListNodeCycle": {
      const obj = (val ?? { values: [], pos: -1 }) as { values?: number[]; pos?: number };
      const arr = Array.isArray(obj.values) ? obj.values : [];
      const pos = typeof obj.pos === "number" ? Math.trunc(obj.pos) : -1;
      return `__buildCycleList(new int[]{${arr.map((n) => Math.trunc(Number(n))).join(", ")}}, ${pos})`;
    }
    case "TreeNode": {
      const arr = Array.isArray(val) ? val : [];
      const items = arr.map((v) =>
        v === null || v === undefined ? "null" : `Integer.valueOf(${Math.trunc(Number(v))})`
      );
      return `__buildTree(new Integer[]{${items.join(", ")}})`;
    }
  }
}

export function buildJavaFiles(
  userCode: string,
  testCases: TestCase[],
  driverMeta: DriverMeta
): Record<string, string> {
  const listNodeJava = `public class ListNode {
    public int val;
    public ListNode next;
    public ListNode() {}
    public ListNode(int val) { this.val = val; }
    public ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
`;

  const treeNodeJava = `public class TreeNode {
    public int val;
    public TreeNode left;
    public TreeNode right;
    public TreeNode() {}
    public TreeNode(int val) { this.val = val; }
    public TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}
`;

  // Ensure Solution/target class doesn't declare a package
  const sanitizedSolution = userCode.replace(/^\s*package\s+[\w.]+;\s*$/gm, "");
  const isClassOps = driverMeta.mode === "class_ops";
  const targetClassName = isClassOps
    ? driverMeta.className || "Solution"
    : "Solution";

  const testBlocks = testCases
    .map((tc, idx) => {
      let execBody: string;

      if (isClassOps) {
        const ops = tc.operations ?? [];
        const ctorTypes = driverMeta.constructorParams ?? [];
        const ctorRawArgs = Array.isArray(tc.args[0])
          ? (tc.args[0] as unknown[])
          : [];
        const ctorExprs = ctorTypes.map((t, i) => toJavaLiteral(ctorRawArgs[i], t));

        const opLines: string[] = [
          `                StringBuilder __resArr = new StringBuilder("[null");`,
          `                ${targetClassName} __inst = new ${targetClassName}(${ctorExprs.join(", ")});`,
        ];

        for (let opIdx = 1; opIdx < ops.length; opIdx++) {
          const opName = ops[opIdx];
          const spec = driverMeta.methods?.[opName];
          if (!spec) {
            throw new Error(`Unknown method "${opName}" in driverMeta.methods`);
          }
          const rawArgs = Array.isArray(tc.args[opIdx])
            ? (tc.args[opIdx] as unknown[])
            : [];
          const argExprs = spec.params.map((t, pIdx) =>
            toJavaLiteral(rawArgs[pIdx], t)
          );
          if (spec.returnType === "void") {
            opLines.push(`                __inst.${opName}(${argExprs.join(", ")});`);
            opLines.push(`                __resArr.append(",null");`);
          } else {
            const ser =
              spec.returnType === "ListNode"
                ? `__listToJson(__r${opIdx})`
                : spec.returnType === "TreeNode"
                  ? `__treeToJson(__r${opIdx})`
                  : `__toJson(__r${opIdx})`;
            opLines.push(
              `                Object __r${opIdx} = __inst.${opName}(${argExprs.join(", ")});`
            );
            opLines.push(`                __resArr.append(",").append(${ser});`);
          }
        }
        opLines.push(`                __resArr.append("]");`);
        opLines.push(`                actualJson = __resArr.toString();`);
        execBody = opLines.join("\n");
      } else {
        const argExprs = driverMeta.params.map((p, pIdx) =>
          toJavaLiteral(tc.args[pIdx], p.type)
        );
        const callExpr = `sol.${driverMeta.functionName}(${argExprs.join(", ")})`;
        const resultSerialize =
          driverMeta.returnType === "ListNode"
            ? `__listToJson(res)`
            : driverMeta.returnType === "TreeNode"
              ? `__treeToJson(res)`
              : `__toJson(res)`;
        execBody = `                Solution sol = new Solution();\n                Object res = ${callExpr};\n                actualJson = ${resultSerialize};`;
      }

      return `        {
            java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
            java.io.PrintStream oldOut = System.out;
            System.setOut(new java.io.PrintStream(baos));
            long startNs = System.nanoTime();
            String actualJson = "null";
            String errorMsg = null;
            try {
${execBody}
            } catch (Throwable t) {
                errorMsg = t.getClass().getSimpleName() + (t.getMessage() != null ? ": " + t.getMessage() : "");
            } finally {
                System.out.flush();
                System.setOut(oldOut);
            }
            double elapsedMs = Math.max(0.0, (System.nanoTime() - startNs) / 1_000_000.0);
            String captured = baos.toString();
            if (${idx} > 0) out.append(",");
            out.append("{");
            out.append("\\"id\\":").append(__quote(${escapeJavaString(tc.id)})).append(",");
            out.append("\\"actual\\":").append(actualJson).append(",");
            out.append("\\"stdout\\":").append(__quote(captured)).append(",");
            out.append("\\"error\\":").append(errorMsg == null ? "null" : __quote(errorMsg)).append(",");
            out.append("\\"runtimeMs\\":").append(String.format(java.util.Locale.US, "%.3f", elapsedMs));
            out.append("}");
        }`;
    })
    .join("\n");

  const mainJava = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        StringBuilder out = new StringBuilder();
        out.append("[");
${testBlocks}
        out.append("]");
        System.out.println("${RESULT_START_MARKER}");
        System.out.println(out.toString());
        System.out.println("${RESULT_END_MARKER}");
    }

    static ListNode __buildList(int[] vals) {
        ListNode dummy = new ListNode(0);
        ListNode cur = dummy;
        for (int v : vals) {
            cur.next = new ListNode(v);
            cur = cur.next;
        }
        return dummy.next;
    }

    static ListNode __buildCycleList(int[] vals, int pos) {
        if (vals.length == 0) return null;
        ListNode[] nodes = new ListNode[vals.length];
        for (int i = 0; i < vals.length; i++) nodes[i] = new ListNode(vals[i]);
        for (int i = 0; i < vals.length - 1; i++) nodes[i].next = nodes[i + 1];
        if (pos >= 0 && pos < vals.length) nodes[vals.length - 1].next = nodes[pos];
        return nodes[0];
    }

    static TreeNode __buildTree(Integer[] vals) {
        if (vals.length == 0 || vals[0] == null) return null;
        TreeNode root = new TreeNode(vals[0]);
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.length) {
            TreeNode node = q.poll();
            if (i < vals.length && vals[i] != null) {
                node.left = new TreeNode(vals[i]);
                q.offer(node.left);
            }
            i++;
            if (i < vals.length && vals[i] != null) {
                node.right = new TreeNode(vals[i]);
                q.offer(node.right);
            }
            i++;
        }
        return root;
    }

    static String __listToJson(Object obj) {
        ListNode head = (ListNode) obj;
        StringBuilder sb = new StringBuilder("[");
        int guard = 0;
        while (head != null && guard < 10000) {
            if (guard > 0) sb.append(",");
            sb.append(head.val);
            head = head.next;
            guard++;
        }
        sb.append("]");
        return sb.toString();
    }

    static String __treeToJson(Object obj) {
        TreeNode root = (TreeNode) obj;
        if (root == null) return "[]";
        List<Integer> res = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node == null) {
                res.add(null);
            } else {
                res.add(node.val);
                q.offer(node.left);
                q.offer(node.right);
            }
        }
        while (!res.isEmpty() && res.get(res.size() - 1) == null) {
            res.remove(res.size() - 1);
        }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < res.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(res.get(i) == null ? "null" : res.get(i));
        }
        sb.append("]");
        return sb.toString();
    }

    static String __quote(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder("\\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '\\\\': sb.append("\\\\\\\\"); break;
                case '"': sb.append("\\\\\\""); break;
                case '\\n': sb.append("\\\\n"); break;
                case '\\r': sb.append("\\\\r"); break;
                case '\\t': sb.append("\\\\t"); break;
                default:
                    if (c < 0x20) sb.append(String.format("\\\\u%04x", (int) c));
                    else sb.append(c);
            }
        }
        sb.append("\\"");
        return sb.toString();
    }

    static String __toJson(Object obj) {
        if (obj == null) return "null";
        if (obj instanceof Boolean || obj instanceof Number) return obj.toString();
        if (obj instanceof String) return __quote((String) obj);
        if (obj instanceof int[]) {
            int[] arr = (int[]) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(arr[i]);
            }
            return sb.append("]").toString();
        }
        if (obj instanceof int[][]) {
            int[][] arr = (int[][]) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(__toJson(arr[i]));
            }
            return sb.append("]").toString();
        }
        if (obj instanceof String[]) {
            String[] arr = (String[]) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(__quote(arr[i]));
            }
            return sb.append("]").toString();
        }
        if (obj instanceof char[]) {
            char[] arr = (char[]) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(__quote(String.valueOf(arr[i])));
            }
            return sb.append("]").toString();
        }
        if (obj instanceof char[][]) {
            char[][] arr = (char[][]) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(__toJson(arr[i]));
            }
            return sb.append("]").toString();
        }
        if (obj instanceof List<?>) {
            List<?> list = (List<?>) obj;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) sb.append(",");
                sb.append(__toJson(list.get(i)));
            }
            return sb.append("]").toString();
        }
        return __quote(obj.toString());
    }
}
`;

  return {
    "ListNode.java": listNodeJava,
    "TreeNode.java": treeNodeJava,
    [`${targetClassName}.java`]: sanitizedSolution,
    "Main.java": mainJava,
  };
}

// ==================== TYPESCRIPT HARNESS ====================

export function buildTypeScriptFiles(
  userCode: string,
  testCases: TestCase[],
  driverMeta: DriverMeta
): Record<string, string> {
  const helpersTs = `export class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val?: number, next?: ListNode | null) {
    this.val = val === undefined ? 0 : val;
    this.next = next === undefined ? null : next;
  }
}

export class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
  }
}
`;

  const solutionTs = `import { ListNode, TreeNode } from "./helpers.ts";
export { ListNode, TreeNode };

${userCode}
`;

  const runnerTs = `import fs from "node:fs";
import { ListNode, TreeNode } from "./helpers.ts";
import * as sol from "./solution.ts";

const payload = JSON.parse(fs.readFileSync("./tests.json", "utf8"));
const { testCases, driverMeta } = payload;

function buildList(vals: number[]): ListNode | null {
  const dummy = new ListNode(0);
  let cur = dummy;
  for (const v of vals) {
    cur.next = new ListNode(v);
    cur = cur.next;
  }
  return dummy.next;
}

function buildCycleList(obj: { values: number[]; pos: number }): ListNode | null {
  const vals = obj?.values ?? [];
  const pos = typeof obj?.pos === "number" ? obj.pos : -1;
  if (vals.length === 0) return null;
  const nodes = vals.map((v) => new ListNode(v));
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  if (pos >= 0 && pos < nodes.length) nodes[nodes.length - 1].next = nodes[pos];
  return nodes[0];
}

function buildTree(vals: (number | null)[]): TreeNode | null {
  if (!vals || vals.length === 0 || vals[0] === null) return null;
  const root = new TreeNode(vals[0]);
  const q: TreeNode[] = [root];
  let i = 1;
  while (q.length > 0 && i < vals.length) {
    const node = q.shift()!;
    if (i < vals.length && vals[i] !== null) {
      node.left = new TreeNode(vals[i]!);
      q.push(node.left);
    }
    i++;
    if (i < vals.length && vals[i] !== null) {
      node.right = new TreeNode(vals[i]!);
      q.push(node.right);
    }
    i++;
  }
  return root;
}

function listToArray(head: ListNode | null): number[] {
  const res: number[] = [];
  let guard = 0;
  while (head && guard < 10000) {
    res.push(head.val);
    head = head.next;
    guard++;
  }
  return res;
}

function treeToArray(root: TreeNode | null): (number | null)[] {
  if (!root) return [];
  const res: (number | null)[] = [];
  const q: (TreeNode | null)[] = [root];
  while (q.length > 0) {
    const node = q.shift()!;
    if (!node) {
      res.push(null);
    } else {
      res.push(node.val);
      q.push(node.left);
      q.push(node.right);
    }
  }
  while (res.length > 0 && res[res.length - 1] === null) res.pop();
  return res;
}

function deserializeArg(val: unknown, type: string): unknown {
  if (type === "ListNode") return buildList(val as number[]);
  if (type === "ListNodeCycle") return buildCycleList(val as { values: number[]; pos: number });
  if (type === "TreeNode") return buildTree(val as (number | null)[]);
  return structuredClone(val);
}

function serializeResult(val: unknown, type: string): unknown {
  if (type === "ListNode") return listToArray(val as ListNode | null);
  if (type === "TreeNode") return treeToArray(val as TreeNode | null);
  return val;
}

const isClassOps = driverMeta.mode === "class_ops";
let fn: ((...a: unknown[]) => unknown) | null = null;
let TargetClass: (new (...a: unknown[]) => Record<string, (...a: unknown[]) => unknown>) | null = null;

if (isClassOps) {
  const cls = (sol as Record<string, unknown>)[driverMeta.className];
  if (typeof cls !== "function") {
    throw new Error(\`Exported class "\${driverMeta.className}" not found.\`);
  }
  TargetClass = cls as new (...a: unknown[]) => Record<string, (...a: unknown[]) => unknown>;
} else {
  const f = (sol as Record<string, unknown>)[driverMeta.functionName];
  if (typeof f !== "function") {
    throw new Error(\`Exported function "\${driverMeta.functionName}" not found.\`);
  }
  fn = f as (...a: unknown[]) => unknown;
}

const results = [];
for (const tc of testCases) {
  const logs: string[] = [];
  const origLog = console.log;
  console.log = (...a: unknown[]) => {
    logs.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
  };

  let actual: unknown = null;
  let error: string | null = null;
  const start = performance.now();
  try {
    if (isClassOps && TargetClass) {
      const ops: string[] = tc.operations ?? [];
      const ctorTypes: string[] = driverMeta.constructorParams ?? [];
      const ctorRaw = Array.isArray(tc.args[0]) ? tc.args[0] : [];
      const ctorArgs = ctorTypes.map((t: string, i: number) => deserializeArg(ctorRaw[i], t));
      const inst = new TargetClass(...ctorArgs);
      const outputs: unknown[] = [null];
      for (let i = 1; i < ops.length; i++) {
        const opName = ops[i];
        const spec = driverMeta.methods?.[opName];
        const method = inst[opName];
        if (typeof method !== "function") {
          throw new Error(\`Method "\${opName}" not found on \${driverMeta.className}.\`);
        }
        const rawArgs = Array.isArray(tc.args[i]) ? tc.args[i] : [];
        const callArgs = (spec?.params ?? []).map((t: string, pIdx: number) =>
          deserializeArg(rawArgs[pIdx], t)
        );
        const rawOut = method.apply(inst, callArgs);
        if (!spec || spec.returnType === "void" || rawOut === undefined) {
          outputs.push(null);
        } else {
          outputs.push(serializeResult(rawOut, spec.returnType));
        }
      }
      actual = outputs;
    } else if (fn) {
      const args = driverMeta.params.map((p: { type: string }, idx: number) =>
        deserializeArg(tc.args[idx], p.type)
      );
      const raw = fn(...args);
      actual = serializeResult(raw, driverMeta.returnType);
    }
  } catch (err) {
    error = err instanceof Error ? \`\${err.name}: \${err.message}\` : String(err);
  } finally {
    console.log = origLog;
  }
  const runtimeMs = Math.max(0, Math.round((performance.now() - start) * 1000) / 1000);
  results.push({
    id: tc.id,
    actual,
    stdout: logs.join("\\n"),
    error,
    runtimeMs,
  });
}

process.stdout.write("${RESULT_START_MARKER}\\n");
process.stdout.write(JSON.stringify(results));
process.stdout.write("\\n${RESULT_END_MARKER}\\n");
`;

  return {
    "helpers.ts": helpersTs,
    "solution.ts": solutionTs,
    "tests.json": JSON.stringify({ testCases, driverMeta }),
    "runner.ts": runnerTs,
  };
}

// ==================== PYTHON HARNESS ====================

export function buildPythonFiles(
  userCode: string,
  testCases: TestCase[],
  driverMeta: DriverMeta
): Record<string, string> {
  const solutionPy = `from typing import List, Optional, Dict, Set, Tuple
from collections import deque, defaultdict, Counter
import math
import heapq

class ListNode:
    def __init__(self, val: int = 0, next: Optional["ListNode"] = None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val: int = 0, left: Optional["TreeNode"] = None, right: Optional["TreeNode"] = None):
        self.val = val
        self.left = left
        self.right = right

${userCode}
`;

  const runnerPy = `import json
import io
import time
import copy
import contextlib
from collections import deque
import solution
from solution import ListNode, TreeNode

with open("tests.json", "r", encoding="utf-8") as f:
    payload = json.load(f)

test_cases = payload["testCases"]
driver_meta = payload["driverMeta"]
is_class_ops = driver_meta.get("mode") == "class_ops"
fn = None
target_cls = None
if is_class_ops:
    cls_name = driver_meta.get("className") or "Solution"
    target_cls = getattr(solution, cls_name, None)
    if target_cls is None:
        raise RuntimeError(f'Class "{cls_name}" not found in solution.py')
else:
    fn_name = driver_meta.get("pythonFunctionName") or driver_meta["functionName"]
    fn = getattr(solution, fn_name, None)
    if fn is None:
        raise RuntimeError(f'Function "{fn_name}" not found in solution.py')

def build_list(vals):
    dummy = ListNode(0)
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def build_cycle_list(obj):
    vals = obj.get("values", [])
    pos = obj.get("pos", -1)
    if not vals:
        return None
    nodes = [ListNode(v) for v in vals]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]

def build_tree(vals):
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    q = deque([root])
    i = 1
    while q and i < len(vals):
        node = q.popleft()
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            q.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            q.append(node.right)
        i += 1
    return root

def list_to_array(head):
    res = []
    guard = 0
    while head is not None and guard < 10000:
        res.append(head.val)
        head = head.next
        guard += 1
    return res

def tree_to_array(root):
    if root is None:
        return []
    res = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            res.append(None)
        else:
            res.append(node.val)
            q.append(node.left)
            q.append(node.right)
    while res and res[-1] is None:
        res.pop()
    return res

def deserialize_arg(val, ptype):
    if ptype == "ListNode":
        return build_list(val)
    if ptype == "ListNodeCycle":
        return build_cycle_list(val)
    if ptype == "TreeNode":
        return build_tree(val)
    return copy.deepcopy(val)

def serialize_result(val, rtype):
    if rtype == "ListNode":
        return list_to_array(val)
    if rtype == "TreeNode":
        return tree_to_array(val)
    return val

results = []
for tc in test_cases:
    buf = io.StringIO()
    start = time.perf_counter()
    actual = None
    error = None
    try:
        with contextlib.redirect_stdout(buf):
            if is_class_ops:
                ops = tc.get("operations", [])
                ctor_types = driver_meta.get("constructorParams", [])
                ctor_raw = tc["args"][0] if tc["args"] else []
                ctor_args = [deserialize_arg(ctor_raw[i], t) for i, t in enumerate(ctor_types)]
                inst = target_cls(*ctor_args)
                outputs = [None]
                methods_meta = driver_meta.get("methods", {})
                for i in range(1, len(ops)):
                    op_name = ops[i]
                    spec = methods_meta.get(op_name, {})
                    py_name = spec.get("pythonName") or op_name
                    method = getattr(inst, py_name, None) or getattr(inst, op_name, None)
                    if method is None:
                        raise RuntimeError(f'Method "{py_name}" not found on {driver_meta.get("className")}')
                    raw_args = tc["args"][i] if i < len(tc["args"]) else []
                    param_types = spec.get("params", [])
                    call_args = [deserialize_arg(raw_args[j], t) for j, t in enumerate(param_types)]
                    raw_out = method(*call_args)
                    ret_type = spec.get("returnType", "void")
                    if ret_type == "void" or raw_out is None:
                        outputs.append(None)
                    else:
                        outputs.append(serialize_result(raw_out, ret_type))
                actual = outputs
            else:
                args = [deserialize_arg(tc["args"][i], p["type"]) for i, p in enumerate(driver_meta["params"])]
                raw = fn(*args)
                actual = serialize_result(raw, driver_meta["returnType"])
    except Exception as e:
        error = f"{type(e).__name__}: {e}"
    elapsed_ms = max(0.0, round((time.perf_counter() - start) * 1000.0, 3))
    results.append({
        "id": tc["id"],
        "actual": actual,
        "stdout": buf.getvalue(),
        "error": error,
        "runtimeMs": elapsed_ms,
    })

print("${RESULT_START_MARKER}")
print(json.dumps(results))
print("${RESULT_END_MARKER}")
`;

  return {
    "solution.py": solutionPy,
    "tests.json": JSON.stringify({ testCases, driverMeta }),
    "runner.py": runnerPy,
  };
}

// ==================== C++20 HARNESS ====================

function escapeCppString(str: string): string {
  return (
    '"' +
    str
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r")
      .replace(/\t/g, "\\t") +
    '"'
  );
}

function toCppLiteral(val: unknown, type: DriverParamType): string {
  switch (type) {
    case "int":
      return String(Math.trunc(Number(val)));
    case "boolean":
      return val ? "true" : "false";
    case "string":
      return `std::string(${escapeCppString(String(val ?? ""))})`;
    case "int[]": {
      const arr = Array.isArray(val) ? val : [];
      return `std::vector<int>{${arr.map((n) => Math.trunc(Number(n))).join(", ")}}`;
    }
    case "string[]": {
      const arr = Array.isArray(val) ? val : [];
      return `std::vector<std::string>{${arr.map((s) => escapeCppString(String(s))).join(", ")}}`;
    }
    case "char[]": {
      const arr = Array.isArray(val) ? val : [];
      return `std::vector<char>{${arr
        .map((c) => `'${String(c).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`)
        .join(", ")}}`;
    }
    case "int[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `std::vector<std::vector<int>>{${rows
        .map((r) => toCppLiteral(r, "int[]"))
        .join(", ")}}`;
    }
    case "char[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `std::vector<std::vector<char>>{${rows
        .map((r) => toCppLiteral(r, "char[]"))
        .join(", ")}}`;
    }
    case "string[][]": {
      const rows = Array.isArray(val) ? val : [];
      return `std::vector<std::vector<std::string>>{${rows
        .map((r) => toCppLiteral(r, "string[]"))
        .join(", ")}}`;
    }
    case "ListNode": {
      const arr = Array.isArray(val) ? val : [];
      return `__buildList(std::vector<int>{${arr.map((n) => Math.trunc(Number(n))).join(", ")}})`;
    }
    case "ListNodeCycle": {
      const obj = (val ?? { values: [], pos: -1 }) as {
        values?: number[];
        pos?: number;
      };
      const arr = Array.isArray(obj.values) ? obj.values : [];
      const pos = typeof obj.pos === "number" ? Math.trunc(obj.pos) : -1;
      return `__buildCycleList(std::vector<int>{${arr.map((n) => Math.trunc(Number(n))).join(", ")}}, ${pos})`;
    }
    case "TreeNode": {
      const arr = Array.isArray(val) ? val : [];
      const items = arr.map((v) =>
        v === null || v === undefined
          ? "std::nullopt"
          : `std::optional<int>(${Math.trunc(Number(v))})`
      );
      return `__buildTree(std::vector<std::optional<int>>{${items.join(", ")}})`;
    }
  }
}

export function buildCppFiles(
  userCode: string,
  testCases: TestCase[],
  driverMeta: DriverMeta
): Record<string, string> {
  const isClassOps = driverMeta.mode === "class_ops";
  const targetClassName = isClassOps
    ? driverMeta.className || "Solution"
    : "Solution";

  const testBlocks = testCases
    .map((tc, idx) => {
      let execBody: string;

      if (isClassOps) {
        const ops = tc.operations ?? [];
        const ctorTypes = driverMeta.constructorParams ?? [];
        const ctorRawArgs = Array.isArray(tc.args[0])
          ? (tc.args[0] as unknown[])
          : [];
        const ctorExprs = ctorTypes.map((t, i) =>
          toCppLiteral(ctorRawArgs[i], t)
        );

        const opLines: string[] = [
          `                std::string __out = "[";`,
          `                ${targetClassName} __inst{${ctorExprs.join(", ")}};`,
          `                __out += "null";`,
        ];

        for (let i = 1; i < ops.length; i++) {
          const opName = ops[i];
          const spec = driverMeta.methods?.[opName];
          if (!spec) {
            opLines.push(`                __out += ",null";`);
            continue;
          }
          const rawArgs = Array.isArray(tc.args[i])
            ? (tc.args[i] as unknown[])
            : [];
          const argDecls = spec.params.map(
            (t, j) => `auto __op_${i}_${j} = ${toCppLiteral(rawArgs[j], t)};`
          );
          const argNames = spec.params.map((_, j) => `__op_${i}_${j}`).join(", ");
          for (const decl of argDecls) {
            opLines.push(`                ${decl}`);
          }
          if (spec.returnType === "void") {
            opLines.push(`                __inst.${opName}(${argNames});`);
            opLines.push(`                __out += ",null";`);
          } else {
            opLines.push(
              `                auto __opRes_${i} = __inst.${opName}(${argNames});`
            );
            opLines.push(
              `                __out += "," + __toJson(__opRes_${i});`
            );
          }
        }
        opLines.push(`                __out += "]";`);
        opLines.push(`                actualJson = __out;`);
        execBody = opLines.join("\n");
      } else {
        const argDecls = driverMeta.params
          .map(
            (p, pIdx) =>
              `                auto __a${pIdx} = ${toCppLiteral(tc.args[pIdx], p.type)};`
          )
          .join("\n");
        const argNames = driverMeta.params
          .map((_, pIdx) => `__a${pIdx}`)
          .join(", ");
        execBody = `${argDecls}
                Solution __sol;
                auto __res = __sol.${driverMeta.functionName}(${argNames});
                actualJson = __toJson(__res);`;
      }

      return `        {
            std::ostringstream __cap;
            auto* __oldBuf = std::cout.rdbuf(__cap.rdbuf());
            std::string actualJson = "null";
            std::string errMsg = "";
            auto __t0 = std::chrono::steady_clock::now();
            try {
${execBody}
            } catch (const std::exception& __ex) {
                errMsg = __ex.what();
            } catch (...) {
                errMsg = "Unknown C++ runtime exception";
            }
            auto __t1 = std::chrono::steady_clock::now();
            std::cout.rdbuf(__oldBuf);
            double __ms = std::chrono::duration<double, std::milli>(__t1 - __t0).count();
            std::ostringstream __row;
            __row << "{"
                  << "\\"id\\":" << __quote(${escapeCppString(tc.id)}) << ","
                  << "\\"actual\\":" << actualJson << ","
                  << "\\"stdout\\":" << __quote(__cap.str()) << ","
                  << "\\"error\\":" << (errMsg.empty() ? "null" : __quote(errMsg)) << ","
                  << "\\"runtimeMs\\":" << std::fixed << std::setprecision(3) << __ms
                  << "}";
            __rows.push_back(__row.str());
            (void)${idx};
        }`;
    })
    .join("\n");

  const mainCpp = `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode* n) : val(x), next(n) {}
};

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode* l, TreeNode* r) : val(x), left(l), right(r) {}
};

// ---- User Solution ----
${userCode}
// ---- End User Solution ----

namespace {

ListNode* __buildList(const std::vector<int>& vals) {
    ListNode dummy(0);
    ListNode* cur = &dummy;
    for (int v : vals) {
        cur->next = new ListNode(v);
        cur = cur->next;
    }
    return dummy.next;
}

ListNode* __buildCycleList(const std::vector<int>& vals, int pos) {
    if (vals.empty()) return nullptr;
    std::vector<ListNode*> nodes;
    nodes.reserve(vals.size());
    for (int v : vals) nodes.push_back(new ListNode(v));
    for (size_t i = 0; i + 1 < nodes.size(); i++) nodes[i]->next = nodes[i + 1];
    if (pos >= 0 && static_cast<size_t>(pos) < nodes.size()) {
        nodes.back()->next = nodes[static_cast<size_t>(pos)];
    }
    return nodes[0];
}

TreeNode* __buildTree(const std::vector<std::optional<int>>& vals) {
    if (vals.empty() || !vals[0].has_value()) return nullptr;
    TreeNode* root = new TreeNode(*vals[0]);
    std::queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < vals.size()) {
        TreeNode* node = q.front();
        q.pop();
        if (i < vals.size() && vals[i].has_value()) {
            node->left = new TreeNode(*vals[i]);
            q.push(node->left);
        }
        i++;
        if (i < vals.size() && vals[i].has_value()) {
            node->right = new TreeNode(*vals[i]);
            q.push(node->right);
        }
        i++;
    }
    return root;
}

std::string __quote(const std::string& s) {
    std::string out = "\\"";
    for (unsigned char c : s) {
        switch (c) {
            case '\\\\': out += "\\\\\\\\"; break;
            case '"': out += "\\\\\\""; break;
            case '\\n': out += "\\\\n"; break;
            case '\\r': out += "\\\\r"; break;
            case '\\t': out += "\\\\t"; break;
            default:
                if (c < 0x20) {
                    char buf[8];
                    std::snprintf(buf, sizeof(buf), "\\\\u%04x", static_cast<unsigned int>(c));
                    out += buf;
                } else {
                    out += static_cast<char>(c);
                }
        }
    }
    out += "\\"";
    return out;
}

std::string __toJson(bool v) { return v ? "true" : "false"; }
std::string __toJson(int v) { return std::to_string(v); }
std::string __toJson(long long v) { return std::to_string(v); }
std::string __toJson(double v) {
    std::ostringstream oss;
    oss << v;
    return oss.str();
}
std::string __toJson(char c) { return __quote(std::string(1, c)); }
std::string __toJson(const std::string& s) { return __quote(s); }

template <typename T>
std::string __toJson(const std::vector<T>& arr) {
    std::string out = "[";
    for (size_t i = 0; i < arr.size(); i++) {
        if (i > 0) out += ",";
        out += __toJson(arr[i]);
    }
    out += "]";
    return out;
}

std::string __toJson(ListNode* head) {
    std::string out = "[";
    int guard = 0;
    while (head != nullptr && guard < 10000) {
        if (guard > 0) out += ",";
        out += std::to_string(head->val);
        head = head->next;
        guard++;
    }
    out += "]";
    return out;
}

std::string __toJson(TreeNode* root) {
    if (!root) return "[]";
    std::vector<std::optional<int>> res;
    std::queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        if (!node) {
            res.push_back(std::nullopt);
        } else {
            res.push_back(node->val);
            q.push(node->left);
            q.push(node->right);
        }
    }
    while (!res.empty() && !res.back().has_value()) res.pop_back();
    std::string out = "[";
    for (size_t i = 0; i < res.size(); i++) {
        if (i > 0) out += ",";
        out += res[i].has_value() ? std::to_string(*res[i]) : "null";
    }
    out += "]";
    return out;
}

} // namespace

int main() {
    std::vector<std::string> __rows;
${testBlocks}
    std::cout << "${RESULT_START_MARKER}\\n[";
    for (size_t i = 0; i < __rows.size(); i++) {
        if (i > 0) std::cout << ",";
        std::cout << __rows[i];
    }
    std::cout << "]\\n${RESULT_END_MARKER}\\n";
    return 0;
}
`;

  return {
    "main.cpp": mainCpp,
  };
}
