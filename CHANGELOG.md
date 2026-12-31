# v3.0.5 Changelog (31 Dec 2026 UTC)

A bug-fix release. An export that stops no longer loses what it has downloaded. Versions 3.0.3 and 3.0.4 were signed for testing and never published; their reviews found the problems fixed in the first seven points below.

- A second pause saves an updated file whenever the export has moved on or an unchecked copy has changed. 3.0.4 compared chat counts only, so a chat whose check recovered extra messages could be credited to history while the saved file still held the shorter copy.
- Unchecked copies are kept across pauses until the chat is checked. 3.0.4 dropped them when a retry paused again before the next batch arrived.
- If a retry fails to fetch a chat, the earlier unchecked copy is kept in its error row, not replaced by an empty one.
- Stopping during the very first completeness check now shows the paused screen with Continue export and Download again. 3.0.4 said nothing was downloaded although the incomplete file had been saved.
- Continue export is tied to the account it started under. Before any chat is requested the sign-in is read again and compared. After a switch to another account nothing is requested, saved or credited, and the paused export stays intact until you switch back. If the account or workspace cannot be confirmed, the panel asks before continuing.
- A readable chat is no longer dropped when the export stops during its completeness check. It is kept in the incomplete file as an unchecked copy (`"unverified": true`), stays on the missing list, gets no history credit and is downloaded again when the export continues. The same applies to the other chats of that batch already in memory.
- Wait the full time ChatGPT asks for in `Retry-After`. 3.0.3 cut it to ten minutes. A request to wait more than an hour pauses the export and the panel shows the time to try again. While waiting, the panel says when it will retry.
- A failed or ambiguous account lookup now clears the previous account's history scope instead of leaving it in place.
- Keep downloaded chats when an export stops. Persistent rate limits, a lost connection, an expired sign-in or pressing Stop now pause the export and save what was collected as `chatgpt_conversations_INCOMPLETE.json`. The file says `"complete": false` and lists the IDs of the chats it does not contain. In 3.0.2 these cases ended with no file.
- Continue a paused export in the same tab and end with one complete file. Or confirm the incomplete file and export again later: only the missing chats are fetched.
- Without a `Retry-After`, wait 30, 60 and 120 seconds before pausing.
- Update history only for chats in a file the user confirmed. A second confirmation after continuing covers only the new chats.
- Retry a failed batch request up to three times. If it still fails, fetch that batch's chats one at a time and go back to batching. Batching is switched off for the run only when the endpoint is missing on two batches in a row or three batches in a row fail. In 3.0.2 one failed request disabled batching for the whole run.
- Pause after five chats in a row fail with no data because of the server, the network or the sign-in, and hand those chats back for the next attempt, where 3.0.2 would have marked every remaining chat as an error.
- Restore the ordered event log in the diagnostic report: list pages, batches, retries, waits, verification results, stops, continues and file saves, each with the time since the panel loaded. Events hold a fixed name, whole numbers, true/false and a few fixed words. Titles, IDs, addresses, tokens and message text cannot be recorded. The report is still previewed before saving.
- Viewer: an incomplete file shows a notice with the number of missing chats and their IDs. Loading the file that holds them clears the notice.
- Tests: late rate limit after 3,500 of 3,816 chats, blocked save, continue, late stop, next-run resume, one failed batch, missing batch endpoint, combined failures, `Retry-After` in seconds and as a date, lost connection and sign-in, account switch while paused, failed and ambiguous account lookups, a stop during verification, repeated pauses, and report privacy. Each runs against both the Firefox engine and the console script.

Not in this release: saving progress to disk so that closing the tab or a browser crash loses nothing. That needs a decision on storing chats in browser storage.

---

# v3.0.2 Changelog (30 Dec 2026 UTC)

- Read beyond short list pages, stop repeated pages and warn on mismatched totals. This includes the main, archived and shared lists.
- Retry missing and unreadable batch entries. Mark records that fail verification as incomplete, retaining any readable messages.
- Confirm a saved conversation file before updating local history. Skip a revision only under the same account and export options. Previously saved ID-only entries will be exported again.
- Cancel or repeat a download. Stop after three rate-limit retries.
- Review aggregate diagnostics before saving. Exclude arbitrary URL values, page details, response text and logs. Omit account details from conversation JSON.
- Merge conversation archives in the viewer. Handle unusual identifiers, keyboard selection, malformed JSON and conflicting revisions.
- Update the documentation, website preview, local test suite and release packaging checks.

