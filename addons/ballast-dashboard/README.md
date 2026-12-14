# Ballast dashboard pane (optional, Claude Code)

The Ballast dashboard in a pane beside the chat in Claude Code (VS Code, desktop and terminal):

- **Vitals** as speedometer dials (disk, memory, graphics memory), with green, amber and red zones.
- **Where your disk goes** as a pie, **AI tools running now** and **space by tool** as bar charts.
- Every item with a tick box: Clear for Green and Yellow, Check first for Grey, Red locked.
- **Send my choices** sends your ticks to Claude as a message. Claude re-checks each item, asks you in the chat to
  confirm each one, and deletes it itself. Nothing is deleted from the pane.

The agent fills it by calling the pane's `show_dashboard` tool with the data block described in
[plugin/dashboard.md](../../plugin/dashboard.md). The pane validates the data, shows names and paths as plain text,
and makes no network requests.

This add-on is code (a Claude Code hooks module), so it is **not** part of the text-only `ballast` plugin that
Claude's plugin directory lists. Install it next to Ballast from this repository's marketplace:

```
/plugin marketplace add chittychat-studio/Ballast#v0.1.10
/plugin install ballast-dashboard@ballast
```

Open the pane at any time with `/ballast-dashboard`.
