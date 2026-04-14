// templates/kotlin.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const kotlinBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Kotlin ${ctx.codeKind}. Check: null !! crashes (use ?. and ?: instead), coroutine leaks (wrong scope, missing cancel), wrong CoroutineDispatcher, Flow misconfiguration (cold vs hot, missing collect). Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("kotlin", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Kotlin ${ctx.codeKind} to idiomatic style. Apply where applicable: backing properties → Kotlin properties, data/sealed classes, scope functions (let/run/apply/also), coroutines + Flow over callbacks. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("kotlin", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Kotlin ${ctx.codeKind} concisely. Cover: 1) what it does, 2) Kotlin features used (coroutines, flows, delegates, extensions, sealed types), Android integration if relevant, 3) non-obvious gotchas. Use short paragraphs — no padding.\n\n${codeBlock("kotlin", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write JUnit 5 + kotlinx-coroutines-test tests for this Kotlin ${ctx.codeKind}. Use runTest for coroutines. Follow AAA structure. Cover: happy paths, null inputs, exception paths. Use MockK for mocking. Output a complete test class with imports.\n\n${codeBlock("kotlin", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Kotlin ${ctx.codeKind}. Check: HashMap/HashSet for O(1) lookups, correct Dispatcher (Default for CPU, IO for blocking), value classes for wrapper types, Flow backpressure (buffer/conflate). Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("kotlin", ctx.selectedCode)}`,
};

