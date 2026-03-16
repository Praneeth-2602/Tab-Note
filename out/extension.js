"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const NOTE_KEY_PREFIX = "tabnotes:";
let statusBarItem;
let diagnosticCollection;
function getSettings() {
    const config = vscode.workspace.getConfiguration("tab-notes");
    const icon = config.get("statusBarIcon", "note");
    const tone = config.get("statusBarTone", "warning");
    return { icon, tone };
}
function toneToColor(tone) {
    switch (tone) {
        case "warning":
            return new vscode.ThemeColor("statusBarItem.warningBackground");
        case "info":
            return new vscode.ThemeColor("statusBarItem.prominentBackground");
        case "neutral":
        default:
            return undefined;
    }
}
function activate(context) {
    // Status bar item
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarItem.command = "tab-notes.setNote";
    context.subscriptions.push(statusBarItem);
    // Update status bar when active editor changes
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(() => updateStatusBar(context)));
    // React to configuration changes
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("tab-notes.statusBarIcon") ||
            event.affectsConfiguration("tab-notes.statusBarTone")) {
            updateStatusBar(context);
        }
    }));
    // Commands
    context.subscriptions.push(vscode.commands.registerCommand("tab-notes.setNote", () => setNote(context)), vscode.commands.registerCommand("tab-notes.clearNote", () => clearNote(context)), vscode.commands.registerCommand("tab-notes.showAll", () => showAllNotes(context)));
    updateStatusBar(context);
}
function getNoteKey(uri) {
    return NOTE_KEY_PREFIX + uri.toString();
}
function getNote(context, uri) {
    return context.workspaceState.get(getNoteKey(uri));
}
function formatNotePreview(note) {
    const firstLine = note.split(/\r?\n/)[0] ?? "";
    const trimmed = firstLine.trim();
    if (trimmed.length === 0)
        return "(no text)";
    return trimmed.length > 60 ? `${trimmed.slice(0, 57)}...` : trimmed;
}
async function setNote(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage("No active file to annotate.");
        return;
    }
    const uri = editor.document.uri;
    const existing = getNote(context, uri);
    const input = await vscode.window.showInputBox({
        prompt: "Set a note for this tab",
        value: existing ?? "",
        placeHolder: "e.g. fixing auth bug, refactoring later, don't close!",
    });
    if (input === undefined)
        return; // user cancelled
    if (input.trim() === "") {
        await context.workspaceState.update(getNoteKey(uri), undefined);
        vscode.window.showInformationMessage("Tab note cleared.");
    }
    else {
        await context.workspaceState.update(getNoteKey(uri), input.trim());
        vscode.window.showInformationMessage(`Note saved: "${input.trim()}"`);
    }
    updateStatusBar(context);
}
async function clearNote(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor)
        return;
    await context.workspaceState.update(getNoteKey(editor.document.uri), undefined);
    vscode.window.showInformationMessage("Tab note cleared.");
    updateStatusBar(context);
}
async function showAllNotes(context) {
    // Gather all keys from workspaceState
    const keys = context.workspaceState.keys().filter((k) => k.startsWith(NOTE_KEY_PREFIX));
    if (keys.length === 0) {
        const choice = await vscode.window.showInformationMessage("No tab notes yet.", "Add first note");
        if (choice === "Add first note") {
            await setNote(context);
        }
        return;
    }
    const settings = getSettings();
    const items = keys.map((key) => {
        const uriStr = key.slice(NOTE_KEY_PREFIX.length);
        const note = context.workspaceState.get(key) ?? "";
        const uri = vscode.Uri.parse(uriStr);
        const fileName = uri.path.split("/").pop() ?? uriStr;
        const relPath = vscode.workspace.asRelativePath(uri, false);
        const pathParts = relPath.split(/[\\/]/);
        const parent = pathParts.length > 1 ? pathParts.slice(0, -1).pop() : undefined;
        return {
            label: `$(${settings.icon}) ${fileName}`,
            description: formatNotePreview(note),
            detail: parent ? `${parent} • ${relPath}` : relPath,
        };
    });
    const selected = await vscode.window.showQuickPick(items, {
        placeHolder: "All annotated tabs — select to open",
        matchOnDescription: true,
    });
    if (selected?.detail) {
        const doc = await vscode.workspace.openTextDocument(selected.detail);
        await vscode.window.showTextDocument(doc);
    }
}
function updateStatusBar(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        statusBarItem.hide();
        return;
    }
    const { icon, tone } = getSettings();
    const backgroundColor = toneToColor(tone);
    const note = getNote(context, editor.document.uri);
    if (note) {
        statusBarItem.text = `$(${icon}) ${note}`;
        statusBarItem.tooltip = note;
        statusBarItem.backgroundColor = backgroundColor;
        statusBarItem.show();
    }
    else {
        statusBarItem.text = `$(${icon}) Add tab note`;
        statusBarItem.tooltip = "Click to add a note for this tab";
        statusBarItem.backgroundColor = undefined;
        statusBarItem.show();
    }
}
function deactivate() {
    statusBarItem?.dispose();
}
//# sourceMappingURL=extension.js.map