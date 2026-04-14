import * as vscode from "vscode";
import { templates, Intent } from "./templates";
import { getVariants } from "./templates";
import { extractContext, ExtractedContext } from "./contextExtractor";
import { generatePrompt } from "./promptEngine";
import {
  collectDiagnostics,
  DiagnosticItem,
} from "./diagnosticsCollector";
import { codeBlock } from "./templates/common";

const LAST_INTENT_KEY = "devprompt.lastIntent";

// ─── Status bar notification ─────────────────────────────────────────────────
let _lastPromptContent = "";
let _statusBar: vscode.StatusBarItem | undefined;
let _hideTimer: ReturnType<typeof setTimeout> | undefined;

function flashStatus(msg: string, withPreview: boolean): void {
  if (!_statusBar) { return; }
  if (_hideTimer) { clearTimeout(_hideTimer); }
  _statusBar.text = `$(check) ${msg}${withPreview ? "  $(eye)" : ""}`;
  _statusBar.tooltip = withPreview ? "Click to open prompt preview" : undefined;
  _statusBar.command = withPreview ? "devprompt._showLastPreview" : undefined;
  _statusBar.show();
  _hideTimer = setTimeout(() => _statusBar?.hide(), 5000);
}

// ─── Shared generation logic ──────────────────────────────────────────────────

async function runGenerate(
  editor: vscode.TextEditor,
  intent: Intent,
  modify: (p: string) => string = (p) => p
): Promise<void> {
  const ctx = extractContext(editor);
  const frameworkLabel = ctx.framework !== "None" ? ` · ${ctx.framework}` : "";

  const { prompt: basePrompt, usedFallback } = generatePrompt(intent, ctx);
  const prompt = modify(basePrompt);

  _lastPromptContent = prompt;
  await vscode.env.clipboard.writeText(prompt);

  const selectionLabel = ctx.hasSelection
    ? `lines ${ctx.selectionStartLine}–${ctx.selectionEndLine}`
    : "whole file";
  const fallbackNote = usedFallback ? " · generic template" : "";

  flashStatus(`Prompt copied! (${ctx.language}${frameworkLabel} · ${selectionLabel}${fallbackNote})`, true);
}

// ─── Fix-problems prompt builder ─────────────────────────────────────────────

function buildFixProblemsPrompt(
  ctx: ExtractedContext,
  items: DiagnosticItem[]
): string {
  const problemsList = items
    .map((p) => `Line ${p.line}: ${p.message} [${p.severity}]`)
    .join("\n");

  return `File: \`${ctx.fileName}\`

Fix all ${items.length} IDE problem${items.length === 1 ? "" : "s"} below. Return corrected code with inline comments and, for each problem, the root cause and fix explanation.

## Problems
${problemsList}

## Code
${codeBlock(ctx.language, ctx.selectedCode)}`;
}

// ─── Fix-problems flow (mirrors runGenerate) ──────────────────────────────────

async function runFixProblems(
  editor: vscode.TextEditor
): Promise<void> {
  const ctx = extractContext(editor);
  const items = collectDiagnostics("active");

  if (items.length === 0) {
    vscode.window.showInformationMessage("No problems found in this file.");
    return;
  }

  const prompt = buildFixProblemsPrompt(ctx, items);
  _lastPromptContent = prompt;
  await vscode.env.clipboard.writeText(prompt);

  const frameworkLabel = ctx.framework !== "None" ? ` · ${ctx.framework}` : "";
  flashStatus(`Prompt copied! (${ctx.language}${frameworkLabel} · ${items.length} problem${items.length === 1 ? "" : "s"})`, true);
}

// ─── Extension entry point ────────────────────────────────────────────────────

export function activate(context: vscode.ExtensionContext): void {

  // ── Command 1: Generate Prompt (pick template) ────────────────────────────
  // Trigger: Cmd+Shift+/  |  Right-click → Generate Prompt
  // Flow: QuickPick opens with language/framework in title → select intent →
  //       prompt copied to clipboard → optional preview (2 actions total)
  const generateCmd = vscode.commands.registerCommand(
    "devprompt.generatePrompt",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage("AI Prompt Assistant: Open a file first.");
        return;
      }

      const ctx = extractContext(editor);
      const frameworkLabel = ctx.framework !== "None" ? ` · ${ctx.framework}` : "";
      const lastIntent = context.globalState.get<Intent>(LAST_INTENT_KEY);

      // Sort so the last-used template appears at the top
      const sorted = [...templates].sort((a, b) => {
        if (a.id === lastIntent) { return -1; }
        if (b.id === lastIntent) { return 1; }
        return 0;
      });

      const COPY_PROBLEMS_ID = "__copy_problems__";

      const picked = await vscode.window.showQuickPick(
        [
          ...sorted.map((t) => ({
            label: t.id === lastIntent ? `${t.label}  $(history)` : t.label,
            description: t.description,
            id: t.id,
          })),
          {
            label: "$(bug) Fix Problems",
            description: "Generate an AI prompt to fix all IDE problems in this file",
            id: COPY_PROBLEMS_ID,
          },
        ],
        {
          title: `AI Prompt Assistant — ${ctx.language}${frameworkLabel}`,
          placeHolder: "What do you need help with?",
          matchOnDescription: true,
        }
      );

      if (!picked) {
        return;
      }

      if (picked.id === COPY_PROBLEMS_ID) {
        await runFixProblems(editor);
        return;
      }

      // ── Level 2: variant sub-menu ────────────────────────────────────────
      const variants = getVariants(ctx.language, picked.id as Intent);

      interface VariantItem extends vscode.QuickPickItem { modify: (p: string) => string; }

      const pickedVariant = await vscode.window.showQuickPick<VariantItem>(
        variants.map((v) => ({ label: v.label, description: v.description, modify: v.modify })),
        {
          title: `${picked.label.replace(/ *\$\(history\)$/, "")} — Choose style`,
          placeHolder: "Pick a prompt style",
        }
      );

      if (!pickedVariant) {
        return;
      }

      await context.globalState.update(LAST_INTENT_KEY, picked.id);
      await runGenerate(editor, picked.id as Intent, pickedVariant.modify);
    }
  );

  // ── Command 2: Repeat Last Prompt ─────────────────────────────────────────
  // Trigger: Cmd+Shift+.  |  Right-click → Repeat Last Prompt
  // Flow: No UI shown — uses last-used intent directly → clipboard updated
  //       (1 action; falls back to full picker if no history)
  const repeatCmd = vscode.commands.registerCommand(
    "devprompt.repeatLastPrompt",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage("AI Prompt Assistant: Open a file first.");
        return;
      }

      const lastIntent = context.globalState.get<Intent>(LAST_INTENT_KEY);
      if (!lastIntent) {
        // No history yet — fall through to the full picker
        await vscode.commands.executeCommand("devprompt.generatePrompt");
        return;
      }

      await runGenerate(editor, lastIntent);
    }
  );

  _statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);

  const showPreviewCmd = vscode.commands.registerCommand("devprompt._showLastPreview", async () => {
    if (!_lastPromptContent) { return; }
    const doc = await vscode.workspace.openTextDocument({ content: _lastPromptContent, language: "markdown" });
    await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });
  });

  context.subscriptions.push(_statusBar, showPreviewCmd, generateCmd, repeatCmd);
}

export function deactivate(): void {
  if (_hideTimer) { clearTimeout(_hideTimer); }
}
