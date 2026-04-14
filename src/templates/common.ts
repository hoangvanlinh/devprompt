// templates/common.ts
// ─────────────────────────────────────────────────────────────────────────────
// Shared types, helpers, intent metadata, and generic fallback builders.
// Language-specific builders live in dart.ts / javascript.ts / python.ts.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Core types ───────────────────────────────────────────────────────────────

/** All supported prompt intents. Add a new member here to introduce a new action. */
export type Intent =
  | "fix_bug"
  | "refactor"
  | "explain"
  | "test"
  | "optimize";

/** Detected kind of the selected code block. */
export type CodeKind =
  | "widget"      // Flutter StatelessWidget / StatefulWidget / etc.
  | "class"       // class, struct, impl
  | "function"    // top-level function / free function
  | "method"      // function inside a class body
  | "interface"   // interface, protocol, trait
  | "enum"        // enum
  | "file"        // whole file (no selection)
  | "snippet";    // unrecognised selection

/** Editor context injected into every prompt builder. */
export interface PromptContext {
  /** Human-readable language name, e.g. "Dart", "JavaScript", "Python". */
  language: string;
  /** Active selection text, or the full file when nothing is selected. */
  selectedCode: string;
  /** Base name of the active file, e.g. "widget.dart". */
  fileName: string;
  /** Detected kind of the selected code (class, function, widget, etc.). */
  codeKind: CodeKind;
}

/** A function that receives editor context and returns a complete prompt string. */
export type PromptBuilder = (ctx: PromptContext) => string;

/** One language-specific builder attached to a template. */
export interface TemplateVariant {
  /** Matches PromptContext.language, e.g. "Dart", "JavaScript", "Python". */
  language: string;
  build: PromptBuilder;
}

/**
 * A complete prompt template: UI metadata + language variants + generic fallback.
 *
 * Resolution order (handled by promptEngine.generatePrompt):
 *   1. First variant whose `language` === context.language
 *   2. `fallback` — always present; works for any language
 */
export interface PromptTemplate {
  id: Intent;
  label: string;
  description: string;
  variants: TemplateVariant[];
  fallback: PromptBuilder;
}

// ─── Shared builder helpers ───────────────────────────────────────────────────

export const codeBlock = (lang: string, code: string): string =>
  `\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``;

export const header = (ctx: PromptContext): string =>
  `File: \`${ctx.fileName}\`\n`;

// ─── Intent UI metadata ───────────────────────────────────────────────────────

export interface IntentMeta {
  label: string;
  description: string;
}

export const INTENT_META: Record<Intent, IntentMeta> = {
  fix_bug: {
    label: "$(wrench) Fix Bug",
    description: "Find and fix the bug in the selected code",
  },
  refactor: {
    label: "$(symbol-misc) Refactor",
    description: "Refactor for readability, maintainability, and performance",
  },
  explain: {
    label: "$(book) Explain Code",
    description: "Get a plain-English explanation of the selected code",
  },
  test: {
    label: "$(beaker) Write Tests",
    description: "Write unit tests covering happy paths and edge cases",
  },
  optimize: {
    label: "$(dashboard) Optimize Performance",
    description: "Identify bottlenecks and improve time/space complexity",
  },
};

// ─── Generic fallback builders (no language-specific wording) ─────────────────
// Used when no language variant matches. Should remain neutral and universal.

export const FALLBACK_BUILDERS: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` [${ctx.codeKind}]\nFix the bug. Return root cause + fixed code with inline comments.\n\n${codeBlock(ctx.language, ctx.selectedCode)}`,
  refactor: (ctx) => `File: \`${ctx.fileName}\` [${ctx.codeKind}]\nRefactor to idiomatic ${ctx.language}. Annotate each change.\n\n${codeBlock(ctx.language, ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` [${ctx.codeKind}]\nExplain: purpose, key concepts, patterns, gotchas.\n\n${codeBlock(ctx.language, ctx.selectedCode)}`,
  test:     (ctx) => `File: \`${ctx.fileName}\` [${ctx.codeKind}]\nWrite unit tests (AAA). Cover happy paths, edge cases, exceptions.\n\n${codeBlock(ctx.language, ctx.selectedCode)}`,
  optimize: (ctx) => `File: \`${ctx.fileName}\` [${ctx.codeKind}]\nOptimize. Return improved code + Big-O before/after.\n\n${codeBlock(ctx.language, ctx.selectedCode)}`,
};

// ─── Prompt variant sub-options (shown after intent selection) ────────────────

/** A selectable variant that post-processes the base prompt string. */
export interface PromptVariant {
  id: string;
  label: string;
  description: string;
  /** Receives the base prompt and returns the final prompt. */
  modify: (base: string) => string;
}

