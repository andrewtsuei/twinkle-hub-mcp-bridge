# Twinkle Hub MCP Bridge

An unofficial, single-user, dependency-free MCP proxy that lets the owner of a private ChatGPT Site use their own Twinkle Hub API key through ChatGPT's Site-generated plugin.

[繁體中文安裝說明](#繁體中文安裝說明)

This is a community proof of concept, not an official Twinkle Hub or OpenAI product. It is intended for personal use, not a shared public API service.

## Example: live government open data in ChatGPT

Ask: **「Twinkle 一下台北空氣品質」** (Check Taipei air quality using Twinkle).

The screenshot below shows an actual query through the original private Bridge on 2026-12-22. ChatGPT retrieved the Ministry of Environment's AQI dataset (dataset 40448) through Twinkle Hub and visualized the results from seven Taipei monitoring stations. This is a historical demonstration, not a live dashboard. The three data calls charged a total of 5 Twinkle Hub credits.

<img src="docs/images/twinkle-hub-chatgpt-aqi.webp" alt="Actual ChatGPT response to a Twinkle Hub Taipei air quality query on December 22, 2026: AQI 29–47 across seven monitoring stations, with PM2.5 readings and source attribution" width="640">

*實際使用範例：直接在 ChatGPT 說「Twinkle 一下台北空氣品質」，透過 Twinkle Hub 取得環境部資料，由 ChatGPT 整理成圖表。截圖為 2026-12-22 的真實查詢結果，非即時儀表板。本次資料查詢合計消耗 5 Credits。*

## How it works

```mermaid
flowchart LR
  A[ChatGPT / Codex] -->|Sites authentication| B[Private ChatGPT Site /mcp]
  B -->|HTTPS + Bearer token| C[Twinkle Hub MCP]
  S[Site Secret] --> B
  C -->|Structured result| B
  B --> A
```

The bridge forwards discovery, inspection and execution requests. It initializes an upstream MCP session, handles JSON or streamed responses, and cleans up the session when possible. It does not perform LLM inference itself; calculations requested through Twinkle Hub, such as aggregation, happen upstream.

| Tool | Purpose |
| --- | --- |
| `connection_status` | Verify that the secret exists and upstream authentication initializes; no data tool call. |
| `discover_tools` | Find appropriate tools by query and optional country. |
| `inspect_tool` | Inspect the current schema, coverage, permissions and cost. |
| `execute_tool` | Forward the selected tool ID and structured arguments. |

## Install on your own ChatGPT account

### 1. Prerequisites

- A ChatGPT account with Sites access (currently Plus, Pro and eligible managed workspaces; check [Sites availability](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)).
- Your own Twinkle Hub API key from the [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard).
- ChatGPT on the web or desktop, where Sites creation is supported.

### 2. Get the source and create a new Site

Open a new chat in ChatGPT on the web or desktop and paste the ready-to-use prompt below. The repository URL is sufficient when ChatGPT has access to the repository contents; the GitHub connection was used in the verified installation. If it cannot retrieve the source, download **Code → Download ZIP** from GitHub and attach the archive. If needed, extract it and provide the files in their original structure, or use a Codex checkout.

```text
Create and deploy a new private ChatGPT Site using this repository:
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge

Read the actual repository source (or the attached ZIP if provided).
Use Sites to deploy it; do not generate a replacement implementation.

Reuse the existing dependency-free Worker ESM server in worker/index.js.
Keep the stateless POST /mcp endpoint and the four MCP tools.
Register a NEW Site owned by me and set its generated project_id in
.openai/hosting.json; retain the "mcp" capability.
Do not reuse any existing Site ID or change an existing deployment.
Keep the Site owner-only, never make it public, and run npm test,
npm run build, and npm run validate before deploying.
Use the runtime secret TWINKLE_HUB_API_KEY; never ask me to paste it
into the conversation or put it into the source code.
Deploy privately and help me install the Site-generated MCP plugin.
```

This is an assisted source-based build, not a guaranteed one-click ZIP import.
The source manifest deliberately contains no project ID; Sites must assign a fresh one.
The fresh GitHub-based deployment and end-to-end plugin test passed on 2026-12-22. See [verified installation](#verified-installation-2026-12-22). Installation by a different ChatGPT account or on another subscription plan has not yet been verified.

### 3. Configure the key (do not put it in chat)

1. Sign in to the [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard) and obtain your own API key.
2. Return to the newly deployed Site in ChatGPT, in its owner/editor view (not just the live website).
3. Open the Site's **Settings** panel and locate **Environment Variables** (or **Secrets**, depending on the interface).
4. Select **Add variable** and enter the following values. The name is case-sensitive.

```mermaid
flowchart LR
  A[Open new Site] --> B[Settings] --> C[Environment Variables] --> D[Add variable] --> E[Enable Secret] --> F[Apply and redeploy]
```

*Illustrative navigation flow; not a screenshot. UI labels may vary.*

| Field | Value |
| --- | --- |
| Name | `TWINKLE_HUB_API_KEY` |
| Value | Your own Twinkle Hub API key |
| Secret | Enabled |

5. Turn on the **Secret** switch before saving/applying. Paste the real key only into the Site's value field; never paste it into ChatGPT messages, source code, GitHub, or screenshots. If the UI saves automatically, confirm that `TWINKLE_HUB_API_KEY` is listed and marked as a secret.
6. Return to the same ChatGPT conversation and paste the following prompt to redeploy the new private Site (environment changes take effect on deployment):

```text
I have configured TWINKLE_HUB_API_KEY as a Secret in the new Site.
Redeploy that same private Site using the existing source version.
Do not modify any other Site or reveal the key. Call connection_status
through the new Site's plugin to verify authentication without a data query.
```

7. After redeployment, the Site landing page should indicate that the API key is configured. That indicator alone does not prove the credential is valid; use `connection_status` to verify upstream authentication.

### 4. Install the Site's plugin

After the owner publishes a Site with the MCP capability, Sites provisions a private plugin. If it is not already available, open **Plugins → Personal → Created by you**, select your new Bridge, then choose Install or Connect if offered. Alternatively ask ChatGPT to open the plugin connection for your Site. Start a new chat if the tools do not appear.

Do not create a separate external custom MCP connection; the Site-generated plugin is the intended integration. Availability varies by plan, workspace and surface.

### 5. Verify the installation

Ask ChatGPT:

```text
Use my newly created Twinkle Hub Bridge plugin to call connection_status.
Do not run a paid data query yet.
```

Expected success: `Authenticated Twinkle Hub MCP initialization succeeded.`

Then try a small data query:

```text
Use Twinkle Hub to find two Taiwan air-quality datasets. Discover and
inspect the appropriate tool before executing it. Include dataset IDs
and sources, and disclose any coverage limitations.
```

Actual queries may consume Twinkle Hub credits. Hosting and ChatGPT usage are governed by their respective plans. If you want to expose a query through Dot or another client, test that surface separately.

### 6. Optional skill installation

A reusable example is included at [skills/twinkle-hub/SKILL.md](skills/twinkle-hub/SKILL.md).
If personal Skills are available in your ChatGPT/Codex account, attach that file and ask ChatGPT to install it as a personal skill for your own connected Bridge. Check the resulting skill in your account and test with “測試 Twinkle”. It requires the plugin to already be installed and connected; the skill does not contain credentials or create a server. If Skills are unavailable, use natural-language prompts naming the Bridge instead.

## Verified installation (2026-12-22)

A fresh deployment was performed from the public v0.1.0 source ([tested source commit](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/commit/a23acd0eb950104682d89ac22c569c1a12846460)) in the maintainer's ChatGPT account, using a separate, owner-only Site. The original Bridge was not changed.

| Verification step | Result |
| --- | --- |
| Retrieve all 11 source files from GitHub and verify Git blob hashes | Passed |
| Register a new private Site; assign a new project ID while retaining MCP capability | Passed |
| `npm test` | 2/2 passed |
| `npm run build` and `npm run validate` | Passed |
| Deploy privately; verify owner-only access and MCP availability | Passed |
| Add `TWINKLE_HUB_API_KEY` as a Site Secret and redeploy | Passed |
| New Site-generated plugin available; `connection_status` | Passed: authenticated MCP initialization |
| `discover_tools` → `inspect_tool` → `execute_tool` | Passed: real read-only data request |

The live test searched Taiwan air-quality datasets using `tw_search_datasets` with `query: "空氣品質"`, `domain: "environment"`, and `limit: 2`.

| Dataset ID | Dataset | Source agency |
| --- | --- | --- |
| 152278 | 中部科學園區空氣品質數據 | National Science and Technology Council, Central Taiwan Science Park Bureau |
| 28202 | 空氣品質監測月值 | Ministry of Environment |

Source: Twinkle Hub returned government open-data catalog results (Taiwan Open Government Data License v1.0; attribution to the respective agencies). The execution response reported 2 rows and 2 credits charged. This verifies the catalog lookup, not the underlying air-quality measurements. No real API key, private Site ID or private Site URL is included in this repository.

**Scope of validation:** this was a clean installation into a separate Site within the same maintainer account, with the new project ID as the only source configuration change. It was not an independent-account, different-plan, one-click ZIP import, external-hosting, or Dot verification. New users still need Sites access, their own key and a functioning Site-generated plugin connection.

## Local development

Requires Node.js 22+ and Bash. No npm dependencies are needed.

```sh
npm test
npm run build
npm run validate
```

Build produces `dist/server/index.js` and `dist/.openai/hosting.json`. Tests mock upstream requests, including authentication, tool discovery, SSE and cleanup. They do not exercise real API credentials or live Sites authorization.

## Security and limitations

**Keep the deployed Site private and owner-only.** The public GitHub repository is source code only. This version has one server-side Twinkle Hub key for all permitted users. Sites is responsible for authenticating and authorizing access to the Site; the Worker checks the Site-provided identity header for tool calls. Any visitor granted access could spend the owner's credits. The Worker does not independently enforce tenant isolation or verify a caller's OAuth token.

Never deploy this Worker unchanged to an external/public server: the trusted Sites identity header must not be accepted directly from the public internet. Implement independent authentication, authorization, key storage, rate limits and per-user isolation before external or multi-user deployment.

The four wrappers are intended for read-only open-data queries. The generic execution wrapper forwards arbitrary upstream tool IDs; it does **not** independently enforce an upstream read-only allowlist. Inspect tools first and use only read-only queries. The bridge does not purchase credits, guarantee dataset coverage, or provide a complete MCP protocol implementation. Upstream APIs and platform policies may change.

The MIT license covers this repository's source, not the Twinkle Hub service, third-party trademarks, or datasets. Follow the data provider's attribution and usage rules and applicable service terms.

## 繁體中文安裝說明

### 步驟一：準備帳號及原始碼

- 確認 ChatGPT 帳號可以使用 Sites（[官方說明](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)），並使用網頁版或桌面版。
- 到 [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard) 取得自己的 API Key。
- 在 ChatGPT 開啟新對話，直接貼上以下 Prompt。如果 ChatGPT 無法讀取 GitHub，可先在 repository 點選 **Code → Download ZIP** 並上傳 ZIP；必要時解壓縮或使用 Codex checkout。此次已驗證的方式是透過 GitHub 連線讀取原始碼，不是保證一鍵匯入 ZIP。

### 步驟二：在 ChatGPT 貼上安裝 Prompt

```text
請使用以下 GitHub repository 的實際原始碼：
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge

透過 ChatGPT Sites 建立並部署一個全新的私人 Site，
命名為 Twinkle Hub Bridge。不要重新生成另一套實作。

沿用 worker/index.js 的 Worker ESM、POST /mcp 及四個 MCP Tools。
在 .openai/hosting.json 設定新 Site 的 project_id 並保留 mcp capability。
只允許我本人存取，不要公開 Site，也不要修改其他已存在的 Site。

請執行 npm test、npm run build、npm run validate，
全部通過後再部署，並協助連接此 Site 自動產生的 Plugin。

API Key 將由我在 Site Settings 的 Environment Variables 裡
以 TWINKLE_HUB_API_KEY Secret 設定。
請勿要求我把金鑰貼到對話或寫入原始碼。
```

### 步驟三：設定 API Key

1. 在 ChatGPT 開啟剛建立的 Site 編輯／管理畫面（不是單純開啟部署後的網址）。
2. 進入 **Settings**。
3. 找到 **Environment Variables / Secrets**。
4. 點選 **Add variable**，填入以下欄位：

| 欄位 | 填入內容 |
| --- | --- |
| Name / Key | `TWINKLE_HUB_API_KEY`（全大寫，大小寫必須一致） |
| Value | 你自己的 Twinkle Hub API Key |
| Secret | 開啟 |

5. 儲存或套用設定；若介面自動儲存，確認該變數已列出且標示為 Secret。
6. 不要將真實金鑰寫入原始碼、貼在對話中或放到截圖。
7. 回到原本的 ChatGPT 對話，貼上：

```text
我已在新建立的 Site 的 Settings 設定 TWINKLE_HUB_API_KEY，
並開啟 Secret。請重新部署同一個私人 Site 的既有版本，
不要修改其他 Site，也不要顯示我的 API Key。
部署後請透過新 Site 的 Plugin 執行 connection_status，
先確認認證成功，不要執行付費資料查詢。
```

上述英文段落的[流程圖](#3-configure-the-key-do-not-put-it-in-chat)可作為畫面導覽；介面名稱可能因版本或語言設定而略有不同。

### 步驟四：啟用 Plugin 並驗證

1. 新 Site 部署後會提供 MCP 功能。若 Plugin 未自動出現，到 **Plugins → Personal → Created by you**，選擇新建立的 Twinkle Hub Bridge 並按 Install / Connect（如有顯示）。
2. 如果工具未出現，請 ChatGPT 協助連接，或開啟新對話。
3. 執行 `connection_status`，預期回覆 `Authenticated Twinkle Hub MCP initialization succeeded.`
4. 認證成功後，可測試：「請使用我新建立的 Twinkle Hub Bridge，搜尋兩筆台灣空氣品質資料集，依序 discover、inspect、execute 並列出資料集 ID 及來源。」實際查詢可能消耗 Twinkle Hub Credits。
5. 選擇性安裝 [Twinkle Hub Skill](skills/twinkle-hub/SKILL.md)，之後可使用「測試 Twinkle」或「用 Twinkle 查台灣人口統計」等自然語言指令。

### 實際安裝驗證（2026-12-22）

已從 GitHub v0.1.0 原始碼重建一個獨立的私人 Site，原有 Bridge 不受影響。11 個來源檔案雜湊比對、兩個自動化測試、建置與產物驗證、私人部署、Secret 設定及重新部署、MCP 認證、工具探索／檢查／執行皆通過。

實際查詢回傳兩筆資料集：152278「中部科學園區空氣品質數據」、28202「空氣品質監測月值」，執行回應顯示扣除 2 Credits。詳見[英文驗證記錄](#verified-installation-2026-12-22)。

**驗證限制：** 此次為同一 ChatGPT 帳號內的全新獨立 Site 安裝，尚未驗證其他帳號、不同訂閱方案、一鍵 ZIP 匯入、外部主機或 Dot。

本版為個人使用的單一 API Key 架構，**請勿將部署的 Site 公開或分享給其他人**。公開的是 GitHub 原始碼，而不是你設定 Key 的 Site。若要讓多人使用，須再實作 OAuth、各使用者 Key 的管理、權限隔離與限流。

## License

[MIT](LICENSE) — Copyright (c) 2026 Andrew Tsuei.
