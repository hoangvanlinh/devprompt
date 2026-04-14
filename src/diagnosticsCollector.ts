import * as vscode from "vscode";
import * as path from "path";

// ─── Types ────────────────────────────────────────────────────────────────────

export type DiagnosticSeverityLabel = "Error" | "Warning" | "Information" | "Hint";

export interface DiagnosticItem {
  filePath: string;
  fileName: string;
  line: number;
  column: number;
  severity: DiagnosticSeverityLabel;
  message: string;
  source: string | undefined;
  code: string | number | undefined;
}

export type DiagnosticScope = "active" | "workspace";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function severityLabel(severity: vscode.DiagnosticSeverity): DiagnosticSeverityLabel {
  switch (severity) {
    case vscode.DiagnosticSeverity.Error:       return "Error";
    case vscode.DiagnosticSeverity.Warning:     return "Warning";
    case vscode.DiagnosticSeverity.Information: return "Information";
    case vscode.DiagnosticSeverity.Hint:        return "Hint";
  }
}

function toItem(uri: vscode.Uri, d: vscode.Diagnostic): DiagnosticItem {
  return {
    filePath: uri.fsPath,
    fileName: path.basename(uri.fsPath),
    line: d.range.start.line + 1,
    column: d.range.start.character + 1,
    severity: severityLabel(d.severity),
    message: d.message,
    source: d.source,
    code: typeof d.code === "object" ? d.code.value : d.code,
  };
}

// ─── Collection ───────────────────────────────────────────────────────────────

/**
 * Collects VS Code diagnostics for either the active file or all workspace files.
 * Returns an empty array when there are no diagnostics.
 */
export function collectDiagnostics(scope: DiagnosticScope): DiagnosticItem[] {
  if (scope === "active") {
    const uri = vscode.window.activeTextEditor?.document.uri;
    if (!uri) {
      return [];
    }
    return vscode.languages.getDiagnostics(uri).map((d) => toItem(uri, d));
  }

  // workspace scope — flatten all [uri, diagnostic[]] tuples
  return vscode.languages
    .getDiagnostics()
    .flatMap(([uri, diagnostics]) => diagnostics.map((d) => toItem(uri, d)));
}

// ─── Formatters ───────────────────────────────────────────────────────────────

/**
 * Serialises diagnostics to a pretty-printed JSON string.
 */
export function formatAsJSON(items: DiagnosticItem[]): string {
  return JSON.stringify(items, null, 2);
}

/**
 * Serialises diagnostics to a human-readable plain-text block, e.g.:
 *
 *   [Error] main.ts:12:5 — Argument of type 'string' is not assignable …
 */
export function formatAsText(items: DiagnosticItem[]): string {
  return items
    .map(
      (item) =>
        `[${item.severity}] ${item.fileName}:${item.line}:${item.column} — ${item.message}`
    )
    .join("\n");
}

/**
 * Serialises diagnostics to the "Copy Problems" human-readable format, e.g.:
 *
 *   Line 4: Unused import 'fs'
 *   Severity: Warning
 */
export function formatAsHumanReadable(items: DiagnosticItem[]): string {
  return items
    .map((item) => `Line ${item.line}: ${item.message}\nSeverity: ${item.severity}`)
    .join("\n\n");
}
