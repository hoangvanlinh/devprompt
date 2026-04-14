// templates/cpp.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const cppBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this C/C++ ${ctx.codeKind}. Check: undefined behavior (pointer aliasing, signed overflow), buffer overflows, use-after-free, memory leaks (missing delete/destructor), uninitialized variables. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("cpp", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this C/C++ ${ctx.codeKind} to modern C++17/20 style. Apply where applicable: smart pointers (unique_ptr/shared_ptr) over raw, RAII for resources, std::array/vector over raw arrays, const correctness, range-for, std::optional. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("cpp", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this C/C++ ${ctx.codeKind} concisely. Cover: 1) what it does, 2) memory model (stack/heap, RAII, ownership), C++ features used (templates, STL, lambdas, move semantics), 3) UB risks and gotchas. Use short paragraphs — no padding.\n\n${codeBlock("cpp", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write Google Test tests for this C/C++ ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, null/empty inputs, exceptions and error codes; use TEST_F with fixtures for shared setup; Google Mock for dependencies. Output a complete test file with includes.\n\n${codeBlock("cpp", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this C/C++ ${ctx.codeKind}. Check: unordered_map/unordered_set for O(1) lookups, cache-friendly data layout (struct-of-arrays), reduce heap allocations (stack/pool), std::move to avoid copies. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("cpp", ctx.selectedCode)}`,
};

