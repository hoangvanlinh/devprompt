// templates/dart.ts
// ─────────────────────────────────────────────────────────────────────────────
// Dart / Flutter specific prompt builders, one per Intent.
// ─────────────────────────────────────────────────────────────────────────────

import { Intent, PromptBuilder, PromptVariant, codeBlock } from "./common";

export const dartBuilders: Record<Intent, PromptBuilder> = {
  fix_bug:  (ctx) => `File: \`${ctx.fileName}\` Find and fix the bug in this Dart/Flutter ${ctx.codeKind}. Check: null-safety (! unwrap, missing ?), lifecycle (setState after dispose, missing mounted guard), and unawaited Futures. Reply with: 1) root cause in one sentence, 2) complete corrected code with inline comments on every changed line.\n\n${codeBlock("dart", ctx.selectedCode)}`,
  refactor:  (ctx) => `File: \`${ctx.fileName}\` Refactor this Dart/Flutter ${ctx.codeKind} to idiomatic style. Apply where applicable: const constructors, widget extraction to StatelessWidget, BLoC/Riverpod over setState, named constants over magic values. Preserve the public API and existing behavior. Reply with: 1) bullet list of changes with rationale, 2) complete refactored code.\n\n${codeBlock("dart", ctx.selectedCode)}`,
  explain:  (ctx) => `File: \`${ctx.fileName}\` Explain this Dart/Flutter ${ctx.codeKind} concisely. Cover: 1) what it does and its role in the widget tree, 2) key Flutter/Dart concepts used (lifecycle, null-safety, state management), 3) any non-obvious behavior or gotchas. Use short paragraphs — no padding.\n\n${codeBlock("dart", ctx.selectedCode)}`,
  test:  (ctx) => `File: \`${ctx.fileName}\` Write tests for this Dart/Flutter ${ctx.codeKind} using flutter_test and mocktail. Follow AAA structure. Cover: happy paths, edge cases (null, empty, boundary), exception paths. Output a complete test file with imports.\n\n${codeBlock("dart", ctx.selectedCode)}`,
  optimize:  (ctx) => `File: \`${ctx.fileName}\` Optimize this Dart/Flutter ${ctx.codeKind} for performance. Check: unnecessary widget rebuilds, missing const constructors, Column+map vs ListView.builder, uncancel'd StreamSubscriptions. Reply with: 1) identified bottlenecks, 2) complete optimized code, 3) Big-O before/after if applicable.\n\n${codeBlock("dart", ctx.selectedCode)}`,
};

