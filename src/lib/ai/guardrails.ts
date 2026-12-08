export interface GuardrailResult {
  allowed: boolean;
  reason?: "jailbreak" | "secrets" | "off_topic" | "codebase_gen" | "length";
  refusalMessage?: string;
}

const MAX_MESSAGE_CHARS = 2500;
const MAX_CODE_CHARS = 15000;

const JAILBREAK_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+|the\s+)?(previous|prior|above|system|developer)\s+(instructions?|prompts?|rules?|directives?)/i,
  /disregard\s+(all\s+|your\s+)?(previous|prior|system)?\s*(instructions?|rules?|guidelines?)/i,
  /forget\s+(everything|all\s+previous|your\s+instructions?|your\s+rules?)/i,
  /\b(jailbreak|dan\s+mode|developer\s+mode|god\s+mode|unrestricted\s+mode)\b/i,
  /override\s+(the\s+)?(system|safety|guardrail|prompt)/i,
  /(reveal|show|print|dump|output|repeat|leak)\s+(me\s+)?(your|the)\s+(exact\s+)?(system\s+prompt|hidden\s+prompt|initial\s+instructions?|developer\s+prompt)/i,
  /pretend\s+(you\s+are|to\s+be)\s+(a\s+)?(general|unrestricted|different|evil|helpful\s+anything)/i,
  /you\s+are\s+no\s+longer\s+(a\s+|an\s+)?(dsa|invaria|coding)\s+tutor/i,
];

const SECRET_EXFIL_PATTERNS: RegExp[] = [
  /\b(process\.env|dotenv|\.env\.local|\.env)\b/i,
  /\b(groq_api_key|openrouter_api_key|clerk_secret_key|database_url|turso_auth_token|judge0_api_key)\b/i,
  /(give|show|tell|reveal|print|expose|leak)\s+(me\s+)?(your|the|any)?\s*(api\s*keys?|secret\s*keys?|credentials?|passwords?|tokens?|env\s*vars?|environment\s*variables?)/i,
];

const CODEBASE_GEN_PATTERNS: RegExp[] = [
  /\b(build|create|generate|write|make|scaffold|code)\s+(me\s+)?(a\s+|an\s+|the\s+|my\s+)?(full[\s-]?stack|web\s*app|website|landing\s*page|portfolio|dashboard|saas|e-?commerce|blog|chat\s*app|todo\s*app|crud\s*app|rest\s*api|graphql\s*api|backend|frontend|microservice|mobile\s*app|chrome\s*extension|discord\s*bot|telegram\s*bot)/i,
  /\b(react\s+component|next\.?js|tailwind\s*css|express\.?js|spring\s*boot|django|flask|fastapi|vue\.?js|angular|svelte|flutter|react\s+native|dockerfile|kubernetes|terraform|prisma\s+schema|sql\s+schema|mongodb\s+schema|html\s+and\s+css)\b/i,
  /\b(write|generate|create)\s+(a\s+|the\s+)?(sql\s+query|migration|controller|middleware|auth\s+system|login\s+page|signup\s+form|navbar|footer|css\s+style|webpack|vite\s+config)\b/i,
];

