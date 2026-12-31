<p align="center">
  <a href="https://gpt2claude.com"><img src="docs/img/banner.png" alt="GPT2Claude Migration Kit · Bring your ChatGPT context to Claude" width="100%"></a>
</p>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-3.0.4-ffb224?style=flat-square&labelColor=131313" alt="Version 3.0.4"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ffb224?style=flat-square&labelColor=131313" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Firefox-extension-ffb224?style=flat-square&labelColor=131313" alt="Firefox extension">
  <img src="https://img.shields.io/badge/Chrome%20%C2%B7%20Edge%20%C2%B7%20Brave-console%20script-ffb224?style=flat-square&labelColor=131313" alt="Console script for Chrome, Edge and Brave">
  <img src="https://img.shields.io/badge/viewer-offline-6fe08a?style=flat-square&labelColor=131313" alt="Offline viewer">
</p>

<p align="center">
  <b><a href="https://gpt2claude.com">Website</a></b> ·
  <a href="https://gpt2claude.com/#start">First export guide</a> ·
  <a href="https://gpt2claude.com/viewer">Viewer</a> ·
  <a href="#how-to-run-it">How to run it</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

# GPT2Claude Migration Kit

Save ChatGPT chats, memories and instructions to your device. Browse them offline, then choose what to share with Claude. You can also export Library files and generated images.

**[New here? Start with one preference.](https://gpt2claude.com/#start)** Follow the six illustrated steps to save your memories, find the downloaded file and check what Claude kept. Firefox has a signed extension if you prefer to avoid running code yourself.

**[Download Firefox 3.0.4](https://github.com/Siamsnus/GPT2Claude-Migration-Kit/releases/download/v3.0.4/gpt2claude-migration-kit-3.0.4.xpi)** · [Release notes and checksums](https://github.com/Siamsnus/GPT2Claude-Migration-Kit/releases/tag/v3.0.4) · [Open the viewer](https://siamsnus.github.io/GPT2Claude-Migration-Kit/viewer)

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
| Memories | Available memories, including project entries and dates when provided | `chatgpt_memories.md` |
| Conversations | Selected chats from the main list, archive, shared links and projects | `chatgpt_all_conversations.json` |
| Instructions | Custom instructions and scheduled tasks | `chatgpt_instructions.json` |
| Library files | Files in your ChatGPT Library, chosen by type, size, date or name | `chatgpt_library.zip` |
| Generated images | Images ChatGPT made for you, with prompts | `chatgpt_images.zip` |

Conversation files can include alternate replies, reasoning summaries, attachment references and source links. Check counts and warnings before relying on an archive. Undocumented interfaces may change and some records may be unavailable.

## How to run it

### Browse a local export

Open [viewer.html](viewer.html) from a downloaded copy of this repository, or save the [hosted viewer](https://gpt2claude.com/viewer.html) for offline use. Choose a conversation JSON file, memories Markdown file or instructions JSON file. Use **Load more files** to merge conversation archives. When IDs match, the viewer favors a readable record, then the latest timestamp. **Start over** clears the current view. Source files stay unchanged.

For a built-in export, see [OpenAI’s data export instructions](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data). Unpack the archive first and choose a compatible conversation JSON file.

### Firefox

Use desktop Firefox 140 or later. If Firefox saves the XPI, choose **Install Add-on From File** from the gear menu on the Add-ons Manager page and select the downloaded file. Open ChatGPT, sign in, then use the toolbar button and **Open export panel**. Choose what to save and check the downloaded files. The [extension help](extension/help/help.html) covers filters, optional files and settings.

### Desktop browser guides

[Firefox](https://gpt2claude.com/#install-firefox) · [Chrome](https://gpt2claude.com/#install-chrome) · [Microsoft Edge](https://gpt2claude.com/#install-edge) · [Brave](https://gpt2claude.com/#install-brave) · [Safari on Mac](https://gpt2claude.com/#install-safari)

Firefox uses a signed extension. Chrome, Edge and Brave passed offline tests with sample data. The Safari instructions are available, but the exporter has not been tested in Safari.

The [console bundle](gpt2claude-console.js) is generated from the extension source. It runs with access to the active ChatGPT tab. Review it first and respect browser security warnings. Use the official export if you are unsure. The old bookmarklet has been retired.

## Saving and retrying

1. Scan conversations, choose the scope and check for warnings.
2. Check that the file appears in Downloads. If the download was cancelled, choose **Download again**. You can stop an export at any time: the chats already downloaded are saved as `chatgpt_conversations_INCOMPLETE.json`.
3. Select **I saved the file** to update local history. Unreadable or unverified records stay eligible for retry. If ChatGPT keeps rate limiting, the export pauses with an incomplete file and a **Continue export** button. Nothing downloaded is lost, and the next export fetches only the missing chats.

The kit skips confirmed conversations only for the same account, revision and branch/summary settings. Unknown dates, ambiguous accounts and legacy ID-only records are included again. Disable skipping in Settings for a full export.

## Using your files with Claude

Choose the guide that fits what you have saved.

- [Continue a ChatGPT conversation in Claude](https://gpt2claude.com/#history) with a worked example of a trip itinerary.
- [Move memories, writing preferences and project instructions](https://gpt2claude.com/#import) into the appropriate Claude settings.
- [Open an existing ChatGPT export ZIP](https://gpt2claude.com/#archive) and search the extracted conversation files without installing the exporter.

Review dated memories and leave out private or outdated entries. Check the result against [Claude’s memory import guide](https://support.claude.com/en/articles/12123587-import-and-export-your-memory-from-claude). Keep the original archive. The kit does not recreate your chat list inside Claude.

## Privacy and support

Exports use your signed-in ChatGPT session. File downloads may come from provider storage. The kit has no upload service. Chat files, prompts and attachments can contain private information. Optional account details go to a separate file.

Settings, history and confirmed revision identifiers are stored locally. Firefox uses extension storage. The console version uses the ChatGPT origin’s local storage, which scripts on that origin can access. Clear data in the panel’s Settings.

[File an issue](https://github.com/Siamsnus/GPT2Claude-Migration-Kit/issues) with the version, browser and a description using invented examples. Review the exact diagnostic summary in **Debug** before deciding whether to share it. Keep raw chats, unreviewed logs and account files private.

## Development

The Firefox code in `extension/` is the source for both versions. Use Python 3.9+ and Node.js 20+ for local checks.

```sh
python build/build_console.py
node tests/export.test.cjs
python build/release.py --check
```

See the [release guide](docs/releasing.md) for offline UI tests, screenshots, packaging and verification. The static site uses `index.html`, `viewer.html`, `404.html`, `og-image.png`, the console bundle, the viewer screenshot, the icons in `docs/img/browsers/` and the walkthrough images in `docs/img/start/`. The hosted persona editor is managed separately.

## License and credits

[MIT](LICENSE) · Built with Claude by Siamsnus. Memory extraction credit goes to KylieKat17. This independent project is unaffiliated with OpenAI or Anthropic. Review [OpenAI’s terms](https://openai.com/policies/row-terms-of-use/) before using automated export tools.

The 64 px browser icons come from [Browser Logos](https://github.com/alrra/browser-logos/tree/58881b84c4d73adc03c06fa2c275a7abee02d935/src). Logos and trademarks belong to their respective owners.