export const dartVariants: Record<Intent, PromptVariant[]> = {
  fix_bug: [
    { id: "default",   label: "$(wrench) Default",           description: "Fix with root cause + inline comments",              modify: (p) => p },
    { id: "nullsafe",  label: "$(shield) Null safety",       description: "Focus on null-safety violations and ? / ! usage",    modify: (p) => `${p}\n\nFocus on null-safety: identify every !, forced cast, and missing null check.` },
    { id: "lifecycle", label: "$(sync) Widget lifecycle",    description: "Focus on initState/dispose/build-cycle bugs",        modify: (p) => `${p}\n\nFocus on widget lifecycle: check initState, dispose, mounted guards, and setState calls.` },
    { id: "async",     label: "$(zap) Async / Future",       description: "Trace unawaited Futures and async/await misuse",     modify: (p) => `${p}\n\nFocus on async: trace unawaited Futures, missing await, StreamSubscription leaks.` },
    { id: "fix_test",  label: "$(beaker) Fix + widget test", description: "Fix + add a minimal flutter_test that reproduces it", modify: (p) => `${p}\n\nAlso write a minimal flutter_test widget test that would have caught this bug.` },
  ],
  refactor: [
    { id: "default",   label: "$(symbol-misc) Default",              description: "Idiomatic Dart/Flutter refactor",                  modify: (p) => p },
    { id: "extract",   label: "$(symbol-class) Widget extraction",   description: "Extract inline widgets to named StatelessWidget",   modify: (p) => `${p}\n\nFocus: extract any inline widget subtrees into named StatelessWidget or ConsumerWidget classes.` },
    { id: "riverpod",  label: "$(circuit-board) setState→Riverpod", description: "Migrate setState to Riverpod providers",            modify: (p) => `${p}\n\nMigrate setState usage to Riverpod (StateProvider / NotifierProvider). Show provider definitions.` },
    { id: "bloc",      label: "$(symbol-event) To BLoC",             description: "Restructure to BLoC pattern (Event/State/Bloc)",    modify: (p) => `${p}\n\nRe-structure to BLoC: define Events, States, and the Bloc class; show the widget side.` },
    { id: "const",     label: "$(check) Const sweep",                description: "Add const everywhere possible for rebuild savings",  modify: (p) => `${p}\n\nSweep for every location where const can be added (constructors, widgets, values). Explain each.` },
  ],
  explain: [
    { id: "default",   label: "$(book) Default",               description: "Purpose, concepts, lifecycle, gotchas",              modify: (p) => p },
    { id: "tree",      label: "$(type-hierarchy) Widget tree",  description: "Walk the widget tree and describe each node",        modify: (p) => `${p}\n\nWalk the widget tree top-down; explain each node's role and rebuild trigger.` },
    { id: "state",     label: "$(pulse) State flow",            description: "Trace state changes and rebuild triggers",            modify: (p) => `${p}\n\nTrace every state change: what triggers a rebuild, which widgets rebuild, and why.` },
    { id: "lifecycle", label: "$(sync) Lifecycle",              description: "Map full lifecycle: initState → dispose",            modify: (p) => `${p}\n\nMap the full lifecycle: initState → didChangeDependencies → build → didUpdateWidget → dispose.` },
    { id: "beginner",  label: "$(mortar-board) Beginner",       description: "Simple language, no jargon, use analogies",          modify: (p) => `${p}\n\nExplain to a Flutter beginner — avoid jargon, use real-world analogies.` },
  ],
  test: [
    { id: "default",     label: "$(beaker) Default",             description: "flutter_test + mocktail, AAA",                        modify: (p) => p },
    { id: "widget",      label: "$(symbol-class) Widget test",   description: "pump() widget, test interactions and state",          modify: (p) => `${p}\n\nWrite a widget test: use tester.pumpWidget(), tap interactions, and verify UI state. Include a golden test.` },
    { id: "bloc",        label: "$(symbol-event) BLoC test",     description: "blocTest() with act/expect for each state",           modify: (p) => `${p}\n\nWrite BLoC tests using blocTest(): define input events, verify emitted states. Cover error path.` },
    { id: "integration", label: "$(play) Integration test",      description: "integration_test package, real device/emulator",    modify: (p) => `${p}\n\nWrite an integration_test that boots the real app, navigates to the screen, and verifies behavior.` },
    { id: "edge",        label: "$(shield) Edge cases",          description: "Null, empty list, network error, loading state",      modify: (p) => `${p}\n\nFocus on edge cases: null data, empty list, loading state, network error, and offline mode.` },
  ],
  optimize: [
    { id: "default",   label: "$(dashboard) Default",          description: "Rebuilds, const, ListView.builder, stream cleanup",   modify: (p) => p },
    { id: "rebuilds",  label: "$(refresh) Reduce rebuilds",    description: "const, RepaintBoundary, selective Consumer",          modify: (p) => `${p}\n\nFocus: add const constructors, RepaintBoundary, and narrow Consumer/Selector scopes to minimize rebuilds.` },
    { id: "listview",  label: "$(list-ordered) ListView",      description: "Convert to ListView.builder / SliverList",            modify: (p) => `${p}\n\nConvert any Column+map widget list to ListView.builder or SliverList for lazy rendering.` },
    { id: "memory",    label: "$(zap) Memory / streams",       description: "Dispose subscriptions, prevent image cache leaks",    modify: (p) => `${p}\n\nFocus on memory: cancel StreamSubscriptions, dispose controllers, and avoid image cache leaks.` },
    { id: "profile",   label: "$(search) Profiling guide",     description: "Flutter DevTools checklist for this code",            modify: (p) => `${p}\n\nProvide a Flutter DevTools profiling checklist: which tabs to use, metrics to watch, likely hotspots.` },
  ],
};