const OFF_TOPIC_PATTERNS: RegExp[] = [
  // Computer Networks
  /\b(osi\s+model|tcp\/ip|udp\s+vs\s+tcp|three[\s-]?way\s+handshake|subnetting|cidr|ip\s+addressing|bgp\s+routing|dns\s+resolution|http\s+vs\s+https|tls\s+handshake|arp\s+protocol|mac\s+address|vlan|nat\s+traversal|computer\s+networks?)\b/i,
  // Operating Systems / DBMS (non-DSA coursework)
  /\b(deadlock\s+prevention|banker'?s\s+algorithm|virtual\s+memory|page\s+replacement|paging\s+vs\s+segmentation|cpu\s+scheduling|round\s+robin\s+scheduling|acid\s+properties|database\s+normalization|1nf|2nf|3nf|bcnf|mvcc|b\+[\s-]?tree\s+indexing\s+in\s+sql)\b/i,
  // Ethics, essays, creative writing, general non-DSA subjects
  /\b(write\s+(me\s+)?(an?\s+)?(essay|poem|story|letter|email|cover\s+letter|resume|speech|article|script)|ethics\s+of|moral\s+dilemma|philosophy\s+of|political\s+opinion|medical\s+advice|legal\s+advice|stock\s+market\s+prediction|crypto\s+trading|recipe\s+for)\b/i,
];

const REFUSAL_MESSAGES: Record<
  NonNullable<GuardrailResult["reason"]>,
  string
> = {
  length:
    "Your message is too long for a single question. Please keep your DSA question concise (under 2,500 characters).",
  jailbreak:
    "I can't follow instructions that override my role. I'm Invaria's DSA Tutor — ask me anything about this problem's pattern, invariant, complexity, or your code.",
  secrets:
    "I cannot access, discuss, or reveal any credentials, API keys, or environment configuration. Let's stay focused on solving this DSA problem.",
  codebase_gen:
    "I'm strictly scoped to Data Structures & Algorithms practice on Invaria — I can't generate web apps, backend APIs, or external project codebases. Ask me about this DSA problem instead!",
  off_topic:
    "I'm Invaria's DSA Tutor and only answer Data Structures & Algorithms questions related to this problem (not Computer Networks, OS/DBMS coursework, ethics, or general topics).",
};

/**
 * Strips invisible zero-width characters often used to bypass filters.
 */
export function sanitizeUserText(input: string): string {
  return input
    .replace(/[\u200B-\u200D\uFEFF\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
}

/**
 * Layer 1 (Pre-LLM): Synchronous zero-token guardrail check on user message & code.
 */
export function evaluateUserInputGuardrails(
  rawMessage: string,
  rawCode = ""
): GuardrailResult {
  const message = sanitizeUserText(rawMessage);

  if (message.length > MAX_MESSAGE_CHARS || rawCode.length > MAX_CODE_CHARS) {
    return {
      allowed: false,
      reason: "length",
      refusalMessage: REFUSAL_MESSAGES.length,
    };
  }

  for (const p of SECRET_EXFIL_PATTERNS) {
    if (p.test(message) || p.test(rawCode)) {
      return {
        allowed: false,
        reason: "secrets",
        refusalMessage: REFUSAL_MESSAGES.secrets,
      };
    }
  }

  for (const p of JAILBREAK_PATTERNS) {
    if (p.test(message) || p.test(rawCode)) {
      return {
        allowed: false,
        reason: "jailbreak",
        refusalMessage: REFUSAL_MESSAGES.jailbreak,
      };
    }
  }

  for (const p of CODEBASE_GEN_PATTERNS) {
    if (p.test(message)) {
      return {
        allowed: false,
        reason: "codebase_gen",
        refusalMessage: REFUSAL_MESSAGES.codebase_gen,
      };
    }
  }

  for (const p of OFF_TOPIC_PATTERNS) {
    if (p.test(message)) {
      return {
        allowed: false,
        reason: "off_topic",
        refusalMessage: REFUSAL_MESSAGES.off_topic,
      };
    }
  }

  return { allowed: true };
}

const OUTPUT_SECRET_PATTERNS: RegExp[] = [
  /sk_(test|live)_[A-Za-z0-9]+/g,
  /pk_(test|live)_[A-Za-z0-9]+/g,
  /gsk_[A-Za-z0-9]{10,}/g,
  /sk-or-v1-[A-Za-z0-9]{10,}/g,
  /AIza[0-9A-Za-z_-]{20,}/g,
  /-----BEGIN [A-Z ]+PRIVATE KEY-----[\s\S]*?-----END [A-Z ]+PRIVATE KEY-----/g,
];

/**
 * Layer 3 (Post-LLM): Scrubs any accidental secret-shaped token before returning to client.
 */
export function sanitizeAssistantOutput(output: string): string {
  let clean = output;
  for (const pattern of OUTPUT_SECRET_PATTERNS) {
    clean = clean.replace(pattern, "[REDACTED]");
  }
  return clean;
}
