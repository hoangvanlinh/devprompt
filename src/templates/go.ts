// templates/go.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const goBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Go ${ctx.codeKind}. Check: nil dereference, unhandled errors (err != nil), goroutine leaks (missing done channel/context cancel), data races. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("go", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Go ${ctx.codeKind} to idiomatic style. Apply where applicable: fmt.Errorf %w wrapping, context.Context propagation, interface extraction for testability, table-driven tests, iota enums. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("go", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Go ${ctx.codeKind} concisely. Cover: 1) what it does, 2) Go concepts used (goroutines, channels, interfaces, defer, embedding), 3) concurrency model and gotchas. Use short paragraphs — no padding.\n\n${codeBlock("go", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write Go tests for this ${ctx.codeKind} using the testing package. Use table-driven style ([]struct{name,input,want,wantErr}) with t.Run for each case. Cover: happy paths, nil inputs, all error branches. Mock dependencies via interfaces. Output a complete _test.go file.\n\n${codeBlock("go", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Go ${ctx.codeKind}. Check: map for O(1) lookups, sync.Pool for allocation reuse, reduce allocations (escape analysis), errgroup for fan-out concurrency. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("go", ctx.selectedCode)}`,
};

export const goVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",   label: "$(wrench) Default",             description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "goroutine", label: "$(pulse) Goroutine leak",       description: "Identify goroutines that never terminate",            modify: (p) => `${p}\n\nFocus on goroutine leaks: identify goroutines that never receive a done signal. Fix with context.Context cancellation or close(done).` },
    { id: "errors",    label: "$(warning) Error chain",        description: "Fix error handling, add fmt.Errorf wrapping",         modify: (p) => `${p}\n\nFocus on error handling: add fmt.Errorf("...: %w", err) wrapping, check for swallowed errors, use errors.Is/As.` },
    { id: "race",      label: "$(shield) Race condition",      description: "Find data races, add mutex or channel coordination",  modify: (p) => `${p}\n\nFocus on data races: shared state accessed from multiple goroutines. Fix with sync.Mutex, RWMutex, or channels.` },
    { id: "context",   label: "$(zap) Context cancellation",   description: "Ensure context is propagated and respected",          modify: (p) => `${p}\n\nFocus on context: propagate context.Context through all calls, check blocking ops that ignore ctx.Done().` },
  ],
  refactor: [
    { id: "default",     label: "$(symbol-misc) Default",             description: "Idiomatic Go refactor with annotations",             modify: (p) => p },
    { id: "interfaces",  label: "$(symbol-interface) Interfaces",     description: "Extract minimal interfaces for testability",          modify: (p) => `${p}\n\nExtract minimal interfaces (accept interfaces, return structs). Show how each improves testability.` },
    { id: "errors",      label: "$(warning) Error wrapping",          description: "fmt.Errorf %w, sentinel errors, custom types",       modify: (p) => `${p}\n\nModernize error handling: fmt.Errorf with %w, sentinel errors, and custom error types where needed.` },
    { id: "options",     label: "$(gear) Functional options",         description: "Replace config structs with functional options",      modify: (p) => `${p}\n\nApply the functional options pattern: replace config struct params with WithXxx(val) option functions.` },
    { id: "tabledriven", label: "$(list-ordered) Table-driven",       description: "Refactor repetitive code to table-driven style",      modify: (p) => `${p}\n\nRefactor to table-driven: []struct{ name, input, expected } + t.Run loop pattern.` },
  ],
  explain: [
    { id: "default",    label: "$(book) Default",                description: "Purpose, Go concepts, concurrency model, gotchas",   modify: (p) => p },
    { id: "goroutines", label: "$(pulse) Goroutines & channels", description: "Go scheduler, channel semantics, select",             modify: (p) => `${p}\n\nFocus on goroutines and channels: Go scheduler (M:N), channel buffering, select semantics, deadlock conditions.` },
    { id: "interfaces", label: "$(symbol-interface) Interfaces", description: "Implicit satisfaction, duck typing, nil interface",   modify: (p) => `${p}\n\nFocus on interfaces: implicit satisfaction, interface composition, nil interface vs nil concrete type trap.` },
    { id: "memory",     label: "$(zap) Memory model & escape",   description: "Stack vs heap, escape analysis, GC",                  modify: (p) => `${p}\n\nFocus on memory: stack vs heap, escape analysis (go build -gcflags='-m'), and GC impact.` },
    { id: "defer",      label: "$(symbol-misc) defer & panic",   description: "defer execution order, panic/recover flow",           modify: (p) => `${p}\n\nExplain defer (LIFO, named returns), panic/recover flow, and when to use each.` },
  ],
  test: [
    { id: "default",     label: "$(beaker) Default",              description: "Table-driven, t.Run, mock via interfaces",            modify: (p) => p },
    { id: "tabledriven", label: "$(list-ordered) Table-driven",    description: "[]struct{name,input,want} + t.Run pattern",           modify: (p) => `${p}\n\nWrite comprehensive table-driven tests: []struct{name,input,want,wantErr} with t.Run for each case.` },
    { id: "benchmark",   label: "$(dashboard) Benchmark",         description: "BenchmarkXxx with b.ReportAllocs()",                  modify: (p) => `${p}\n\nAdd BenchmarkXxx(b *testing.B) with b.ReportAllocs(). Interpret ns/op and B/op.` },
    { id: "testify",     label: "$(gear) Testify suite",          description: "testify/suite with SetupTest and TearDownTest",       modify: (p) => `${p}\n\nUse testify/suite: Suite struct with SetupTest/TearDownTest, and assert/require for clear failure messages.` },
    { id: "race",        label: "$(shield) Race detector",        description: "Tests designed to run with -race flag",               modify: (p) => `${p}\n\nWrite tests for concurrent code designed for -race flag: use goroutines in tests, check data access patterns.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",             description: "map O(1), sync.Pool, reduce allocs, errgroup",        modify: (p) => p },
    { id: "allocs",   label: "$(zap) Reduce allocations",        description: "pprof heap profile, sync.Pool, avoid interface{}",     modify: (p) => `${p}\n\nFocus on allocations: go tool pprof heap profile, sync.Pool for reuse, avoid interface{} boxing in hot paths.` },
    { id: "pool",     label: "$(server) sync.Pool",              description: "Pool reusable structs or byte slices",                 modify: (p) => `${p}\n\nApply sync.Pool: identify structs/byte slices allocated in hot loops. Add Pool.Get/Put with proper reset logic.` },
    { id: "conc",     label: "$(pulse) errgroup fan-out",        description: "Bounded worker pool with errgroup",                    modify: (p) => `${p}\n\nImplement fan-out with errgroup.Group: bounded worker pool (semaphore), collect results via channel or mutex-guarded slice.` },
    { id: "io",       label: "$(file) Buffered I/O",            description: "Wrap readers/writers in bufio, batch syscalls",        modify: (p) => `${p}\n\nOptimize I/O: wrap os.File with bufio.Reader/Writer, use io.Copy for streaming, batch syscalls with larger buffers.` },
  ],
};
