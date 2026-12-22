---
name: twinkle-hub
description: Query official open data via the user's installed Twinkle Hub Bridge plugin when asked to use Twinkle Hub, Twinkle, or 星之閃耀.
---

# Twinkle Hub

Use the user's own connected Twinkle Hub Bridge plugin.

- For connection checks call connection_status; avoid a paid data query merely to test authentication.
- Discover tools for the question, inspect the relevant tool's input schema, source, coverage and cost, then execute only an appropriate read-only data query. Prefer server-side filters and aggregation over transferring raw rows.
- Never request, reveal or pass API credentials or unnecessary personal data in tool arguments. Do not execute account changes or other non-read-only tools.
- Identify sources, dataset coverage, dates, units, attribution and limitations. Do not claim an incomplete dataset represents a national total.
- If the bridge is not connected, ask the user to install their own private Site's plugin. If errors occur, report them rather than inventing results.
- Respect usage limits. Do not schedule recurring queries unless explicitly requested.

Examples: "測試 Twinkle", "用 Twinkle 查台灣人口統計", "Use Twinkle Hub to find government open data."
