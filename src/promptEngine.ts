import {
  Intent,
  PromptContext,
  PromptBuilder,
  TemplateVariant,
  templateRegistry,
} from "./templates";

// Re-export core types so existing imports from "./promptEngine" keep working.
export type { Intent, PromptContext };

// ─── Result type ──────────────────────────────────────────────────────────────

export interface GenerateResult {
  prompt: string;
  intent: Intent;
  language: string;
  /** True when no language-specific variant was found; generic fallback used. */
  usedFallback: boolean;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generates an optimized prompt string for the given intent and context.
 *
 * Resolution order:
 *   1. First `TemplateVariant` whose `language` matches `context.language`.
 *   2. Template's `fallback` — always present, language-agnostic.
 */
export function generatePrompt(
  intent: Intent,
  context: PromptContext
): GenerateResult {
  const template = templateRegistry[intent];
  const variant = template.variants.find((v) => v.language === context.language);
  const usedFallback = !variant;
  const builder = variant?.build ?? template.fallback;

  return {
    prompt: builder(context),
    intent,
    language: context.language,
    usedFallback,
  };
}

/**
 * Returns all registered intents.
 * Useful for dynamically populating UI lists without importing templates directly.
 */
export function getRegisteredIntents(): Intent[] {
  return Object.keys(templateRegistry) as Intent[];
}

/**
 * Registers or replaces a language-specific variant for an intent at runtime.
 * Use this to extend language support from separate modules without touching
 * the core template registry.
 *
 * @example
 *   registerLanguageStrategy("fix_bug", "Rust", (ctx) => `...`);
 */
export function registerLanguageStrategy(
  intent: Intent,
  language: string,
  builder: PromptBuilder
): void {
  const template = templateRegistry[intent];
  const existingIndex = template.variants.findIndex((v) => v.language === language);
  const variant: TemplateVariant = { language, build: builder };

  if (existingIndex >= 0) {
    template.variants[existingIndex] = variant;
  } else {
    template.variants.push(variant);
  }
}
