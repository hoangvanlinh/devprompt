// templates/rust.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const rustBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Rust ${ctx.codeKind}. Check: borrow checker violations, panicking .unwrap()/.expect(), lifetime annotation errors, unsafe UB (pointer aliasing, data race). Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("rust", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Rust ${ctx.codeKind} to idiomatic style. Apply where applicable: ? operator with thiserror error types, iterator chains over loops, derive macros, impl Trait over Box<dyn Trait> where possible. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("rust", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Rust ${ctx.codeKind} concisely. Cover: 1) what it does, 2) ownership/borrowing/lifetime rules in play, traits/generics used, any unsafe and why, 3) non-obvious gotchas. Use short paragraphs — no padding.\n\n${codeBlock("rust", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write Rust tests for this ${ctx.codeKind} in a #[cfg(test)] mod block. Cover: happy paths, boundary conditions, all Err/None variants. Use assert_eq!, assert_matches!. For async, use #[tokio::test]. Output the complete test module.\n\n${codeBlock("rust", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Rust ${ctx.codeKind}. Check: HashMap/HashSet for O(1) lookups, reduce heap allocations (stack, Cow, arena), rayon for data parallelism, iterator chains to avoid intermediate collections. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("rust", ctx.selectedCode)}`,
};

export const rustVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",   label: "$(wrench) Default",                 description: "Fix with root cause + inline comments",              modify: (p) => p },
    { id: "borrow",    label: "$(shield) Ownership / borrow",      description: "Resolve borrow checker errors step by step",        modify: (p) => `${p}\n\nFocus on ownership: explain each borrow checker error, the rule it violates, and the idiomatic fix.` },
    { id: "lifetimes", label: "$(symbol-keyword) Lifetimes",       description: "Add or fix lifetime annotations",                   modify: (p) => `${p}\n\nFocus on lifetimes: add explicit annotations, explain variance, and show elision rules that apply.` },
    { id: "unwrap",    label: "$(warning) unwrap → Result/Option",   description: "Replace panicking unwrap/expect with ? operator",   modify: (p) => `${p}\n\nReplace every .unwrap()/.expect() with ? operator or explicit match. Add thiserror error type if needed.` },
    { id: "unsafe",    label: "$(symbol-misc) Unsafe UB",          description: "Audit unsafe block for Undefined Behavior",          modify: (p) => `${p}\n\nAudit every unsafe block: identify UB (pointer aliasing, data races, invalid memory), suggest safe alternatives.` },
  ],
  refactor: [
    { id: "default",   label: "$(symbol-misc) Default",            description: "Idiomatic Rust refactor with annotations",           modify: (p) => p },
    { id: "iterators", label: "$(symbol-array) Iterators",         description: "Replace manual loops with iterator chain",           modify: (p) => `${p}\n\nReplace for/while loops with iterator chains: map, filter, flat_map, fold, collect. Eliminate intermediate allocations.` },
    { id: "error",     label: "$(warning) Error types",            description: "thiserror types + propagate with ?",                 modify: (p) => `${p}\n\nDefine error types with thiserror: #[derive(Error)], #[from], replace Box<dyn Error> with concrete types.` },
    { id: "traits",    label: "$(symbol-interface) Trait design",  description: "Extract traits, impl vs dyn Trait",                  modify: (p) => `${p}\n\nExtract traits: minimal interfaces, impl Trait for static dispatch, Box<dyn Trait> only where needed.` },
    { id: "builder",   label: "$(gear) Builder pattern",           description: "Typed builder with typestate compile-time validation", modify: (p) => `${p}\n\nApply the typestate builder: type parameters encode required vs optional fields at compile time.` },
  ],
  explain: [
    { id: "default",   label: "$(book) Default",                   description: "Ownership, traits, async/tokio, unsafe analysis",   modify: (p) => p },
    { id: "ownership", label: "$(shield) Ownership model",         description: "Move/copy/borrow semantics, Drop order",             modify: (p) => `${p}\n\nFocus on ownership: move vs copy semantics, borrow rules (NLL), lifetime scope, and Drop order.` },
    { id: "traits",    label: "$(symbol-interface) Traits",        description: "vtable, coherence, blanket impls, Send/Sync",        modify: (p) => `${p}\n\nFocus on traits: vtable layout for dyn Trait, coherence rules, blanket impls, marker traits (Send/Sync).` },
    { id: "async",     label: "$(zap) async / tokio",              description: "Future state machine, tokio runtime, task spawning",  modify: (p) => `${p}\n\nFocus on async: Future state machine desugaring, tokio runtime details, task spawning, select! macro.` },
    { id: "unsafe",    label: "$(symbol-misc) Unsafe internals",   description: "Raw pointers, FFI, invariants, UB catalog",          modify: (p) => `${p}\n\nFocus on unsafe: raw pointer semantics, FFI extern safety, required invariants, and common UB patterns.` },
  ],
  test: [
    { id: "default",     label: "$(beaker) Default",               description: "#[cfg(test)] unit tests, assert_eq!, assert_matches!", modify: (p) => p },
    { id: "unit",        label: "$(beaker) Unit (#[cfg(test)])",   description: "#[test] fns, #[should_panic], in-module",            modify: (p) => `${p}\n\nWrite in-module unit tests: #[cfg(test)] mod, #[test] fns, #[should_panic(expected="...")].` },
    { id: "integration", label: "$(play) Integration (tests/)",   description: "Public-API tests in the tests/ directory",           modify: (p) => `${p}\n\nWrite integration tests in tests/: test public API only, no access to private items.` },
    { id: "async",       label: "$(zap) Async (#[tokio::test])",  description: "Async tests with tokio::test, mocked time",          modify: (p) => `${p}\n\nWrite async tests with #[tokio::test]. Use tokio::time::pause() for deterministic time-based tests.` },
    { id: "propbased",   label: "$(symbol-array) Property-based", description: "proptest or quickcheck strategies",                  modify: (p) => `${p}\n\nWrite property-based tests with proptest: define Arbitrary strategies, use prop_assert!, proptest! macro.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",               description: "Zero-copy, reduce allocs, rayon/tokio, iterators",   modify: (p) => p },
    { id: "zerocopy", label: "$(zap) Zero-copy",                   description: "&str/&[T]/Cow to avoid cloning",                     modify: (p) => `${p}\n\nFocus on zero-copy: replace owned String/Vec with &str/&[T] or Cow<str>. Identify unnecessary clones.` },
    { id: "allocs",   label: "$(server) Reduce heap allocs",       description: "Stack allocation, bumpalo arena, pooling",           modify: (p) => `${p}\n\nMinimize heap allocations: stack allocation for small objects, bumpalo arena for short-lived data, object pooling.` },
    { id: "parallel", label: "$(pulse) Rayon parallelism",        description: "Convert iterators to rayon par_iter()",              modify: (p) => `${p}\n\nConvert data-parallel loops to rayon: .iter() → .par_iter(), .into_par_iter() for owned data.` },
    { id: "simd",     label: "$(circuit-board) SIMD / vectorize",  description: "Structure loops for auto-vectorization or std::simd", modify: (p) => `${p}\n\nStructure loops for auto-vectorization: contiguous slice access, reduce loop-carried deps, or explicit std::simd.` },
  ],
};
