// templates/typescript.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const typescriptBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this TypeScript ${ctx.codeKind}. Check: type mismatches (implicit any, unsafe assertions), null/undefined paths missed by strictNullChecks, generic constraint errors, missing await. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("typescript", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this TypeScript ${ctx.codeKind} to strict TypeScript. Apply where applicable: eliminate any/unknown with precise types, discriminated unions for state modeling, utility types (Partial, Pick, ReturnType), null-safe access. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("typescript", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this TypeScript ${ctx.codeKind} concisely. Cover: 1) what it does, 2) TypeScript type system features used (generics, conditional/mapped types, utility types), 3) any non-obvious behavior or gotchas. Use short paragraphs — no padding.\n\n${codeBlock("typescript", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write Jest + ts-jest tests for this TypeScript ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, edge cases (null, undefined, empty), exception paths. Type mocks with jest.Mocked<T>. Output a complete test file with imports.\n\n${codeBlock("typescript", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this TypeScript ${ctx.codeKind}. Check: Map/Set for O(1) lookups, excessive type instantiation depth (compile speed), Promise.all for parallel async, memory leaks. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("typescript", ctx.selectedCode)}`,
};

export const typescriptVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",  label: "$(wrench) Default",               description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "types",    label: "$(symbol-keyword) Type audit",    description: "Find implicit any, bad assertions, unsound casts",   modify: (p) => `${p}\n\nAudit type safety: find every implicit 'any', unsafe 'as' assertion, and type-unsound cast. Fix each.` },
    { id: "generics", label: "$(symbol-class) Generics",        description: "Diagnose generic constraint or inference errors",     modify: (p) => `${p}\n\nFocus on generics: diagnose constraint failures, incorrect inferences, and over/under-constrained type parameters.` },
    { id: "null",     label: "$(shield) Strict null",           description: "Find null/undefined paths missed by strictNullChecks", modify: (p) => `${p}\n\nFocus on strict null: find every unguarded undefined/null path. Fix with guard clauses or optional chaining.` },
    { id: "fix_test", label: "$(beaker) Fix + type-test",       description: "Fix + type-level test with @ts-expect-error",         modify: (p) => `${p}\n\nAlso write a type-level test using @ts-expect-error or tsd's expectType<> to assert the correct type after the fix.` },
  ],
  refactor: [
    { id: "default",       label: "$(symbol-misc) Default",           description: "Strict TS refactor with annotations",                modify: (p) => p },
    { id: "noany",         label: "$(symbol-keyword) Remove any",     description: "Replace every any/unknown with precise types",       modify: (p) => `${p}\n\nReplace every 'any' and 'unknown' with precise types. Use generics, union types, or unknown + narrowing.` },
    { id: "discriminated", label: "$(symbol-enum) Discriminated union", description: "Model state as discriminated union + exhaustive switch", modify: (p) => `${p}\n\nModel state with discriminated unions and add an exhaustive switch with a never-type check.` },
    { id: "utility",       label: "$(gear) Utility types",            description: "Apply Partial, Required, Pick, Omit, ReturnType",    modify: (p) => `${p}\n\nIdentify where Partial, Required, Pick, Omit, ReturnType, Awaited reduce redundancy.` },
    { id: "overloads",     label: "$(symbol-interface) Overloads",    description: "Replace union param types with proper overloads",    modify: (p) => `${p}\n\nReplace union parameter types with proper function overloads for better call-site inference.` },
  ],
  explain: [
    { id: "default",      label: "$(book) Default",                   description: "Purpose, TS type features, patterns, gotchas",     modify: (p) => p },
    { id: "typesystem",   label: "$(symbol-keyword) Type system",     description: "Structural typing, generics, variance",             modify: (p) => `${p}\n\nFocus on the type system: structural vs nominal typing, variance (covariant/contravariant), and assignability rules.` },
    { id: "mapped",       label: "$(symbol-array) Mapped/conditional", description: "Mapped types, conditional types, infer keyword",    modify: (p) => `${p}\n\nFocus on mapped types, conditional types, template literal types, and the 'infer' keyword.` },
    { id: "declarations", label: "$(file-code) Declaration merging",   description: "Module augmentation, ambient declarations",          modify: (p) => `${p}\n\nExplain declaration merging, module augmentation, and ambient declarations (*.d.ts). Show practical uses.` },
    { id: "inference",    label: "$(symbol-misc) Type inference",     description: "Contextual, return, and conditional inference",      modify: (p) => `${p}\n\nExplain type inference: contextual typing, return type inference, and where inference fails or widens.` },
  ],
  test: [
    { id: "default",   label: "$(beaker) Default",              description: "Jest + ts-jest, AAA, jest.Mocked<T>",                 modify: (p) => p },
    { id: "tsjest",    label: "$(gear) ts-jest setup",          description: "Full ts-jest config + typed mock patterns",            modify: (p) => `${p}\n\nInclude ts-jest configuration and show jest.Mocked<T>, jest.SpyInstance<R,A>, and module mocking patterns.` },
    { id: "typelevel", label: "$(symbol-keyword) Type-level",   description: "tsd / @ts-expect-error to test types",                modify: (p) => `${p}\n\nAdd type-level tests: use expectType<>() from tsd or @ts-expect-error to assert the type contract.` },
    { id: "zod",       label: "$(shield) Zod schemas",          description: "Test runtime validation with Zod",                    modify: (p) => `${p}\n\nWrite tests validating runtime data with Zod schemas: parse, safeParse, and check error messages.` },
    { id: "vitest",    label: "$(zap) Vitest",                  description: "Same tests using Vitest instead of Jest",              modify: (p) => `${p}\n\nWrite the tests using Vitest (import from 'vitest'). Include vi.mock(), vi.spyOn(), and async test patterns.` },
  ],
  optimize: [
    { id: "default",   label: "$(dashboard) Default",           description: "Map/Set, type instantiation, Promise.all, memory",   modify: (p) => p },
    { id: "typeinst",  label: "$(symbol-keyword) TS compile",   description: "Reduce type instantiation depth for compile speed",   modify: (p) => `${p}\n\nReduce TS compile-time cost: limit recursive generics, prefer interface over type for object shapes.` },
    { id: "bundle",    label: "$(package) Tree-shaking",        description: "Named exports, avoid barrel re-exports",              modify: (p) => `${p}\n\nOptimize for tree-shaking: named exports, avoid barrel index files, add /*#__PURE__*/ hints.` },
    { id: "async",     label: "$(pulse) Async throughput",      description: "Promise.all, parallel awaits, avoid serial chains",   modify: (p) => `${p}\n\nOptimize async: Promise.all() for independent operations, allSettled() for partial failures, avoid await in loops.` },
    { id: "memory",    label: "$(zap) Memory",                  description: "WeakMap caches, clear timers, avoid closure bloat",   modify: (p) => `${p}\n\nFocus on memory: WeakMap/WeakRef for caches, clear timers/listeners, identify GC-blocking closures.` },
  ],
};