export const kotlinVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",    label: "$(wrench) Default",              description: "Fix with root cause + inline comments",                modify: (p) => p },
    { id: "null",       label: "$(warning) Null !! crash",       description: "Replace !! with safe calls, let, or Elvis operator",   modify: (p) => `${p}\n\nFocus on null safety: replace every !! with ?., let { }, ?: (Elvis), or requireNotNull(). Explain why each could be null.` },
    { id: "coroutine",  label: "$(pulse) Coroutine scope leak",  description: "Fix cancelled/leaked coroutine scopes",                modify: (p) => `${p}\n\nFocus on coroutine lifecycle: find GlobalScope usage, leaked Job references, missing SupervisorJob. Fix with viewModelScope/lifecycleScope.` },
    { id: "flow",       label: "$(zap) Flow collection",         description: "Fix unsafe collect calls outside lifecycle awareness",  modify: (p) => `${p}\n\nFocus on Flow: replace launch+collect with repeatOnLifecycle/flowWithLifecycle. Identify SharedFlow replay/buffer issues.` },
    { id: "lifecycle",  label: "$(sync) Android lifecycle",      description: "Fix ViewModel/Fragment lifecycle boundary violations",  modify: (p) => `${p}\n\nFocus on Android lifecycle: Fragment view refs in wrong scope, ViewModel not surviving rotation, LiveData observe leaks.` },
  ],
  refactor: [
    { id: "default",  label: "$(symbol-misc) Default",           description: "Idiomatic Kotlin refactor with annotations",            modify: (p) => p },
    { id: "sealed",   label: "$(symbol-enum) Sealed class",      description: "Model state as sealed class + exhaustive when",         modify: (p) => `${p}\n\nModel state with sealed class/interface: exhaustive when, data class for each variant with its own fields.` },
    { id: "flow",     label: "$(pulse) Coroutines/Flow",         description: "Migrate callbacks to suspend + Flow",                   modify: (p) => `${p}\n\nMigrate callback APIs to suspend functions with suspendCancellableCoroutine, and multi-value streams to Flow.` },
    { id: "ext",      label: "$(sparkle) Extension functions",   description: "Add extensions to reduce boilerplate",                  modify: (p) => `${p}\n\nExtract repeated patterns into extension functions on the appropriate receiver type.` },
    { id: "compose",  label: "$(symbol-class) Compose UI",       description: "Migrate View/Fragment to Jetpack Compose",              modify: (p) => `${p}\n\nMigrate View-based UI to Jetpack Compose: @Composable functions, map state with derivedStateOf, ViewModel.uiState Flow.` },
  ],
  explain: [
    { id: "default",    label: "$(book) Default",                  description: "Coroutines, Flow, ViewModel, Kotlin type system",      modify: (p) => p },
    { id: "coroutines", label: "$(pulse) Coroutines internals",    description: "Continuation passing, Dispatcher, CoroutineContext",   modify: (p) => `${p}\n\nFocus on coroutine internals: continuation-passing style, Dispatcher, CoroutineContext hierarchy, scope cancellation.` },
    { id: "flow",       label: "$(zap) Flow operators",            description: "Cold vs hot, flatMapLatest, stateIn/shareIn",          modify: (p) => `${p}\n\nFocus on Flow: cold vs hot, map/flatMapLatest/combine, stateIn vs shareIn, backpressure (buffer/conflate).` },
    { id: "viewmodel",  label: "$(server) ViewModel + LiveData",   description: "UDF, ViewModel survival, SavedStateHandle",           modify: (p) => `${p}\n\nFocus on ViewModel: UDF pattern, process death vs configuration change, SavedStateHandle, StateFlow.` },
    { id: "types",      label: "$(symbol-keyword) Kotlin type system", description: "Generics, variance (in/out), reified, aliases",    modify: (p) => `${p}\n\nFocus on Kotlin generics: declaration-site variance (in/out), use-site variance, reified, star projections, type aliases.` },
  ],
  test: [
    { id: "default",    label: "$(beaker) Default",                description: "JUnit5 + MockK + runTest, AAA",                       modify: (p) => p },
    { id: "runtest",    label: "$(zap) runTest + coroutines",      description: "advanceUntilIdle(), advanceTimeBy() for deterministic time", modify: (p) => `${p}\n\nWrite coroutine tests with runTest: advanceUntilIdle(), advanceTimeBy(), TestCoroutineScheduler for time control.` },
    { id: "compose",    label: "$(symbol-class) Compose UI test",  description: "ComposeTestRule, onNodeWithText, performClick",        modify: (p) => `${p}\n\nWrite Compose UI tests with createComposeRule(): onNodeWithText/ContentDescription, performClick/scrollTo.` },
    { id: "hilt",       label: "$(gear) Hilt injection test",      description: "@HiltAndroidTest with test module replacements",       modify: (p) => `${p}\n\nWrite Hilt tests: @HiltAndroidTest, @TestInstallIn to replace production modules, @BindValue for simple fakes.` },
    { id: "turbine",    label: "$(pulse) Flow (Turbine)",          description: "awaitItem / awaitComplete with Turbine",               modify: (p) => `${p}\n\nTest Flow with Turbine: turbineScope { flow.test { awaitItem(), skipItems(), awaitComplete(), awaitError() } }.` },
  ],
  optimize: [
    { id: "default",     label: "$(dashboard) Default",             description: "HashMap/HashSet, Dispatchers, Flow backpressure",     modify: (p) => p },
    { id: "flow",        label: "$(pulse) Flow backpressure",       description: "conflate/collectLatest for slow collectors",           modify: (p) => `${p}\n\nOptimize Flow: conflate() for UI events, collectLatest() to cancel slow processing, buffer(Channel.BUFFERED).` },
    { id: "sharedflow",  label: "$(server) SharedFlow / StateFlow", description: "Correct replay/buffer, SharingStarted strategy",      modify: (p) => `${p}\n\nReview SharedFlow/StateFlow: correct replay count, extraBufferCapacity, SharingStarted (WhileSubscribed vs Eagerly).` },
    { id: "recompose",   label: "$(refresh) Compose recomposition", description: "@Stable/@Immutable, derivedStateOf, key()",           modify: (p) => `${p}\n\nMinimize Compose recompositions: @Stable/@Immutable on state classes, derivedStateOf, key() in LazyLists.` },
    { id: "dispatchers", label: "$(zap) Dispatchers.IO vs Default", description: "Route CPU vs I/O work to correct dispatcher",         modify: (p) => `${p}\n\nRoute to correct dispatchers: Default for CPU-bound, IO for blocking I/O, Main for UI. Avoid withContext in tight loops.` },
  ],
};
