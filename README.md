# 📝 Tab Notes

> Never forget why a file is open.

Tab Notes lets you annotate any open file with a quick note — visible right in your status bar. Perfect for juggling multiple tasks, context-switching, or just reminding yourself *why* you opened that file 3 hours ago.

---

## Features

- **Set a note** on any open tab in seconds
- Note appears in the **status bar** while that file is active
- **Persists across sessions** — notes survive VS Code restarts
- **Show all notes** — quick-pick list with previews and relative paths
- **Clear a note** when you're done

---

## Usage

| Action | Shortcut (Win/Linux) | Shortcut (Mac) |
|---|---|---|
| Set / edit note | `Ctrl+Alt+K` | `Cmd+Alt+K` |
| Clear note | `Ctrl+Alt+L` | `Cmd+Alt+L` |
| Show all notes | `Ctrl+Alt+O` | `Cmd+Alt+O` |

You can also right-click a tab title and use **"Set Note"** or **"Clear Note"** from the context menu.

---

## Settings

- `tab-notes.statusBarIcon` — pick the status bar icon for noted tabs (note, tag, comment-discussion, pencil, bookmark)
- `tab-notes.statusBarTone` — choose the background tone for noted tabs (warning, info, neutral)

---

## Why?

You have 12 tabs open. You know *why* you opened each one... until you don't.

Tab Notes is the sticky note on your monitor, but for your editor tabs. No config, no setup — just install and annotate.

---

## Installation

### From Marketplace
Search **"Tab Notes"** in the VS Code Extensions panel.

### From Source
```bash
git clone https://github.com/your-username/tab-notes
cd tab-notes
npm install
# Press F5 in VS Code to run in Extension Development Host
```

---

## Contributing

PRs are welcome! A few ideas for future versions:

- [ ] Colored labels per note
- [ ] Notes visible in Explorer panel
- [ ] Export all notes as markdown
- [ ] Note templates (e.g. "bug fix", "review later", "don't close")

Open an issue to discuss before building something large.

---

## License

MIT