The [signed Firefox extension, viewer, console script and checksums](https://github.com/Siamsnus/GPT2Claude-Migration-Kit/releases/tag/v3.0.2) are available together. This release includes the memory date and pagination changes below.

# v3.0.1 Changelog (30 Dec 2026)

Memory dates. Some ChatGPT memories are years old; the export now says how old each one is.

## Memories
- Each memory now shows the date ChatGPT saved it and, if it changed later, the date it was last updated: `12. [saved 2024-01-05 | updated 2025-02-01] ...`
- Memories are ordered newest first. Memories without a date come last
- The file header gives the date range and notes that old memories may be out of date
- The tags for older and project memories moved into the same bracket as the dates
- Later lines of a multi-line memory are indented, so a numbered list inside a memory can no longer be read as the next memory (`# Format: 2` in the header)

## Conversations
- Fixed: the scan stopped at the first page with fewer than 100 chats, even in the middle of the list, so an export could silently miss every older chat. The scan now continues until ChatGPT returns an empty page, and repeated list entries are dropped
- The progress counter shows the number being downloaded, not the number scanned, when Auto-increment skips chats
- Debug tab: "Save the open chat, raw" saves one chat exactly as ChatGPT stores it

## Viewer
- Shows the saved and updated dates on each memory
- Sort memories by file order, newest or oldest, and filter by age (last 12 months, older than 1, 2 or 3 years)
- The main pane follows the search, sort and age filter
- Fixed: the project tag was not recognised in files from 3.0.0 and earlier
- Files from earlier versions still load

## Import
- The suggested prompt for memories now tells Claude that items are dated and old ones may be stale

---

# v3.0.0 Changelog (30 Dec 2026)

First release since April. ChatGPT changed several internal interfaces; the tool was rebuilt and tested against a live account (3,816 conversations, 126 Library files, 220 generated images).

## Fixed

- **Project discovery.** `/gizmos/discovery/mine` and `/projects` no longer work. Projects are now read from the sidebar list (`/gizmos/snorlax/sidebar`, paged), then from the conversation scan, then from page links. If the project list cannot be read, the panel shows a warning and the export file records it (issue #2).
- **Regenerated replies and edited branches were mostly lost.** v2.7 kept only the first node of each alternate branch, which with thinking models is usually empty. Branches are now exported in full (`alternatives[].messages`, nested).
- **Long replies were saved twice** (hidden fragments plus the merged message). Only the merged message is kept.
- Old browsing messages no longer come out as raw JSON.
- An export where everything was already exported no longer saves an empty file; it asks whether to download again.
- The panel's own padding rules were being cancelled by its reset rule.

## New

- **Library files** as zip (about 400 MB per part) with an index; choose by type, size, date or name.
- **Generated images** as zip with prompts; newest N, date range or search word.
- **Reasoning summaries** as messages with `kind: "thinking"`.
- Per message, when present: `attachments` (with `library_file_id` linking to the Library zip), `citations` (title and URL), `file_refs`, `hidden`, and `to` for messages the model sent to a tool.
- **Scheduled tasks** in the instructions export. ChatGPT's own account, feature and model details moved to a separate optional file, off by default, with email and user id removed.
- **Warnings** in the panel and in the export (`warnings`, `branch_summary`).
- **Debug tab**: an API self-check and a one-click diagnostic report with no chat text, titles, names, links or tokens. Replaces `project_diagnostic.js`.
- **Console script** (`gpt2claude-console.js`) for Chrome, Edge, Safari and any other browser, built from the extension source. Replaces the bookmarklet and `migrate.js`.
- **Viewer 3.0**: full branch threads, reasoning, tool and hidden messages, attachments, sources, scheduled tasks. Markdown links are limited to http and https.
- New look (Carbon amber) for the panel, popup, help page, viewer and site. System fonts only; nothing is loaded from the network.

## Changed

- Export `format_version` is 8. Older files still open in the viewer.
- Firefox extension: minimum version 140; no `innerHTML` assignments; Mozilla's linter reports 0 errors, 0 warnings.
- New settings: include branches, include reasoning summaries, also save account details.

## Removed

- `migrate.js` (bookmarklet and old console script) and `project_diagnostic.js`.

---

# v2.7 Changelog

## New Features

### 🔍 Batch Truncation Detection & Recovery
**Problem:** The batch endpoint (`/conversations/batch`) intermittently returns incomplete mapping trees. Cross-examination found 143 conversations with missing messages — 6,798 messages lost total — with no warning to the user.

**Fix:** After batch download completes, a new truncation detection pass scans every conversation for suspicious patterns:
- Conversations with mapping nodes but zero extractable messages
- Month+ conversations with fewer than 40 mapping nodes
- Week+ conversations with fewer than 20 nodes
- Multi-day conversations with fewer than 4 messages

Flagged conversations are automatically re-fetched via the single-conversation endpoint (`GET /conversation/{id}`). If the single endpoint returns more data, the batch result is replaced with the complete version.

**Recovery metadata preserved per conversation:**
- `_truncation_recovered: true` — marks conversations that were recovered
- `_batch_node_count` — original node count from batch endpoint
- `_batch_message_count` — original message count before recovery

**Reporting:**
- Progress log: `Truncation check: 4 conversation(s) flagged, re-fetching…`
- Recovery log: `Recovered: [title] (15 → 96 messages)` for each recovered conversation
- Completion summary includes recovery count: `(3 recovered from truncation)`
- Clean pass log: `Truncation check: all 4 verified OK`

**Rate limit handling:** If rate-limited during re-fetch, waits 30s and retries automatically.

### 📊 Mapping Node Count Tracking
- `_mapping_node_count` field added to every exported conversation
- Records the number of nodes in the conversation's mapping tree
- Enables post-export analysis and future truncation detection improvements

## Version Bumps
- `migrate.js` header → v2.7
- Panel UI badge → v2.7
- Export JSON `tool` field → v2.7
- Export `format_version` → 7
- Memory export header → v2.7
- Instructions export header → v2.7

## Stats
- 2,284 → 2,391 lines (+107 lines, +5%)
- Syntax validated ✅

---

# v2.6 Changelog

## Bug Fixes

### 🔧 Project Discovery Overhaul — "The Kylie Bug"
**Root cause:** Project conversations were silently dropped because the only API discovery endpoint (`/gizmos/discovery/mine`) returns HTTP 404 on Plus (personal) accounts. The DOM scraping fallback used a single CSS selector that only caught projects visible in the sidebar — typically 1 out of 16+.

**Impact:** Up to ~60% of conversations silently missing from export. On the reporting account: 534 out of 926 conversations dropped with no warning.

**Fix:** Replaced 3-method discovery with 5-method cascade:
- **Method 1: Conversation scan** — scans fetched conversations for `gizmo_id` fields (existing, improved)
- **Method 2: `/projects` API** — NEW, tries the projects index endpoint
- **Method 3: `/gizmos/discovery/mine` API** — existing gizmos endpoint
- **Method 4: DOM scraping** — now uses 5 CSS selectors for resilience against ChatGPT UI changes, plus a deep fallback that scans ALL anchor elements for `g-p-` patterns
- **Method 5: `__NEXT_DATA__` scan** — NEW, extracts project IDs from Next.js app state embedded in the page

**Additional improvements:**
- **Cross-discovery during fetch** — when fetching conversations from a known project, any new `gizmo_id` values found are added to the discovery queue automatically. Projects can now discover other projects.
- **Discovery method logging** — log shows which methods found projects: "Found 16 project(s) via conversation scan + DOM + __NEXT_DATA__"
- **API 404 warning** — when both API endpoints return 404, a visible warning appears
- **Smart hint** — if no projects found but conversations contain project references, suggests scrolling sidebar to load projects into DOM
- **Per-project summary totals** — "Projects total: 534 new conversations from 16 project(s)"

**Credit:** Bug discovered and diagnosed by [KylieKat17](https://github.com/KylieKat17/Migration-Kit-Discrepancy-Audit)

## Version Bumps
- `migrate.js` header → v2.6
- Panel UI badge → v2.6
- Export JSON `tool` field → v2.6
- Export `format_version` → 6
- Memory export header → v2.6
- Instructions export header → v2.6

## Stats
- 2,159 → 2,284 lines (+125 lines, +6%)
- Syntax validated ✅

---

# v2.5 Changelog

## New Features

### 📦 Archived Conversations Export
- Scans `/conversations?is_archived=true` endpoint to discover archived conversations
- Paginated scan with progress logging: `Archived: 24 fetched (page 1)`
- Deduplication: archived conversations already in main list are tagged, not duplicated
- Appears as "📦 Archived" in the source filter panel
- Smart filename: `chatgpt_archived_conversations.json` when exporting only archived
- `archived: true` flag preserved in export JSON per conversation
- Resolves reports of 50%+ missing conversations from users who archive aggressively

### 📊 Improved Scan Summary
- Breakdown now shows all source categories: "3,373 main + 24 archived + 1 from 1 project + 3 shared"
- Only shown when multiple sources detected

## Bug Fixes

### Archived Conversations Were Silently Excluded
- Root cause: default `/conversations` endpoint excludes archived conversations without any indication
- The `total` field in API responses is unreliable (returns page count, not grand total)
- Discovery: `is_archived` field exists on every conversation object but was never checked
- Two user reports confirmed the gap: ~600 missing (KylieKat17) and ~950 missing (Actual-Air1296)

## Version Bumps
- `migrate.js` header → v2.5
- Panel UI badge → v2.5
- Export JSON `tool` field → v2.5
- Export `format_version` → 5
- Memory export header → v2.5
- Instructions export header → v2.5

## Stats
- 2,073 → 2,159 lines (+86 lines, +4%)
- Syntax validated ✅

---

# v2.4 Changelog

## New Features

### 🔍 Search-Powered Selective Export
- Search box in filter panel — type a keyword to filter conversations by title
- Live filtering as you type, updates count and download button instantly
- Export only conversations about "python" or "work" instead of all 3,000+

### 🔗 Shared Conversations Export
- Discovers and exports conversations you've shared publicly
- Scans `/shared_conversations` endpoint with pagination
- Appears as "🔗 Shared conversations" in the source filter
- Downloads via `/share/{id}` endpoint (separate from batch flow)
- Deduplication: shared conversations already in main list are tagged, not duplicated
- Smart filename: `chatgpt_shared_conversations.json` when exporting only shared

### 🧠 Enhanced Memory Export
- Now uses `include_memory_entries=true` parameter for complete memory data
- Memories tagged as **warm** (active) or **cold** (older/less relevant)
- Sorted: warm memories first, cold memories last with `[older/less relevant]` tag
- Export header shows token usage: "Tokens used: 9,323 / 5,000,000"
- Completion shows breakdown: "203 memories (199 active, 4 older)"

### ⚙️ Full Profile Export
- Instructions export now includes beta features and model configuration
- New endpoints: `/settings/beta_features`, `/models`
- Captures personality traits, disabled tools, and feature flags
- Gives Claude complete context about your ChatGPT setup

### 🔍 Account Detection
- Detects account type at authentication via `/accounts/check/v4-2023-04-27`
- Logs "Account: Plus (personal)" or "Account: Teams (workspace)" at startup
- Extracts plan_type, structure, workspace_type, organization_id, HIPAA compliance
- Account features list captured (entitlements differ from beta_features flags)
- Workspace detection warns when Teams/Business/Enterprise account found
- Account info included in conversation export JSON for import context

### 📊 Expanded Instructions Export
- 3 new endpoints added to instructions export:
  - `/accounts/check` — full account structure, plan type, features, entitlements
  - `/codex/usage` — rate limits, credits, plan info for Codex agent
  - `/compliance` — registration country, cookie/age verification status
- Instructions export now captures 7 endpoints total (was 4)

### 💾 Conversation Metadata
- `memory_scope` field preserved per conversation (e.g. "global_enabled")
- `is_do_not_remember` flag preserved — identifies conversations opted out of memory

### 📷 Desktop Camera Toggle
- One-click toggle to enable/disable webcam input on desktop ChatGPT
- Reads current `video_screen_sharing` beta flag state on panel load
- Toggles via `POST /backend-api/settings/beta_features?feature=video_screen_sharing`
- Status indicator shows ON/OFF with color coding
- Instruction note after toggle: "Refresh the page (F5) to see the camera icon"
- Hides during scan/filter mode to avoid UI clutter
- **Chromium only** (Chrome, Brave, Edge) — Firefox sets the API flag but ChatGPT doesn't render the camera icon

### 🦊 Firefox Console Paste
- Full bookmarklet (93KB) exceeds Firefox's ~65KB bookmark URL limit
- External script loader blocked by ChatGPT's Content-Security-Policy (`connect-src` whitelist)
- Firefox tab now directs users to console paste method with dedicated copy button
- Includes `allow pasting` instruction for Firefox's paste protection

## Bug Fixes

### Shared Conversations Progress & Performance
- Added progress logging during shared conversations scan — was silent "Checking shared conversations..." with no updates
- Each page now logs: `Shared: 200 unique fetched (page 3)` with live status bar update
- Fixed infinite pagination loop — `while (sharedItems.length >= 100)` checked total count (always true after page 1), now checks last page size
- Added cycle detection — if >50% of a page contains IDs already seen, stops pagination (API was returning duplicate/global items)
- Added hard cap of 50 pages (5,000 items) to prevent runaway pagination
- Inline dedup during fetch — duplicate shared items skipped before accumulating
- Fixed O(n²) dedup for tagging shared items in main list — now O(1) hash map lookup
- Better completion log: `Shared conversations: 500 found (3 unique, 497 already in main)`

### Log Output Fix
- Fixed missing visual separation between log entries
- "No projects foundReady." → proper line breaks with 1px padding

## Version Bumps
- `migrate.js` header → v2.4
- Panel UI badge → v2.4
- Export JSON `tool` field → v2.4
- Export `format_version` → 4
- Memory export header → v2.4
- Instructions export header → v2.4
- Firefox tab → console paste with dedicated copy button

## Stats
- 1,699 → 2,073 lines (+374 lines, +22%)
- 12 features/fixes in this release
- Syntax validated ✅
