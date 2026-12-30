<p align="center">
  <a href="https://gpt2claude.com"><img src="docs/img/banner.png" alt="GPT2Claude Migration Kit: export everything from ChatGPT and bring it to Claude" width="100%"></a>
</p>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-3.0.0-ffb224?style=flat-square&labelColor=131313" alt="Version 3.0.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ffb224?style=flat-square&labelColor=131313" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Firefox-extension-ffb224?style=flat-square&labelColor=131313" alt="Firefox extension">
  <img src="https://img.shields.io/badge/Chrome%20%C2%B7%20Edge%20%C2%B7%20Safari-console%20script-ffb224?style=flat-square&labelColor=131313" alt="Console script for Chrome, Edge and Safari">
  <img src="https://img.shields.io/badge/uploads-none-6fe08a?style=flat-square&labelColor=131313" alt="Nothing is uploaded">
</p>

<p align="center">
  <b><a href="https://gpt2claude.com">Get the tool</a></b> ·
  <a href="https://gpt2claude.com/viewer">Viewer</a> ·
  <a href="#how-to-run-it">How to run it</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

# GPT2Claude Migration Kit

Export everything from ChatGPT (conversations, memories, custom instructions, Library files and generated images) and bring it to Claude. Free, open source, and it runs in your browser. Nothing is uploaded anywhere.

<table>
  <tr>
    <td width="32%" valign="top"><img src="docs/img/panel.png" alt="The export panel on chatgpt.com with tiles for memories, conversations, instructions, Library files and generated images"></td>
    <td width="68%" valign="top"><img src="docs/img/viewer.png" alt="The conversation viewer showing a chat with reasoning, an attachment, another version of a reply and sources"></td>
  </tr>
  <tr>
    <td align="center"><sub>Export panel on chatgpt.com</sub></td>
    <td align="center"><sub>Conversation viewer (sample data)</sub></td>
  </tr>
</table>

## What it exports

| Export | What you get | File |
| --- | --- | --- |
| Memories | Every fact ChatGPT saved about you, including project memories, each with the date it was saved | `chatgpt_memories.md` |
| Conversations | All chats: main list, archived, shared and inside projects | `chatgpt_all_conversations.json` |
| Instructions | Custom instructions and scheduled tasks | `chatgpt_instructions.json` |
| Library files | Files in your ChatGPT Library, chosen by type, size, date or name | `chatgpt_library.zip` |
| Generated images | Images ChatGPT made for you, with prompts | `chatgpt_images.zip` |

The conversations file also keeps what most exports drop: regenerated replies and edited branches in full, reasoning summaries, attachments and the links behind citations. If something cannot be read, the tool shows a warning and records it in the file.

## How to run it

### Firefox: extension

1. Download the signed extension from [gpt2claude.com](https://gpt2claude.com/#install) (Firefox 140 or newer).
2. Open [chatgpt.com](https://chatgpt.com) and log in.
3. Click the toolbar icon, then "Open export panel".

### Chrome, Edge, Safari, Brave and any other browser: console script

1. On [gpt2claude.com](https://gpt2claude.com/#install), click "Copy script" (or copy [`gpt2claude-console.js`](gpt2claude-console.js) from this repo).
2. Open [chatgpt.com](https://chatgpt.com), log in, and open the browser console (`F12`, or `Cmd+Option+J` on a Mac).
3. If the browser warns about pasting, type `allow pasting` and press Enter.
4. Paste the script and press Enter. The export panel opens.

The console script is the same code as the extension. The bookmarklet from v2.7 is retired: the tool no longer fits in a bookmark.

## Browse your export

Open the **[Conversation Viewer](https://gpt2claude.com/viewer)** and drop your files in. It shows conversations with search and model filter, other versions of a reply side by side (arrow keys switch), reasoning, tool output, attachments and sources, plus your memories, instructions and scheduled tasks. It works offline: [download `viewer.html`](https://gpt2claude.com/viewer.html).

## Import to Claude

1. **Memories first.** Upload `chatgpt_memories.md` to [claude.ai](https://claude.ai) and ask Claude to read every item and remember these facts about you. Each memory carries the date it was saved, so tell Claude to treat old ones as possibly out of date.
2. **Instructions.** Paste your custom instructions into Claude's personal preferences or a Project's instructions.
3. **Conversations.** Upload `chatgpt_all_conversations.json` and ask for a summary of your projects, decisions and personal context. For a large history, export in smaller sets with the title filter or zip the file.

## Privacy

- Runs in your browser and talks only to chatgpt.com, with your own login.
- No server, no account, no tracking. Files are saved by a normal browser download.
- The extension requests `activeTab`, `storage` and `notifications`, and declares that it collects no data.

## When something breaks

ChatGPT's internal interfaces are undocumented and change. If an export looks wrong:

1. Open the **Debug** tab in the panel and click "Run API check".
2. Click "Download diagnostic report".
3. Attach the report to a [GitHub issue](https://github.com/siamsnus/GPT2Claude-Migration-Kit/issues).

The report holds endpoint names, status codes, timings, counts and field names. It never contains chat text, titles, project names, file names, links or tokens.

## Repository layout

| Path | What it is |
| --- | --- |
| `extension/` | Source of the Firefox extension (not minified) |
| `gpt2claude-console.js` | Console script, built from the extension source |
| `build/build_console.py` | Rebuilds the console script: `python3 build/build_console.py` |
| `viewer.html` | Conversation viewer, one self-contained file |
| `index.html` | Landing page of gpt2claude.com |
| `docs/img/` | Images used in this README |

## Notes

- OpenAI's terms restrict automated extraction. This tool reads only your own data through your own session; read the terms and decide for yourself.
- Not affiliated with OpenAI or Anthropic.
- Memory extraction logic credited to [KylieKat17](https://github.com/KylieKat17/Migration-Kit-Discrepancy-Audit).

MIT License. Built with Claude by [Siamsnus](https://www.siamsnus.com).
