// templates/index.ts
// ─────────────────────────────────────────────────────────────────────────────
// Assembles all language builders + intent metadata + fallbacks into the final
// PromptTemplate registry. This is the only file consumers should import from.
// ─────────────────────────────────────────────────────────────────────────────

import {
  Intent,
  PromptBuilder,
  PromptVariant,
  PromptTemplate,
  TemplateVariant,
  INTENT_META,
  INTENT_VARIANTS,
  FALLBACK_BUILDERS,
} from "./common";
import { dartBuilders, dartVariants } from "./dart";
import { javascriptBuilders, javascriptVariants } from "./javascript";
import { typescriptBuilders, typescriptVariants } from "./typescript";
import { pythonBuilders, pythonVariants } from "./python";
import { goBuilders, goVariants } from "./go";
import { rustBuilders, rustVariants } from "./rust";
import { javaBuilders, javaVariants } from "./java";
import { csharpBuilders, csharpVariants } from "./csharp";
import { swiftBuilders, swiftVariants } from "./swift";
import { kotlinBuilders, kotlinVariants } from "./kotlin";
import { cppBuilders, cppVariants } from "./cpp";

// Re-export everything from common so callers only need a single import path.
export * from "./common";

// ─── Language registry ────────────────────────────────────────────────────────
// Add a new entry here to register a new language without touching any other file.

interface LanguageEntry {
  language: string;
  builders: Record<Intent, PromptBuilder>;
  variants: Record<Intent, PromptVariant[]>;
}

const LANGUAGES: LanguageEntry[] = [
  { language: "Dart",       builders: dartBuilders,       variants: dartVariants },
  { language: "JavaScript", builders: javascriptBuilders, variants: javascriptVariants },
  { language: "TypeScript", builders: typescriptBuilders, variants: typescriptVariants },
  { language: "Python",     builders: pythonBuilders,     variants: pythonVariants },
  { language: "Go",         builders: goBuilders,         variants: goVariants },
  { language: "Rust",       builders: rustBuilders,       variants: rustVariants },
  { language: "Java",       builders: javaBuilders,       variants: javaVariants },
  { language: "C#",         builders: csharpBuilders,     variants: csharpVariants },
  { language: "Swift",      builders: swiftBuilders,      variants: swiftVariants },
  { language: "Kotlin",     builders: kotlinBuilders,     variants: kotlinVariants },
  { language: "C",          builders: cppBuilders,        variants: cppVariants },
  { language: "C++",        builders: cppBuilders,        variants: cppVariants },
];

/**
 * Returns language-specific variants for the given intent, falling back to
 * the generic INTENT_VARIANTS when no language-specific entry is found.
 */
export function getVariants(language: string, intent: Intent): PromptVariant[] {
  const entry = LANGUAGES.find((e) => e.language === language);
  return entry ? entry.variants[intent] : INTENT_VARIANTS[intent];
}

// ─── Intent ordering (controls QuickPick display order) ───────────────────────

const INTENT_ORDER: Intent[] = [
  "fix_bug",
  "refactor",
  "explain",
  "test",
  "optimize",
];

// ─── Assembly ─────────────────────────────────────────────────────────────────

function buildTemplate(intent: Intent): PromptTemplate {
  const variants: TemplateVariant[] = LANGUAGES.map(({ language, builders }) => ({
    language,
    build: builders[intent],
  }));

  return {
    id: intent,
    ...INTENT_META[intent],
    variants,
    fallback: FALLBACK_BUILDERS[intent],
  };
}

export const templateRegistry: Record<Intent, PromptTemplate> =
  INTENT_ORDER.reduce((acc, intent) => {
    acc[intent] = buildTemplate(intent);
    return acc;
  }, {} as Record<Intent, PromptTemplate>);

/** Ordered list used by the QuickPick UI. */
export const templates: PromptTemplate[] = INTENT_ORDER.map(
  (intent) => templateRegistry[intent]
);

// ─── Public helpers ───────────────────────────────────────────────────────────

/**
 * Returns all templates sorted so those with a dedicated variant for the given
 * language appear first. Templates without a specific variant always fall back
 * to their generic builder, so the full list is always returned.
 *
 * @example
 *   const dartTemplates = getTemplatesByLanguage("Dart");
 */
export function getTemplatesByLanguage(language: string): PromptTemplate[] {
  return [...templates].sort((a, b) => {
    const aHas = a.variants.some((v) => v.language === language) ? 0 : 1;
    const bHas = b.variants.some((v) => v.language === language) ? 0 : 1;
    return aHas - bHas;
  });
}

/**
 * Returns the names of all languages that have at least one dedicated variant
 * registered (i.e. are not relying solely on generic fallbacks).
 *
 * @example
 *   getRegisteredLanguages(); // ["Dart", "JavaScript", "Python"]
 */
export function getRegisteredLanguages(): string[] {
  const langs = new Set<string>();
  for (const t of templates) {
    for (const v of t.variants) {
      langs.add(v.language);
    }
  }
  return Array.from(langs);
}
