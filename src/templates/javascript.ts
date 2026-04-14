// templates/javascript.ts
// ─────────────────────────────────────────────────────────────────────────────
// JavaScript specific prompt builders, one per Intent.
// Also covers TypeScript users since JS is the base language.
// ─────────────────────────────────────────────────────────────────────────────

import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const javascriptBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this JavaScript ${ctx.codeKind}. Check: async/await (unhandled rejections, missing await), this binding (arrow vs regular function), type coercion (== vs ===), off-by-one. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("javascript", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this JavaScript ${ctx.codeKind} to modern ES2022+ style. Apply where applicable: const/let, optional chaining (?.) and nullish coalescing (??), async/await over callbacks, map/filter/reduce over for loops. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("javascript", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this JavaScript ${ctx.codeKind} concisely. Cover: 1) what it does, 2) key JS concepts used (closures, event loop, async, prototype chain), 3) any non-obvious behavior or gotchas. Use short paragraphs — no padding.\n\n${codeBlock("javascript", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write Jest tests for this JavaScript ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, edge cases (null, NaN, empty, boundary), exception and rejected Promise paths. Mock dependencies with jest.mock()/spyOn(). Output a complete test file with imports.\n\n${codeBlock("javascript", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this JavaScript ${ctx.codeKind}. Check: Map/Set for O(1) lookups, batched DOM reads/writes, memory leaks (unremoved listeners), Promise.all for parallel async. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("javascript", ctx.selectedCode)}`,
};

export const javascriptVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",  label: "$(wrench) Default",           description: "Fix with root cause + inline comments",              modify: (p) => p },
    { id: "async",    label: "$(zap) Async / Promises",     description: "Trace unhandled rejections and async/await misuse",  modify: (p) => `${p}\n\nFocus on async: trace unhandled Promise rejections, missing await, and callback vs Promise inconsistencies.` },
    { id: "this",     label: "$(symbol-misc) this binding", description: "Diagnose this binding, arrow vs function, bind/call", modify: (p) => `${p}\n\nFocus on 'this' binding: check arrow vs regular functions, .bind()/.call()/.apply() misuse, and class context.` },
    { id: "compat",   label: "$(globe) Browser compat",     description: "Flag browser/Node compatibility issues",             modify: (p) => `${p}\n\nCheck for browser/Node.js compatibility issues: missing polyfills, Node-only APIs in browser, or deprecated APIs.` },
    { id: "fix_test", label: "$(beaker) Fix + Jest test",   description: "Fix + add a minimal Jest test that catches the bug", modify: (p) => `${p}\n\nAlso write a minimal Jest test that would have caught this bug.` },
  ],
  refactor: [
    { id: "default",    label: "$(symbol-misc) Default",        description: "ES2022+ idiomatic refactor with annotations",      modify: (p) => p },
    { id: "es2022",     label: "$(sparkle) ES2022+",             description: "Modernize with latest JS syntax and features",     modify: (p) => `${p}\n\nModernize: optional chaining, nullish coalescing, structuredClone, Array.at(), Object.hasOwn().` },
    { id: "functional", label: "$(symbol-array) Functional",     description: "Replace imperative loops with map/filter/reduce",  modify: (p) => `${p}\n\nRefactor to functional: replace for/while loops with map, filter, reduce, flatMap. Avoid mutations.` },
    { id: "tsready",    label: "$(symbol-keyword) TS-ready",     description: "Prepare for TypeScript migration (JSDoc types)",   modify: (p) => `${p}\n\nPrepare for TypeScript migration: add JSDoc type annotations, explicit return types, and flag dynamic parts.` },
    { id: "modules",    label: "$(package) Modularise",          description: "Split into small ES modules with single responsibility", modify: (p) => `${p}\n\nSplit into small ES modules, each with a single responsibility. Show suggested file structure.` },
  ],
  explain: [
    { id: "default",    label: "$(book) Default",               description: "Purpose, JS concepts, patterns, gotchas",          modify: (p) => p },
    { id: "closures",   label: "$(symbol-namespace) Closures",  description: "Closures, scope chain, variable capture",           modify: (p) => `${p}\n\nFocus on closures and scope: trace the scope chain, variable capture, and closure gotchas.` },
    { id: "eventloop",  label: "$(pulse) Event loop",           description: "Map microtask/macrotask execution order",           modify: (p) => `${p}\n\nMap event loop execution: call stack → microtasks (Promises) → macrotasks (setTimeout).` },
    { id: "prototype",  label: "$(type-hierarchy) Prototype",   description: "Walk prototype chain and inheritance model",        modify: (p) => `${p}\n\nWalk the prototype chain, explain inheritance, and compare with ES6 class syntax.` },
    { id: "dom",        label: "$(browser) DOM / browser",      description: "DOM APIs, event model, rendering side-effects",     modify: (p) => `${p}\n\nFocus on DOM: event bubbling/capture, reflow/repaint triggers, and async DOM updates.` },
  ],
  test: [
    { id: "default",   label: "$(beaker) Default",                    description: "Jest, AAA, happy paths + edge cases",            modify: (p) => p },
    { id: "rtl",       label: "$(symbol-class) React Testing Library", description: "render/userEvent/screen queries",                modify: (p) => `${p}\n\nUse React Testing Library: render(), userEvent, screen queries. Assert on accessible roles.` },
    { id: "node",      label: "$(server) Node / Supertest",           description: "HTTP integration tests with Supertest",           modify: (p) => `${p}\n\nWrite integration tests using Supertest: mount the Express/Fastify app, test HTTP routes, assert status + body.` },
    { id: "mocks",     label: "$(gear) Mocks deep dive",              description: "jest.mock, spyOn, module factory setup",          modify: (p) => `${p}\n\nShow complete mocking: jest.mock() factory, jest.spyOn(), mockReturnValue, and reset between tests.` },
    { id: "snapshot",  label: "$(eye) Snapshot tests",               description: "toMatchInlineSnapshot for components",            modify: (p) => `${p}\n\nAdd snapshot tests: toMatchInlineSnapshot() for small outputs and toMatchSnapshot() for components.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",           description: "Map/Set, DOM batching, memory, Promise.all",       modify: (p) => p },
    { id: "bundle",   label: "$(package) Bundle size",          description: "Tree-shaking, dynamic import, code splitting",     modify: (p) => `${p}\n\nFocus on bundle: tree-shaking, dynamic import(), code splitting, and removing unused dependencies.` },
    { id: "dom",      label: "$(layout) DOM batching",          description: "Batch DOM reads/writes, requestAnimationFrame",    modify: (p) => `${p}\n\nBatch DOM operations: separate reads/writes, use requestAnimationFrame, use DocumentFragment.` },
    { id: "memory",   label: "$(zap) Memory leaks",             description: "WeakMap/WeakRef, detach listeners",                modify: (p) => `${p}\n\nFocus on memory: detach event listeners, use WeakMap/WeakRef for caches, avoid closures holding large references.` },
    { id: "async",    label: "$(pulse) Async throughput",       description: "Promise.all, batching, parallel requests",         modify: (p) => `${p}\n\nOptimize async: use Promise.all()/allSettled() for parallelism, batch API calls, avoid sequential awaits in loops.` },
  ],
};
