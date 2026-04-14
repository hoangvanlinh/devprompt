import * as vscode from "vscode";
import * as path from "path";
import { PromptContext, CodeKind } from "./templates";

// ─── Types ─────────────────────────────────────────────────────────────────────

/** Detected framework hint derived from import patterns in the file. */
export type FrameworkHint =
  | "Flutter"
  | "React"
  | "Vue"
  | "Angular"
  | "Express"
  | "NestJS"
  | "Django"
  | "FastAPI"
  | "None";

/** Extended context returned by extractContext. */
export interface ExtractedContext extends PromptContext {
  /** Raw VS Code languageId (e.g. "javascriptreact"). */
  rawLanguageId: string;
  /** Detected framework, or "None" if unrecognised. */
  framework: FrameworkHint;
  /** True when the user has an active text selection; false = whole file used. */
  hasSelection: boolean;
  /** 1-based start line of the selection (or 1 when using the whole file). */
  selectionStartLine: number;
  /** 1-based end line of the selection (or total line count for whole file). */
  selectionEndLine: number;
}

// ─── Code-kind detection ────────────────────────────────────────────────────

const KIND_PATTERNS: Array<{ kind: CodeKind; pattern: RegExp }> = [
  // Flutter widgets — must run before the generic class rule
  {
    kind: "widget",
    pattern: /class\s+\w+\s+extends\s+(Stateless|Stateful|State<|Hook|Consumer|Inherited)Widget/m,
  },
  // Interface / protocol / trait
  {
    kind: "interface",
    pattern: /^\s*(?:export\s+|public\s+)?(?:interface|protocol|trait)\s+\w/m,
  },
  // Enum
  {
    kind: "enum",
    pattern: /^\s*(?:export\s+|public\s+)?enum\s+\w/m,
  },
  // Class / struct / impl — export, access modifiers, language-specific keywords
  {
    kind: "class",
    pattern: /^\s*(?:(?:export|public|private|protected|internal|abstract|final|sealed|data|open|pub)\s+)*(?:class|struct|impl)\s+\w/m,
  },
  // Method: function-like code with leading indentation (inside a class body)
  {
    kind: "method",
    pattern: /^[ \t]+(?:(?:public|private|protected|internal|static|final|override|async|abstract)\s+)*(?:(?:def|func|fun|fn|function)\s+\w|\w[\w<>\[\]]+\s+\w+\s*\()/m,
  },
  // Top-level function: keyword-based (all langs) or arrow/lambda expression
  {
    kind: "function",
    pattern: /^\s*(?:(?:export|pub)\s+(?:default\s+)?)?(?:async\s+)?(?:def|func|fun|fn|function)\s+\w|^\s*(?:export\s+)?(?:const|let|var)\s+\w+\s*=\s*(?:async\s+)?(?:\(|[\w]+\s*=>)/m,
  },
];

function detectCodeKind(code: string, hasSelection: boolean): CodeKind {
  if (!hasSelection) { return "file"; }
  // Only scan the first 400 chars for speed
  const head = code.slice(0, 400);
  for (const { kind, pattern } of KIND_PATTERNS) {
    if (pattern.test(head)) { return kind; }
  }
  return "snippet";
}

// ─── Language ID → display name ────────────────────────────────────────────────

const LANGUAGE_ALIASES: Readonly<Record<string, string>> = {
  javascriptreact: "JavaScript",
  typescriptreact: "TypeScript",
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  dart: "Dart",
  go: "Go",
  rust: "Rust",
  java: "Java",
  "c++": "C++",
  c: "C",
  csharp: "C#",
  ruby: "Ruby",
  swift: "Swift",
  kotlin: "Kotlin",
  php: "PHP",
  shellscript: "Bash",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  json: "JSON",
  yaml: "YAML",
  markdown: "Markdown",
};

// ─── Framework detection ────────────────────────────────────────────────────────

/**
 * Scans import/require statements in the document text for well-known
 * framework signatures. Only the first match is returned.
 */
const FRAMEWORK_PATTERNS: Array<{ hint: FrameworkHint; pattern: RegExp }> = [
  { hint: "Flutter",  pattern: /package:flutter\//               },
  { hint: "React",    pattern: /from\s+['"]react['"]/            },
  { hint: "Vue",      pattern: /from\s+['"]vue['"]/              },
  { hint: "Angular",  pattern: /from\s+['"]@angular\//          },
  { hint: "NestJS",   pattern: /from\s+['"]@nestjs\//           },
  { hint: "Express",  pattern: /require\(['"]express['"]\)|from\s+['"]express['"]/ },
  { hint: "FastAPI",  pattern: /from\s+fastapi\b/                },
  { hint: "Django",   pattern: /from\s+django\b|import\s+django\b/ },
];

function detectFramework(documentText: string): FrameworkHint {
  for (const { hint, pattern } of FRAMEWORK_PATTERNS) {
    if (pattern.test(documentText)) {
      return hint;
    }
  }
  return "None";
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

function resolveLanguage(rawId: string): string {
  return (
    LANGUAGE_ALIASES[rawId] ??
    rawId.charAt(0).toUpperCase() + rawId.slice(1)
  );
}

// ─── Public API ─────────────────────────────────────────────────────────────────

/**
 * Extracts structured context from the active VS Code text editor.
 *
 * - When the user has a selection, `selectedCode` contains only that range.
 * - When there is no selection, `selectedCode` contains the entire document.
 * - Framework is inferred by scanning the full document text for known import patterns.
 */
export function extractContext(editor: vscode.TextEditor): ExtractedContext {
  const { document, selection } = editor;

  const rawLanguageId = document.languageId;
  const language = resolveLanguage(rawLanguageId);
  const fullText = document.getText();

  const hasSelection = !selection.isEmpty;
  const selectedCode = hasSelection
    ? document.getText(selection)
    : fullText;

  const selectionStartLine = hasSelection
    ? selection.start.line + 1        // convert 0-based → 1-based
    : 1;
  const selectionEndLine = hasSelection
    ? selection.end.line + 1
    : document.lineCount;

  const fileName = path.basename(document.fileName);
  const framework = detectFramework(fullText);
  const codeKind = detectCodeKind(selectedCode, hasSelection);

  return {
    // PromptContext fields
    language,
    selectedCode,
    fileName,
    codeKind,
    // Extended fields
    rawLanguageId,
    framework,
    hasSelection,
    selectionStartLine,
    selectionEndLine,
  };
}

/**
 * Safe wrapper: returns `undefined` when no editor is open instead of
 * throwing. Use this in contexts where an open editor is not guaranteed.
 */
export function tryExtractContext(): ExtractedContext | undefined {
  const editor = vscode.window.activeTextEditor;
  return editor ? extractContext(editor) : undefined;
}