export const cppVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",   label: "$(wrench) Default",              description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "memory",    label: "$(warning) Memory / buffer",     description: "Buffer overflow, OOB access, uninitialized memory",   modify: (p) => `${p}\n\nFocus on memory bugs: buffer overflows, OOB reads/writes, uninitialized vars. Suggest AddressSanitizer (-fsanitize=address).` },
    { id: "uaf",       label: "$(shield) Use-after-free",       description: "Dangling pointers, double-free, invalidated iterators", modify: (p) => `${p}\n\nFocus on use-after-free: dangling pointers, double-free, iterator invalidation after mutation. Replace raw pointers with smart pointers.` },
    { id: "thread",    label: "$(pulse) Thread safety",         description: "Data race, missing mutex, lock order inversion",      modify: (p) => `${p}\n\nFocus on thread safety: unsynchronized shared data, missing mutex/lock_guard, lock ordering deadlock. Suggest ThreadSanitizer (-fsanitize=thread).` },
    { id: "sanitizer", label: "$(search) Sanitizer guidance",   description: "Which sanitizer flag reveals this class of bug",     modify: (p) => `${p}\n\nSpecify the exact sanitizer flags (ASan, UBSan, TSan, MSan) and valgrind invocation that would reveal this bug. Include a minimal repro.` },
  ],
  refactor: [
    { id: "default",   label: "$(symbol-misc) Default",          description: "Modern C++17/20 refactor with annotations",          modify: (p) => p },
    { id: "raii",      label: "$(shield) RAII + smart pointers", description: "Replace raw new/delete with unique_ptr/shared_ptr",   modify: (p) => `${p}\n\nReplace raw new/delete with RAII: unique_ptr for exclusive ownership, shared_ptr for shared, weak_ptr to break cycles.` },
    { id: "stl",       label: "$(symbol-array) STL algorithms",  description: "Replace hand-rolled loops with std:: algorithms",    modify: (p) => `${p}\n\nReplace hand-rolled loops with STL algorithms: std::transform, sort, find_if, partition, accumulate, ranges:: (C++20).` },
    { id: "templates", label: "$(symbol-keyword) Concepts",      description: "Simplify SFINAE with C++20 concepts (requires)",    modify: (p) => `${p}\n\nSimplify template code with C++20 concepts: replace enable_if/SFINAE with requires clauses and abbreviated function templates.` },
    { id: "cmake",     label: "$(package) CMake modernize",      description: "Target-based CMake with target_link_libraries",      modify: (p) => `${p}\n\nModernize CMake: target_include_directories, target_compile_features(cxx_std_20), target_link_libraries with PUBLIC/PRIVATE/INTERFACE.` },
  ],
  explain: [
    { id: "default",   label: "$(book) Default",                  description: "Memory model, templates, UB catalog, ABI/linking",   modify: (p) => p },
    { id: "memory",    label: "$(server) Memory model",           description: "Stack/heap/static, RAII, constructor/destructor order", modify: (p) => `${p}\n\nFocus on memory: stack vs heap vs static storage, object lifetime, constructor/destructor order, RAII guarantees.` },
    { id: "templates", label: "$(symbol-keyword) Templates",      description: "Instantiation, SFINAE, concepts, variadic",          modify: (p) => `${p}\n\nFocus on templates: two-phase lookup, SFINAE, partial specialization, variadic templates, C++20 concepts.` },
    { id: "ub",        label: "$(warning) UB catalog",            description: "List every UB this code is exposed to",              modify: (p) => `${p}\n\nList every form of Undefined Behavior this code is exposed to (signed overflow, strict aliasing, etc.) and the mitigation for each.` },
    { id: "abi",       label: "$(circuit-board) ABI & linking",   description: "Name mangling, extern C, shared library stability",  modify: (p) => `${p}\n\nFocus on ABI: name mangling, extern "C", shared library versioning, and ABI compatibility when changing class layout.` },
  ],
  test: [
    { id: "default",   label: "$(beaker) Default",               description: "Google Test, AAA, TEST_F, Google Mock",              modify: (p) => p },
    { id: "fixture",   label: "$(gear) TEST_F fixture",          description: "SetUp/TearDown lifecycle with shared test state",    modify: (p) => `${p}\n\nWrite Google Test fixtures: class FooTest : public ::testing::Test with SetUp()/TearDown(). Share state with SetUpTestSuite().` },
    { id: "asan",      label: "$(shield) AddressSanitizer",      description: "Tests that expose memory bugs under ASan",            modify: (p) => `${p}\n\nWrite tests designed to expose memory bugs under AddressSanitizer (-fsanitize=address). Include OOB/UAF negative tests.` },
    { id: "benchmark", label: "$(dashboard) Google Benchmark",   description: "BM_* with state.range and b.SetBytesProcessed",     modify: (p) => `${p}\n\nWrite Google Benchmark BM_* functions: state.range(0), SetBytesProcessed, DoNotOptimize, ClobberMemory.` },
    { id: "tsan",      label: "$(pulse) ThreadSanitizer",        description: "Tests that expose data races under -fsanitize=thread", modify: (p) => `${p}\n\nWrite tests exposing data races under ThreadSanitizer (-fsanitize=thread): launch threads in TEST body, assert on shared output.` },
  ],
  optimize: [
    { id: "default",   label: "$(dashboard) Default",            description: "Cache locality, reduce allocs, std::move, unordered_*", modify: (p) => p },
    { id: "cache",     label: "$(server) Cache locality",        description: "AoS→SoA, sequential access, false sharing",          modify: (p) => `${p}\n\nOptimize cache: Array-of-Structs to Struct-of-Arrays (SoA), sequential memory access, fix false sharing in multi-threaded code.` },
    { id: "allocs",    label: "$(zap) Reduce heap allocs",       description: "Stack alloc, SBO, std::pmr memory pool",              modify: (p) => `${p}\n\nMinimize heap: stack allocation for small objects, small-buffer optimization (SBO), std::pmr pool allocator.` },
    { id: "simd",      label: "$(circuit-board) SIMD / vectorize", description: "Auto-vectorize loops or use std::simd",             modify: (p) => `${p}\n\nAuto-vectorize: contiguous array access, no loop-carried deps, restrict/aliasing hints, or explicit std::simd (C++23).` },
    { id: "constexpr", label: "$(symbol-keyword) constexpr",     description: "Move computation to compile time",                    modify: (p) => `${p}\n\nMove to compile time: constexpr/consteval functions, constexpr lookup tables, verify inlining with -O2.` },
  ],
};
