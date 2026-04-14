// templates/swift.ts
import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const swiftBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Swift ${ctx.codeKind}. Check: force-unwrap crashes (!), retain cycles (missing [weak self] in closures/delegates), @MainActor violations (UI on background thread), Task leaks (detached tasks not cancelled). Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("swift", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Swift ${ctx.codeKind} to modern Swift 5.9+ style. Apply where applicable: guard let over forced unwrap, async/await over completion handlers, Codable for serialization, enum with associated values, struct over class for value semantics. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("swift", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Swift ${ctx.codeKind} concisely. Cover: 1) what it does, 2) Swift/iOS concepts used (optionals, protocols, generics, actors, ARC), 3) non-obvious behavior or gotchas. Use short paragraphs — no padding.\n\n${codeBlock("swift", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write XCTest tests for this Swift ${ctx.codeKind}. Follow AAA structure. Cover: happy paths, nil inputs, boundaries, async throws paths. Mock dependencies via protocol conformances. Output a complete XCTestCase subclass with imports.\n\n${codeBlock("swift", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Swift ${ctx.codeKind}. Check: Dictionary/Set for O(1) lookups, value types (struct/enum) to reduce ARC overhead, background actors for CPU work, SwiftUI rebuild reduction (extract subviews, EquatableView). Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after for each change.\n\n${codeBlock("swift", ctx.selectedCode)}`,
};

export const swiftVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",  label: "$(wrench) Default",              description: "Fix with root cause + inline comments",               modify: (p) => p },
    { id: "unwrap",   label: "$(warning) Force unwrap",        description: "Replace ! with guard let / if let / ??",              modify: (p) => `${p}\n\nReplace every force unwrap (!) with guard let, if let, or ??. Explain why each crash could occur.` },
    { id: "retain",   label: "$(zap) Retain cycle",           description: "Find [weak self] / [unowned self] issues",            modify: (p) => `${p}\n\nFocus on retain cycles: strong reference cycles in closures, delegates, parent-child. Fix with [weak self]/[unowned self].` },
    { id: "actor",    label: "$(shield) @MainActor",          description: "Fix UI updates off main thread, actor isolation",     modify: (p) => `${p}\n\nFocus on actor isolation: UI updates off main thread, add @MainActor, fix Swift concurrency data race warnings.` },
    { id: "task",     label: "$(pulse) Task leak",            description: "Cancel detached Tasks, structured concurrency",       modify: (p) => `${p}\n\nFocus on Task lifecycle: cancel detached Tasks on deinit, prefer TaskGroup/withTaskCancellationHandler.` },
  ],
  refactor: [
    { id: "default",   label: "$(symbol-misc) Default",            description: "Modern Swift 5.9+ refactor with annotations",        modify: (p) => p },
    { id: "protocol",  label: "$(symbol-interface) Protocol-oriented", description: "Extract protocols for polymorphism and testability", modify: (p) => `${p}\n\nApply protocol-oriented design: extract minimal protocols, prefer struct/enum conformers, use protocol extensions.` },
    { id: "async",     label: "$(zap) async/await",               description: "Migrate callbacks/Combine to async/await",            modify: (p) => `${p}\n\nMigrate completion handlers and Combine publishers to async/await with withCheckedContinuation/withThrowingTaskGroup.` },
    { id: "codable",   label: "$(file-code) Codable models",       description: "Replace manual parsing with Codable + CodingKeys",   modify: (p) => `${p}\n\nReplace manual JSON parsing with Codable: CodingKeys enum, custom init(from:)/encode(to:) only where needed.` },
    { id: "swiftui",   label: "$(symbol-class) SwiftUI extraction", description: "Split large View into smaller parameterized views",  modify: (p) => `${p}\n\nSplit the large View body: extract subviews into parameterized SwiftUI View structs. Map state owner to each subview.` },
  ],
  explain: [
    { id: "default",   label: "$(book) Default",                    description: "ARC, concurrency, SwiftUI state, protocols",         modify: (p) => p },
    { id: "arc",       label: "$(zap) ARC & retain cycles",          description: "Reference counting, capture lists, deinit",           modify: (p) => `${p}\n\nFocus on ARC: retain/release, weak vs unowned semantics, capture list [weak self] in closures, deinit timing.` },
    { id: "actors",    label: "$(shield) Swift concurrency",         description: "@MainActor, actor isolation, Sendable",              modify: (p) => `${p}\n\nFocus on Swift concurrency: actor isolation rules, @MainActor, Task/TaskGroup, async context switches, Sendable.` },
    { id: "state",     label: "$(pulse) SwiftUI state & binding",    description: "@State, @Binding, @Observable, update triggers",    modify: (p) => `${p}\n\nFocus on SwiftUI state: @State vs @Binding vs @ObservableObject vs @Observable (macro). View update triggers.` },
    { id: "protocols", label: "$(symbol-interface) Protocol witnesses", description: "Existential vs generics, associated types, opaque types", modify: (p) => `${p}\n\nFocus on protocols: existential (any P) vs generic (some P), associated types, protocol witness table, where clauses.` },
  ],
  test: [
    { id: "default",  label: "$(beaker) Default",                   description: "XCTest, AAA, mock via protocols",                   modify: (p) => p },
    { id: "async",    label: "$(zap) XCTest async/await",           description: "async test methods with XCTestExpectation / await",  modify: (p) => `${p}\n\nWrite async XCTest: async func test*() throws with await. Show XCTestExpectation for completion-handler callbacks.` },
    { id: "ui",       label: "$(browser) XCUITest",                 description: "XCUIApplication, accessibilityIdentifier queries",   modify: (p) => `${p}\n\nWrite XCUITest: launch XCUIApplication, query by accessibilityIdentifier, simulate taps/swipes, assert existence.` },
    { id: "mocks",    label: "$(gear) Protocol mocks",              description: "Manual protocol mocks without third-party frameworks", modify: (p) => `${p}\n\nWrite protocol-based mocks manually: implement the protocol with recorded calls and configurable return values.` },
    { id: "combine",  label: "$(pulse) Combine testing",            description: "XCTestExpectation + sink for Publisher assertions",  modify: (p) => `${p}\n\nTest Combine publishers: subscribe with sink, collect emitted values, use XCTestExpectation for async completion.` },
  ],
  optimize: [
    { id: "default",  label: "$(dashboard) Default",                description: "SwiftUI rebuilds, background actors, CoW, Instruments", modify: (p) => p },
    { id: "swiftui",  label: "$(refresh) SwiftUI rebuild reduction", description: "Extract subviews, EquatableView, stable state",     modify: (p) => `${p}\n\nMinimize SwiftUI redraws: extract subviews, use EquatableView, move unchanged state out of parent body.` },
    { id: "actors",   label: "$(pulse) Background actors",          description: "Move CPU work to background actor",                   modify: (p) => `${p}\n\nMove CPU-heavy work to a custom actor (non-@MainActor). Keep @MainActor only for UI updates.` },
    { id: "cow",      label: "$(zap) Copy-on-write",                description: "Ensure struct mutations minimize CoW copies",         modify: (p) => `${p}\n\nMinimize CoW overhead: inout parameters, avoid multiple references before mutation, isKnownUniquelyReferenced.` },
    { id: "profile",  label: "$(search) Instruments guide",         description: "Time Profiler, Allocations, SwiftUI instrument",     modify: (p) => `${p}\n\nProvide an Instruments checklist: Time Profiler for CPU, Allocations for memory, SwiftUI instrument for redraws.` },
  ],
};
