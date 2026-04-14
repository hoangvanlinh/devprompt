// templates/csharp.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const csharpBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this C# ${ctx.codeKind}. Check: NullReferenceException paths, async void methods, deadlocks from .Result/.Wait() on async code, IDisposable resource leaks. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("csharp", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this C# ${ctx.codeKind} to modern C# 12+ style. Apply where applicable: nullable reference types, records/init for immutability, LINQ over imperative loops, IAsyncEnumerable for async streams. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("csharp", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this C# ${ctx.codeKind} concisely. Cover: 1) what it does, 2) .NET concepts used (async/await, LINQ, delegates/events, generics, DI), CLR nuances if relevant, 3) non-obvious gotchas. Use short paragraphs — no padding.\n\n${codeBlock("csharp", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write xUnit tests for this C# ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, null inputs, boundary values, exceptions. Use [Theory]/[InlineData] for data-driven cases, Moq for dependencies. Output a complete test class with using statements.\n\n${codeBlock("csharp", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this C# ${ctx.codeKind}. Check: Dictionary/HashSet for O(1) lookups, Span<T>/Memory<T>/ArrayPool for zero-allocation processing, ConfigureAwait(false) in library code, avoid LINQ in hot paths. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("csharp", ctx.selectedCode)}`,
};

export const csharpVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",  label: "$(wrench) Default",                   description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "async",    label: "$(zap) async/await deadlock",          description: "Diagnose .Result/.Wait() deadlocks and async void",   modify: (p) => `${p}\n\nFocus on async: find .Result/.Wait() deadlocks, async void methods, missing ConfigureAwait(false) in library code.` },
    { id: "nullable", label: "$(shield) Nullable reference",         description: "Fix NullReferenceException with nullable annotations", modify: (p) => `${p}\n\nFocus on nullable refs: enable #nullable, add ? annotations, add null guards (??throw, ArgumentNullException.ThrowIfNull).` },
    { id: "dispose",  label: "$(warning) IDisposable leak",          description: "Wrap resources in using/Dispose pattern",             modify: (p) => `${p}\n\nFocus on IDisposable: wrap every IDisposable in using statement or using declaration. Add IAsyncDisposable for async I/O.` },
    { id: "linq",     label: "$(symbol-array) LINQ exception",       description: "Deferred execution and multiple enumeration bugs",    modify: (p) => `${p}\n\nFocus on LINQ bugs: deferred execution, multiple enumeration of IEnumerable, First/Single throw vs FirstOrDefault.` },
  ],
  refactor: [
    { id: "default",  label: "$(symbol-misc) Default",               description: "Modern C# 12+ refactor with annotations",             modify: (p) => p },
    { id: "records",  label: "$(symbol-class) Records & init",        description: "record/record struct/init for immutability",          modify: (p) => `${p}\n\nReplace mutable POCOs with record (or record struct). Use init-only properties and with-expressions for copies.` },
    { id: "pattern",  label: "$(symbol-enum) Pattern matching",       description: "switch expressions and property/list patterns",       modify: (p) => `${p}\n\nApply pattern matching: switch expression with type/property patterns, list patterns, guard when clauses.` },
    { id: "linq",     label: "$(symbol-array) LINQ refactor",         description: "Replace imperative loops with LINQ",                  modify: (p) => `${p}\n\nReplace for/foreach loops with LINQ: Where, Select, GroupBy, ToDictionary, FirstOrDefault. Note deferred execution.` },
    { id: "di",       label: "$(gear) DI & clean architecture",       description: "Constructor injection, IOptions<T>, service lifetime", modify: (p) => `${p}\n\nRefactor for DI: constructor injection, IOptions<T> for config, correct lifetime (Singleton/Scoped/Transient).` },
  ],
  explain: [
    { id: "default",  label: "$(book) Default",                       description: "async/await, LINQ, DI, generic constraints",         modify: (p) => p },
    { id: "async",    label: "$(zap) async/await internals",          description: "State machine, SynchronizationContext, ValueTask",   modify: (p) => `${p}\n\nFocus on async internals: compiler state machine, SynchronizationContext capture, ConfigureAwait, and ValueTask vs Task.` },
    { id: "linq",     label: "$(symbol-array) LINQ pipeline",         description: "IEnumerable lazy eval, LINQ-to-EF translation",     modify: (p) => `${p}\n\nFocus on LINQ: lazy evaluation chain, when .ToList() materializes, and how LINQ-to-Entities translates to SQL.` },
    { id: "di",       label: "$(gear) .NET DI container",             description: "Service resolution, lifetime scopes, factories",     modify: (p) => `${p}\n\nFocus on .NET DI: service resolution, lifetime scopes, captive dependency problem, IServiceScopeFactory.` },
    { id: "generics", label: "$(symbol-keyword) Generic constraints",  description: "where T constraints, variance (out/in T)",           modify: (p) => `${p}\n\nFocus on generics: where T constraints, covariance (out T), contravariance (in T), and type parameter inference.` },
  ],
  test: [
    { id: "default",   label: "$(beaker) Default",                   description: "xUnit + Moq, AAA, [Theory]/[InlineData]",            modify: (p) => p },
    { id: "moq",       label: "$(gear) Moq deep dive",               description: "Setup/Verify/Capture with Moq",                       modify: (p) => `${p}\n\nShow full Moq: Mock<T>, Setup().Returns(), Verify(), It.IsAny<T>/Is<T>, and Capture<T> for argument verification.` },
    { id: "aspnet",    label: "$(server) ASP.NET integration",       description: "WebApplicationFactory + HttpClient integration tests",modify: (p) => `${p}\n\nWrite ASP.NET integration tests: WebApplicationFactory<Program>, override DI, test endpoints with HttpClient.` },
    { id: "benchmark", label: "$(dashboard) BenchmarkDotNet",        description: "[Benchmark] methods with MemoryDiagnoser",            modify: (p) => `${p}\n\nAdd BenchmarkDotNet: [Benchmark], [MemoryDiagnoser], [Params], and show how to run and interpret results.` },
    { id: "async",     label: "$(zap) Async tests",                  description: "async Task test methods, CancellationToken paths",   modify: (p) => `${p}\n\nWrite async test methods (returns Task). Test CancellationToken paths, async exceptions, and timeout scenarios.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",                 description: "Span<T>, LINQ hot paths, ConfigureAwait, pool",      modify: (p) => p },
    { id: "span",     label: "$(zap) Span<T> / Memory<T>",           description: "Replace array slices and string ops with Span<T>",   modify: (p) => `${p}\n\nReplace array slices and substring operations with Span<T>/ReadOnlySpan<T> for zero-allocation processing.` },
    { id: "linq",     label: "$(symbol-array) LINQ hot paths",       description: "Avoid LINQ allocations in perf-critical code",       modify: (p) => `${p}\n\nAvoid LINQ in hot paths: replace with foreach + early return, use direct Array/List indexing.` },
    { id: "await",    label: "$(pulse) ConfigureAwait(false)",       description: "Add ConfigureAwait(false) throughout library code",  modify: (p) => `${p}\n\nAdd ConfigureAwait(false) to every await in library code. Identify SynchronizationContext captures causing overhead.` },
    { id: "pool",     label: "$(server) ObjectPool<T>",             description: "Pool expensive objects with Microsoft.Extensions.ObjectPool", modify: (p) => `${p}\n\nApply ObjectPool<T>: identify expensive-to-create objects, show Get/Return lifecycle and DefaultObjectPoolProvider setup.` },
  ],
};
