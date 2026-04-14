// templates/java.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const javaBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Java ${ctx.codeKind}. Check: NullPointerException (null reference chains), resource leaks (unclosed streams/connections), ConcurrentModificationException, incorrect equals/hashCode contract. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("java", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Java ${ctx.codeKind} to modern Java 17+ style. Apply where applicable: records for immutable data, Optional<T> over null returns, Stream API over imperative loops, try-with-resources, constructor injection. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("java", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Java ${ctx.codeKind} concisely. Cover: 1) what it does, 2) OOP/design patterns and JVM behavior involved, concurrency model if relevant (threads, CompletableFuture), 3) non-obvious gotchas. Use short paragraphs — no padding.\n\n${codeBlock("java", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write JUnit 5 tests for this Java ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, null inputs, boundary values, exceptions with assertThrows. Use @ParameterizedTest + @CsvSource for data-driven cases, Mockito for dependencies. Output a complete test class with imports.\n\n${codeBlock("java", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Java ${ctx.codeKind}. Check: HashMap/HashSet for O(1) lookups, reduce autoboxing and allocations, parallelStream only for CPU-bound stateless ops. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("java", ctx.selectedCode)}`,
};

export const javaVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",     label: "$(wrench) Default",             description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "npe",         label: "$(warning) NPE chain",          description: "Trace NullPointerException root cause with Optional",  modify: (p) => `${p}\n\nFocus on NPE: trace the null reference chain, add Optional<T> where appropriate, guard with Objects.requireNonNull.` },
    { id: "concurrency", label: "$(pulse) Concurrency",          description: "Race conditions, synchronized/Lock/atomic",           modify: (p) => `${p}\n\nFocus on concurrency: unsynchronized shared state, fix with synchronized, ReentrantLock, or java.util.concurrent atomics.` },
    { id: "resource",    label: "$(zap) Resource leak",          description: "Wrap I/O and DB resources in try-with-resources",     modify: (p) => `${p}\n\nFocus on resource leaks: wrap every AutoCloseable in try-with-resources. Eliminate finally-based close.` },
    { id: "spring",      label: "$(gear) Spring context",        description: "Spring bean wiring / proxy / circular dependency bugs", modify: (p) => `${p}\n\nFocus on Spring: bean wiring, @Transactional self-call, circular dependencies, scope mismatches.` },
  ],
  refactor: [
    { id: "default",  label: "$(symbol-misc) Default",           description: "Modern Java 17+ refactor with annotations",           modify: (p) => p },
    { id: "records",  label: "$(symbol-class) Records",          description: "Replace POJOs with Java 14+ records",                  modify: (p) => `${p}\n\nReplace POJO classes with Java 14+ records where immutability is appropriate.` },
    { id: "streams",  label: "$(symbol-array) Stream pipeline",  description: "Replace imperative loops with Stream API",            modify: (p) => `${p}\n\nReplace for/Iterator loops with Stream pipelines: map, filter, collect, groupingBy, flatMap.` },
    { id: "optional", label: "$(shield) Optional chaining",      description: "Replace null checks with Optional API",               modify: (p) => `${p}\n\nReplace explicit null checks with Optional<T>: map, flatMap, orElse, orElseThrow. Avoid Optional.get() without check.` },
    { id: "spring",   label: "$(gear) Spring Boot modernize",    description: "Constructor injection, records, @ConfigurationProperties", modify: (p) => `${p}\n\nModernize Spring Boot: constructor injection, @ConfigurationProperties with records, replace field injection.` },
  ],
  explain: [
    { id: "default",   label: "$(book) Default",                   description: "OOP patterns, JVM model, CompletableFuture, Spring",  modify: (p) => p },
    { id: "oop",       label: "$(type-hierarchy) OOP & patterns",  description: "Walk SOLID principles and design patterns applied",   modify: (p) => `${p}\n\nFocus on OOP: walk SOLID principles, identify design patterns (Factory, Strategy, etc.) and trade-offs.` },
    { id: "jvm",       label: "$(server) JVM memory model",        description: "Heap/metaspace, GC roots, JIT tiers",                modify: (p) => `${p}\n\nFocus on JVM: heap/metaspace layout, GC roots, generational collection, and JIT tiers.` },
    { id: "cfuture",   label: "$(pulse) CompletableFuture",        description: "Async stages, thread pools, exception handling",      modify: (p) => `${p}\n\nFocus on CompletableFuture: each stage (thenApply, thenCompose, exceptionally), thread pool assignment, exception propagation.` },
    { id: "spring",    label: "$(gear) Spring DI internals",       description: "Bean lifecycle, CGLIB proxy, AOP weaving",            modify: (p) => `${p}\n\nFocus on Spring DI: bean lifecycle (BeanPostProcessor), @Transactional proxy (CGLIB vs JDK), AOP weaving order.` },
  ],
  test: [
    { id: "default",    label: "$(beaker) Default",                description: "JUnit 5 + Mockito, AAA, @ParameterizedTest",         modify: (p) => p },
    { id: "mockito",    label: "$(gear) Mockito deep dive",        description: "Full mock/spy/verify + ArgumentCaptor",               modify: (p) => `${p}\n\nShow full Mockito: @ExtendWith(MockitoExtension.class), @Mock/@Spy/@InjectMocks, ArgumentCaptor, verify() with times/never.` },
    { id: "spring",     label: "$(server) Spring Boot test",      description: "@SpringBootTest, MockMvc, @DataJpaTest slices",       modify: (p) => `${p}\n\nWrite Spring Boot tests: @SpringBootTest with MockMvc, @DataJpaTest for repository slice, @WebMvcTest for controller slice.` },
    { id: "param",      label: "$(list-ordered) Parameterized",   description: "@ParameterizedTest with @CsvSource/@MethodSource",    modify: (p) => `${p}\n\nWrite @ParameterizedTest with @CsvSource for simple cases and @MethodSource for complex objects.` },
    { id: "containers", label: "$(package) Testcontainers",       description: "Real DB/Kafka/Redis containers in tests",             modify: (p) => `${p}\n\nAdd Testcontainers: choose the right container (PostgreSQL, Kafka, Redis), configure datasource override, reuse across tests.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",              description: "HashMap/HashSet, reduce boxing, parallelStream",      modify: (p) => p },
    { id: "gc",       label: "$(zap) GC pressure",               description: "Reduce allocations, primitives, pool objects",         modify: (p) => `${p}\n\nFocus on GC pressure: replace boxed Integer/Long with primitives, reuse collections, use StringBuilder, avoid over-allocation.` },
    { id: "parallel", label: "$(pulse) parallelStream",          description: "Safe uses of parallelStream with caveats",             modify: (p) => `${p}\n\nAnalyze parallelStream safety: stateless ops, task granularity, flag thread-unsafe operations.` },
    { id: "cache",    label: "$(server) Caching hint",           description: "Spring @Cacheable or manual cache layer",             modify: (p) => `${p}\n\nSuggest caching: Spring @Cacheable/@CacheEvict with Caffeine or Redis. Show key design and TTL.` },
    { id: "n1",       label: "$(database) N+1 query",           description: "Detect N+1 JPA queries, add fetch joins or batch",    modify: (p) => `${p}\n\nDetect N+1 problems: lazy associations in loops. Fix with JOIN FETCH, @EntityGraph, or @BatchSize.` },
  ],
};
