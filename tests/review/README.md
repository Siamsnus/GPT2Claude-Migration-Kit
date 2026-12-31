# Release review checks

Browser checks written during the 3.0.3 and 3.0.4 reviews. They run the panel in an offline page with a stubbed service and synthetic chats.

```sh
node tests/review/first-stop.cjs       # stop during the first completeness check
node tests/review/switch-account.cjs   # account change while an export is paused
node tests/review/recovery.cjs         # pause, save, continue, and the viewer notice
```

They need Playwright and a Chromium browser. Set `BROWSER_PATH` if needed. Screenshots go to the system temp folder, or to `REVIEW_SHOTS` when set. The engine-level cases from the same reviews are in `tests/export.test.cjs`.
