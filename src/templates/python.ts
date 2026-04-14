// templates/python.ts
// ─────────────────────────────────────────────────────────────────────────────
// Python specific prompt builders, one per Intent.
// ─────────────────────────────────────────────────────────────────────────────

import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const pythonBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Python ${ctx.codeKind}. Check: mutable default arguments, LEGB scoping issues, bare except swallowing errors, off-by-one. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("python", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Python ${ctx.codeKind} to idiomatic style. Apply where applicable: list/dict/set comprehensions, context managers (with), @dataclass, PEP 8 naming, type hints. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("python", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Python ${ctx.codeKind} concisely. Cover: 1) what it does, 2) Python features used (generators, decorators, context managers, async), 3) any non-obvious behavior or gotchas. Use short paragraphs — no padding.\n\n${codeBlock("python", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write pytest tests for this Python ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, edge cases (None, empty, boundary), exceptions with pytest.raises. Use @pytest.mark.parametrize for data-driven cases, fixtures for setup, unittest.mock for dependencies. Output a complete test file with imports.\n\n${codeBlock("python", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Python ${ctx.codeKind}. Check: set/dict for O(1) lookups over list scans, generators to reduce memory, asyncio/multiprocessing for I/O or CPU parallelism, str.join over concatenation. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("python", ctx.selectedCode)}`,
};

export const pythonVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",  label: "$(wrench) Default",             description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "types",    label: "$(symbol-keyword) Type hints",  description: "Identify type annotation gaps causing runtime errors", modify: (p) => `${p}\n\nFocus on type hints: identify missing or incorrect annotations causing runtime TypeErrors. Suggest mypy/pyright fixes.` },
    { id: "async",    label: "$(zap) Async / coroutines",     description: "Trace asyncio misuse, missing await, event loop",    modify: (p) => `${p}\n\nFocus on asyncio: trace missing await, event loop blocking calls, and coroutine never-awaited warnings.` },
    { id: "mutable",  label: "$(shield) Mutable defaults",    description: "Find mutable default arguments and shared state bugs", modify: (p) => `${p}\n\nFocus on mutable default arguments and shared mutable state. Show the safe pattern with None defaults.` },
    { id: "fix_test", label: "$(beaker) Fix + pytest",        description: "Fix + add a pytest case that catches the bug",        modify: (p) => `${p}\n\nAlso write a minimal pytest test that would have caught this bug.` },
  ],
  refactor: [
    { id: "default",    label: "$(symbol-misc) Default",         description: "Idiomatic Python refactor with annotations",          modify: (p) => p },
    { id: "dataclass",  label: "$(symbol-class) Dataclass",      description: "Replace plain dicts/tuples with @dataclass",          modify: (p) => `${p}\n\nReplace plain dicts/tuples with @dataclass or typing.NamedTuple. Add type hints and __post_init__ validation.` },
    { id: "pythonic",   label: "$(sparkle) Pythonic idioms",     description: "Comprehensions, context managers, generators, walrus", modify: (p) => `${p}\n\nApply Pythonic idioms: list/dict/set comprehensions, context managers, generators, walrus operator (:=), enumerate/zip.` },
    { id: "async",      label: "$(pulse) To async",              description: "Convert sync I/O to asyncio with gather()",           modify: (p) => `${p}\n\nConvert synchronous I/O to asyncio: async def, await, asyncio.gather() for parallelism, aiohttp/asyncpg.` },
    { id: "abc",        label: "$(symbol-interface) Protocol/ABC", description: "Introduce Protocol or ABC for better type contracts", modify: (p) => `${p}\n\nIntroduce typing.Protocol or ABC to define contracts. Show how existing classes satisfy the protocol structurally.` },
  ],
  explain: [
    { id: "default",    label: "$(book) Default",                description: "Purpose, Python features, patterns, gotchas",        modify: (p) => p },
    { id: "generators", label: "$(pulse) Generators",            description: "Generator/iterator protocol and lazy evaluation",     modify: (p) => `${p}\n\nFocus on generators: iterator protocol (__iter__/__next__), yield vs return, yield from, generator expressions.` },
    { id: "decorators", label: "$(symbol-misc) Decorators",      description: "Decorator mechanics, functools.wraps, stacking",      modify: (p) => `${p}\n\nFocus on decorators: functools.wraps, closure mechanics, and how stacked decorators compose.` },
    { id: "asyncio",    label: "$(zap) asyncio event loop",      description: "Coroutine scheduling, tasks, and gather()",           modify: (p) => `${p}\n\nExplain the asyncio event loop: coroutine scheduling, Task vs Future, asyncio.gather(), cancel(), blocking-call pitfalls.` },
    { id: "gil",        label: "$(server) GIL & threading",      description: "CPU vs I/O bound, GIL, multiprocessing alternatives",  modify: (p) => `${p}\n\nExplain the GIL: when threading helps (I/O-bound), when it hurts (CPU-bound), and when to use multiprocessing.` },
  ],
  test: [
    { id: "default",     label: "$(beaker) Default",              description: "pytest, AAA, parametrize, fixtures, mocks",          modify: (p) => p },
    { id: "parametrize", label: "$(list-ordered) Parametrize",    description: "Cover all cases with @pytest.mark.parametrize",      modify: (p) => `${p}\n\nUse @pytest.mark.parametrize: cover normal, boundary, None, empty, and expected exceptions.` },
    { id: "async",       label: "$(zap) Async tests",             description: "pytest-asyncio with async def test and AsyncMock",   modify: (p) => `${p}\n\nWrite async tests with pytest-asyncio: async def test_*, @pytest.mark.asyncio, mock I/O with AsyncMock.` },
    { id: "fixtures",    label: "$(gear) Fixture design",         description: "Session/module/function scope fixtures, factories",   modify: (p) => `${p}\n\nDesign a fixture hierarchy: session/module/function scope, factory fixtures, and conftest.py organization.` },
    { id: "hypothesis",  label: "$(symbol-array) Property-based", description: "Hypothesis strategies to find edge cases automatically", modify: (p) => `${p}\n\nWrite property-based tests with Hypothesis: @given strategies, assume(), let Hypothesis find edge cases.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",             description: "set/dict O(1), generators, asyncio, str.join",        modify: (p) => p },
    { id: "slots",    label: "$(zap) __slots__",                  description: "Add __slots__ to reduce memory per instance",          modify: (p) => `${p}\n\nAdd __slots__ to reduce per-instance memory. Show before/after with sys.getsizeof().` },
    { id: "numpy",    label: "$(symbol-array) NumPy/vectorize",   description: "Replace Python loops with NumPy vectorized ops",      modify: (p) => `${p}\n\nReplace Python-level loops with NumPy vectorized operations or pandas vectorized methods.` },
    { id: "asyncio",  label: "$(pulse) asyncio concurrency",      description: "gather() for I/O parallelism, Semaphore for rate-limiting", modify: (p) => `${p}\n\nOptimize I/O concurrency: asyncio.gather(), asyncio.Semaphore for rate-limiting, avoid blocking calls in async context.` },
    { id: "profile",  label: "$(search) Profiling (cProfile)",   description: "cProfile + line_profiler + memory_profiler guide",    modify: (p) => `${p}\n\nProvide a profiling guide: cProfile + pstats, line_profiler for hot functions, memory_profiler for allocations.` },
  ],
};