const noop = (p: string): string => p;
const append = (extra: string) => (p: string): string => `${p}\n\n${extra}`;

export const INTENT_VARIANTS: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",    label: "$(wrench) Default",           description: "Fix with root cause + inline comments",            modify: noop },
    { id: "stepbystep", label: "$(search) Step-by-step",      description: "Trace execution → identify failure → fix",         modify: append("Think step-by-step: trace execution, identify the exact failure point, then provide the fix.") },
    { id: "fix_test",   label: "$(beaker) Fix + test",        description: "Fix + add a minimal failing test",                 modify: append("Also write a minimal test that would have caught this bug.") },
    { id: "root_only",  label: "$(info) Root cause only",     description: "Explain root cause — no fix yet",                  modify: append("Do NOT provide a fix yet — only explain the root cause in detail.") },
    { id: "diff",       label: "$(git-commit) As diff",       description: "Return a unified diff (--- before / +++ after)",   modify: append("Return the fix as a unified diff (--- before, +++ after).") },
  ],
  refactor: [
    { id: "default",     label: "$(symbol-misc) Default",         description: "Idiomatic refactor with annotations",              modify: noop },
    { id: "readability", label: "$(eye) Readability",             description: "Improve naming, reduce nesting, clarify intent",   modify: append("Priority: readability. Improve naming, reduce nesting, and clarify intent.") },
    { id: "performance", label: "$(dashboard) Performance",       description: "Target O-complexity and memory improvements",      modify: append("Priority: performance. Target algorithmic complexity and memory efficiency.") },
    { id: "pattern",     label: "$(symbol-class) Design pattern", description: "Suggest then apply the most suitable pattern",     modify: append("Identify the most suitable design pattern for this code, then refactor to apply it. Explain why.") },
    { id: "rewrite",     label: "$(refresh) Full rewrite",        description: "Rewrite from scratch, preserve public API",        modify: append("Rewrite from scratch while preserving the public API. Explain key architectural decisions.") },
  ],
  explain: [
    { id: "default",  label: "$(book) Default",               description: "Purpose, concepts, patterns, gotchas",             modify: noop },
    { id: "simple",   label: "$(mortar-board) Beginner",      description: "Simple language, no jargon, use analogies",        modify: append("Explain to a junior developer. Avoid jargon; use analogies where helpful.") },
    { id: "deepdive", label: "$(telescope) Deep dive",        description: "All internals, edge cases, non-obvious behavior",  modify: append("Go deep: cover internal mechanics, edge cases, gotchas, and non-obvious behavior.") },
    { id: "lineby",   label: "$(list-ordered) Line-by-line",  description: "Walk through each significant line",               modify: append("Walk through line by line. For each key line, explain what it does and why.") },
    { id: "diagram",  label: "$(circuit-board) With diagram", description: "Include ASCII flow or data diagram",               modify: append("Include an ASCII diagram showing data flow, call structure, or state transitions.") },
  ],
  test: [
    { id: "default",     label: "$(beaker) Default",          description: "Unit tests, AAA, happy paths + edge cases",        modify: noop },
    { id: "edge",        label: "$(shield) Edge cases",       description: "Focus on boundaries, null, empty, error paths",    modify: append("Focus heavily on edge cases: boundary values, null/empty inputs, concurrent access, and exceptions.") },
    { id: "mocks",       label: "$(gear) Full mock setup",    description: "Include complete mock and fixture scaffolding",     modify: append("Include full mock and fixture setup. Show how to inject dependencies for isolated testing.") },
    { id: "integration", label: "$(play) Integration",        description: "Test real interactions between components",         modify: append("Write integration tests: test real interactions between components, not just isolated unit behavior.") },
    { id: "tdd",         label: "$(debug) TDD style",         description: "List test cases first, then write test code",      modify: append("Use TDD style: first list all test cases with expected behaviors, then write the test code.") },
  ],
  optimize: [
    { id: "default", label: "$(dashboard) Default",           description: "General optimization + Big-O before/after",        modify: noop },
    { id: "memory",  label: "$(zap) Memory",                  description: "Reduce allocations and memory footprint",          modify: append("Focus on memory: reduce heap allocations, avoid copies, use pooling where applicable.") },
    { id: "time",    label: "$(pulse) Time complexity",       description: "Improve Big-O with better algorithms or structures", modify: append("Focus on time complexity: improve algorithms, choose better data structures, reduce iterations.") },
    { id: "scale",   label: "$(server) Scalability",          description: "Handle large inputs and high concurrency",         modify: append("Optimize for scale: large inputs, high concurrency, or distributed execution.") },
    { id: "profile", label: "$(search) Profiling guide",      description: "What to measure and which tools to use",           modify: append("Instead of optimizing directly, give a profiling guide: key metrics, tools, and likely hotspots.") },
  ],
};
