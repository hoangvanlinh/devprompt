# AI Prompt Assistant

> Generate high-quality AI prompts from your code context — right inside VS Code.

---

## Features

| Command | Shortcut | Description |
|---|---|---|
| **Generate Prompt** | `Cmd+Shift+/` | Pick an intent and copy a context-aware prompt |
| **Repeat Last Prompt** | `Cmd+Shift+.` | Re-run the last used template instantly |
| **Copy Problems** _(devprompt)_ | Command Palette | Copy diagnostics (active file or workspace) as text or JSON |
| **Copy Problems** _(extension)_ | Command Palette | Copy active-file diagnostics as human-readable text |

### Generate Prompt

Open any source file, press `Cmd+Shift+/` (macOS) or `Ctrl+Shift+/` (Windows/Linux), pick an intent and the prompt is copied to your clipboard — ready to paste into ChatGPT, Copilot Chat, or any AI tool.

Supported intents:

- **Fix Bug** — diagnose and fix the selected code
- **Refactor** — restructure for clarity and maintainability
- **Explain** — produce a plain-English explanation
- **Write Tests** — generate unit tests
- **Optimize** — improve performance

### Language Support

Full context-aware templates for:

- Dart / Flutter
- JavaScript / TypeScript
- Python

All other languages fall back to a generic template automatically.

### Copy Problems

Copy diagnostics from the VS Code Problems panel to the clipboard.

- **`devprompt.copyProblems`** — choose scope (active file / workspace) and format (readable text / JSON)
- **`extension.copyProblems`** — one-click copy for the active file in human-readable format:

```
Line 4: Unused import 'fs'
Severity: Warning

Line 12: Type 'string' is not assignable to type 'number'
Severity: Error
```

---

## Installation

### From VSIX (local build)

```bash
npm run compile && \
vsce package --no-dependencies --skip-license && \
code --install-extension ai-prompt-assistant-0.1.0.vsix
```

### From VS Code Marketplace

Search for **AI Prompt Assistant** in the Extensions panel (`Cmd+Shift+X`).

---

## Requirements

- VS Code `^1.85.0`
- Node.js `>=18` (for development)

---

## Development

```bash
# Install dependencies
npm install

# Compile
npm run compile

# Watch mode
npm run watch

# Lint
npm run lint
```

Press `F5` in VS Code to open an Extension Development Host.

---

## Project Structure

```
src/
├── extension.ts          # Entry point, command registration
├── promptEngine.ts       # Intent → prompt resolution
├── contextExtractor.ts   # Reads language, selection, file name from editor
├── diagnosticsCollector.ts  # Reads Problems panel, formatters
├── templates.ts          # Template registry facade
└── templates/
    ├── common.ts         # Types, intent metadata, fallback builders
    ├── dart.ts           # Dart/Flutter builders
    ├── javascript.ts     # JavaScript/TypeScript builders
    └── python.ts         # Python builders
```

---

## License

MIT © 2026 devprompt