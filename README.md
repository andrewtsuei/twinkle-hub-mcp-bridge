# Twinkle Hub MCP Bridge

Use Taiwan government open data from [Twinkle Hub](https://hub.twinkleai.tw/dashboard) directly in ChatGPT, using your own API key and a private [ChatGPT Site](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites).

[繁體中文安裝說明](#繁體中文安裝說明) · [Download installation ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip)

- No separate server to provision or maintain.
- No npm dependencies; a lightweight MCP proxy for ChatGPT Sites.
- Optional Skill for natural-language requests such as 「Twinkle 一下台北空氣品質」.

This is an unofficial, open-source integration for personal use. Each user deploys their own private Site and uses their own Twinkle Hub API key. It is not affiliated with Twinkle Hub or OpenAI.

## Example: government open data in ChatGPT

Ask: **「Twinkle 一下台北空氣品質」** (Check Taipei air quality using Twinkle).

<img src="docs/images/twinkle-hub-chatgpt-aqi.webp" alt="ChatGPT displaying AQI 29–47 across seven Taipei monitoring stations with PM2.5 readings and source attribution" width="640">

Actual query on December 22, 2026. ChatGPT retrieved the Ministry of Environment's air quality dataset ([40448](https://data.gov.tw/dataset/40448)) via Twinkle Hub and visualized the results from seven Taipei monitoring stations. The data requests used 5 Twinkle Hub credits.

實際使用範例：透過 Twinkle Hub 取得環境部的空氣品質資料，由 ChatGPT 整理成圖表。截圖為 2026-12-22 的查詢結果，非即時儀表板。

## How it works

```mermaid
flowchart LR
  A[ChatGPT] -->|Site-generated plugin| B[Private ChatGPT Site /mcp]
  S[Twinkle Hub API key stored as a Secret] --> B
  B -->|HTTPS + Bearer token| C[Twinkle Hub MCP]
  C -->|Structured results| B
  B --> A
```

ChatGPT calls the Site-generated plugin. The Bridge authenticates to Twinkle Hub with the owner’s API key and forwards requests and responses. The key stays on the server; it is not passed to the model or included in the repository. The Bridge does not run its own LLM or perform data analysis itself.

| MCP tool | Purpose |
| --- | --- |
| `connection_status` | Check upstream authentication without running a data query. |
| `discover_tools` | Find tools relevant to a question and jurisdiction. |
| `inspect_tool` | Inspect a tool's input schema, coverage, permissions and cost. |
| `execute_tool` | Execute an upstream tool with structured arguments. |

## Install on your ChatGPT account

### 1. Prerequisites

- A ChatGPT account with Sites access. See [Sites availability, supported plans and hosting](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites).
- Your own API key from the [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard).
- ChatGPT on the web or desktop.

### 2. Create and deploy a private Site

Choose an installation method:

- **Option A — Install from the public GitHub repository:** Open a new ChatGPT conversation and paste the prompt below. ChatGPT must be able to retrieve the complete source. A connected GitHub plugin is one supported way; direct URL access without the plugin may work depending on the available tools, but has not been verified for this deployment. If ChatGPT cannot obtain the full source, use Option B.
- **Option B — Install from ZIP (no GitHub account or plugin required):** [Download the installation ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip), attach it to a new ChatGPT conversation, and paste the same prompt. Ask ChatGPT to use the attached ZIP instead of fetching GitHub. If necessary, extract the archive and provide the source files with their original directory structure.

The dedicated ZIP includes the Worker, hosting manifest, build and test scripts, optional Skill, MIT license and installation instructions. It excludes screenshots, credentials and Site identity.

**Installation Prompt — Copy once and continue in the same conversation:**

```text
Create and deploy a new private ChatGPT Site named Twinkle Hub Bridge.
Use the attached installation ZIP if present; otherwise try retrieving the
complete source from the public repository or the installation ZIP URL below.
If neither is accessible, ask me to download and attach the ZIP; do not
recreate the source from incomplete search results.
Reuse the existing Worker ESM implementation in worker/index.js.

Keep the POST /mcp endpoint and all four MCP tools. Assign the new
Site's project_id in .openai/hosting.json and retain the mcp capability.

Keep the Site private and owner-only. Run npm test, npm run build,
and npm run validate before deploying.

Use TWINKLE_HUB_API_KEY as a server-side runtime Secret.
Do not ask me to paste the key into the conversation or put it in code.
After the first deployment, help me connect the Site-generated MCP plugin.
Show me how to add TWINKLE_HUB_API_KEY in Site Settings, then stop and
wait for me to confirm that the Secret is configured.

When I reply "Done" or "I've set the key", in this same conversation,
republish the existing private Site without modifying its source or creating
another Site. Wait until deployment succeeds, then run connection_status
using that Site's Twinkle Hub Bridge plugin. Do not display the key or run
a data query. If the Secret is still unavailable, wait briefly and retry
the connection test. Report whether authentication succeeded.

Public repository:
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge

Installation ZIP:
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip
```

The source manifest intentionally has no Site ID. ChatGPT assigns one when it creates your Site and deploys the existing source through Sites.

### 3. Configure your API key

1. Open the newly created Site. Click its name in the top-left corner and select **Settings**.

   <img src="docs/images/site-settings-menu.webp" alt="Site dropdown menu with the Settings option" width="280">

2. In **Settings**, scroll to **Environment variables** (or **Secrets**, depending on the interface). Confirm that Sharing is set to **Only visible to you**.
3. Select **Add variable** and enter the following:

| Field | Value |
| --- | --- |
| Name / Key | `TWINKLE_HUB_API_KEY` (case-sensitive) |
| Value | Your Twinkle Hub API key |
| Secret | Enabled |

4. Enable **Secret** and save or apply the setting. If the interface saves automatically, confirm the variable is listed as a Secret. A saved Secret is shown with **Replace secret** instead of its value.

   <img src="docs/images/site-environment-variables.webp" alt="Site settings showing private sharing, the Add variable button, TWINKLE_HUB_API_KEY and the enabled Secret toggle" width="900">

5. Return to the **same ChatGPT conversation** and simply say **“Done”** (or “I've set the key”). The installation prompt already instructs ChatGPT to republish the existing Site and test authentication. In a controlled ZIP installation test, the new Secret was not available to the runtime until the Site was republished.

Never paste your actual API key into a ChatGPT conversation, source code, GitHub, or a screenshot.

### 4. Connect and test the plugin

Sites generates a private plugin when a Site with the MCP capability is published. If it is not already connected:

1. Open **Plugins → Personal → Created by you**.
2. Select your Twinkle Hub Bridge and choose **Install** or **Connect**, if offered.
3. If its tools do not appear, ask ChatGPT to help connect the plugin or start a new conversation.

After you reply **“Done”** in Step 3, ChatGPT should continue the installation automatically in the same conversation. You do not need to copy another installation prompt.

Expected response:

```text
Authenticated Twinkle Hub MCP initialization succeeded.
```

The Site's landing page only indicates whether the key has been configured. The connection test verifies that Twinkle Hub authentication succeeds. If the test still reports a missing Secret immediately after publishing, allow a short time for the deployment to take effect, then retry. Secret changes may behave differently across hosting configurations; see [OpenAI's Sites documentation](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites).

### 5. Start querying

Try one of these prompts:

- Use Twinkle Hub to find two Taiwan air-quality datasets.
- Use Twinkle Hub to look up population statistics for Taipei.
- Use Twinkle Hub to find government procurement data relating to public transportation.

For best results, have ChatGPT discover the relevant tool, inspect its schema and coverage, then execute it. Ask for source agency, dataset ID, date range, and any coverage limitations.

### 6. Optional: install the Twinkle Hub Skill

The [Twinkle Hub Skill](skills/twinkle-hub/SKILL.md) provides reusable instructions for tool discovery, query execution and source attribution.

If personal Skills are available in your account, attach the Skill file to ChatGPT and ask it to install the Skill for your connected Twinkle Hub Bridge. Try `測試 Twinkle` to check the connection or `Twinkle 一下台北空氣品質` to query data.

The Skill requires the connected plugin; it does not contain credentials or deploy the server. The Bridge also works without the Skill by explicitly naming Twinkle Hub in your prompt.

## Costs and availability

- Twinkle Hub data requests may consume credits according to the selected tool's pricing. Inspect the tool before executing a query.
- Creating, editing and hosting Sites are governed by the applicable ChatGPT plan and [Sites terms and availability](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites).
- Plugin and Skill availability can vary by account, plan and interface.

## Compatibility and security

**Deploy this version as a private, owner-only ChatGPT Site.** Each deployment uses one server-side API key. Users granted access to the Site could consume the owner’s credits.

- The Worker relies on Sites to authenticate requests and checks the Site-provided user identity header for tool calls. Do not deploy it unchanged to a public or external host.
- Multi-user deployments require independent authentication and authorization, per-user key storage and isolation, and appropriate rate limits.
- The MCP wrappers are designed for open-data queries. The generic execution wrapper forwards upstream tool IDs and does not enforce its own read-only allowlist; inspect tools and select read-only operations.
- The Bridge does not guarantee dataset coverage. Follow the applicable data provider's attribution and licensing requirements.

## Development

Requirements: Node.js 22+ and Bash. No npm packages need to be installed.

```sh
npm test
npm run build
npm run validate
```

Build output: `dist/server/index.js` and `dist/.openai/hosting.json`.

The tests mock upstream authentication, tool discovery, streamed responses and session cleanup.

### Verification

The v0.1.0 source ([tested commit](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/commit/a23acd0eb950104682d89ac22c569c1a12846460)) was successfully deployed to a new private ChatGPT Site on December 22, 2026.

| Check | Result |
| --- | --- |
| Automated tests | 2/2 passed |
| Build and artifact validation | Passed |
| Private Sites deployment | Passed |
| Runtime Secret and MCP authentication | Passed |
| Tool discovery, inspection and execution | Passed |

The end-to-end test retrieved two air-quality catalog entries (dataset IDs 152278 and 28202) via Twinkle Hub.

The standalone installation ZIP was also extracted and used as the only source for a fresh private Sites deployment on December 22, 2026, without calling the GitHub plugin during the installation. Both tests, build validation and deployment with MCP capability passed. API authentication requires configuring your own Secret. A separate controlled test on the same date confirmed that setting the Secret alone did not enable MCP authentication; republishing the same saved version and allowing it to take effect resolved the issue.

---

## 繁體中文安裝說明

Twinkle Hub MCP Bridge 讓你直接在 ChatGPT 裡查詢台灣政府開放資料，不必自行架設伺服器。每位使用者部署自己的私人 ChatGPT Site，並使用自己的 Twinkle Hub API Key。

### 1. 安裝前準備

- 確認 ChatGPT 帳號支援 Sites（[官方說明](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)）。
- 在 [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard) 取得自己的 API Key。
- 使用 ChatGPT 網頁版或桌面版。

### 2. 建立並部署 Site

可選擇以下任一方式：

- **方式 A：從公開 GitHub Repository 安裝** — 開啟 ChatGPT 新對話，直接貼上以下安裝 Prompt。ChatGPT 需能取得完整原始碼，例如透過已連接的 GitHub Plugin。未安裝 GitHub Plugin 時，也可先嘗試直接透過 URL 取得，但此部署方式尚未驗證；若無法取得完整原始碼，請改用方式 B。
- **方式 B：從 ZIP 安裝（不需要 GitHub 帳號或 Plugin）** — [下載專用安裝 ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip)，上傳至 ChatGPT 新對話並貼上同一段 Prompt。請 ChatGPT 優先使用附件中的原始碼，不要重新從 GitHub 取得。如果介面無法讀取 ZIP，請解壓縮後提供原始目錄結構。

**Installation Prompt：只需複製一次，在同一個對話繼續**

```text
透過 ChatGPT Sites 建立並部署一個全新的私人 Site，
命名為 Twinkle Hub Bridge。
若已提供安裝 ZIP，請優先解壓縮並使用內附原始碼；否則請嘗試
從以下公開 Repository 或安裝 ZIP 連結取得完整原始碼。
若兩者均無法存取，請引導我下載並上傳 ZIP，
不要根據不完整的搜尋結果重新生成原始碼。
沿用 worker/index.js 的 Worker ESM、POST /mcp 及四個 MCP Tools。

在 .openai/hosting.json 設定新 Site 的 project_id，
並保留 mcp capability。只允許我本人存取，不要公開 Site。

請執行 npm test、npm run build、npm run validate，
全部通過後再部署，並協助連接 Site 自動產生的 Plugin。

API Key 將由我自行設定為 TWINKLE_HUB_API_KEY Secret。
請勿要求我把金鑰貼到對話或寫入原始碼。
第一次部署完成後，請引導我在 Site Settings 設定 Secret，
然後暫停並等待我確認，不要提前重新部署。

當我在同一個對話中回覆「設定好了」或「金鑰已設定」時，
請重新發布既有私人 Site，不要修改原始碼或建立另一個 Site。
部署完成後，使用該 Site 的 Twinkle Hub Bridge Plugin 執行
connection_status，不要顯示金鑰，也不要執行資料查詢。
若暫時無法取得 Secret，請稍候再重試連線，並告知認證結果。

公開 GitHub Repository：
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge

專用安裝 ZIP：
https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip
```

### 3. 設定 API Key

1. 開啟新建立的 Site，點選左上角的 Site 名稱，選擇 **Settings**。

   <img src="docs/images/site-settings-menu.webp" alt="Site 左上角下拉選單中的 Settings 選項" width="280">

2. 在 **Settings** 中往下找到 **Environment variables**（或 Secrets），並確認 Sharing 為 **Only visible to you**（僅自己可見）。
3. 選擇 **Add variable**，填入以下資訊：

| 欄位 | 填入內容 |
| --- | --- |
| Name / Key | `TWINKLE_HUB_API_KEY`（全大寫，大小寫須一致） |
| Value | 你自己的 Twinkle Hub API Key |
| Secret | 開啟 |

4. 開啟 **Secret**，再儲存或套用；若介面自動儲存，確認該變數已列出且標示為 Secret。儲存後 Value 會顯示 **Replace secret**，而不是金鑰本身。

   <img src="docs/images/site-environment-variables.webp" alt="Site 設定頁面顯示私人分享、Add variable 按鈕、TWINKLE_HUB_API_KEY 及開啟的 Secret 開關" width="900">

5. 回到**同一個 ChatGPT 對話**，只要說 **「設定好了」**。Installation Prompt 已包含後續重新發布及驗證連線的指示，不必再複製另一段 Prompt。ZIP 安裝實測中，新增 Secret 後未重新部署時，執行環境無法取得金鑰；重新發布後才通過認證。

請勿將真實 API Key 貼到 ChatGPT 對話、GitHub、原始碼或截圖。

### 4. 啟用 Plugin 並驗證

1. Site 部署後會產生私人 Plugin。若未自動連接，請至 **Plugins → Personal → Created by you**，選擇 Twinkle Hub Bridge 並按 Install / Connect（若有顯示）。
2. 若工具未出現，請 ChatGPT 協助連接，或開啟新對話。
3. 在步驟 3 回覆 **「設定好了」** 後，ChatGPT 應依原先的 Installation Prompt 自動繼續重新部署及驗證連線。

預期回覆：

```text
Authenticated Twinkle Hub MCP initialization succeeded.
```

認證成功後即可開始使用。如果重新部署完成後仍暫時回報金鑰尚未設定，請稍候再重試連線。不同 Hosting 環境對 Secret 變更的生效方式可能不同，詳見 [OpenAI Sites 官方說明](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)。

### 5. 開始查詢

例如：

- 用 Twinkle Hub 查詢台北空氣品質。
- 用 Twinkle Hub 搜尋臺灣人口統計資料。
- 用 Twinkle Hub 查詢大眾運輸相關政府採購資料。

建議要求 ChatGPT 先探索及檢查適合的工具，再執行查詢，並列出資料來源、資料集 ID、日期及涵蓋限制。

### 6. 選擇性安裝 Skill

下載 [Twinkle Hub Skill](skills/twinkle-hub/SKILL.md)，上傳至 ChatGPT 並請它安裝為個人 Skill（需帳號支援 Skills）。完成後可以直接說「測試 Twinkle」或「Twinkle 一下台北空氣品質」。

Skill 不包含金鑰，也不會自行部署伺服器；須先連接 Site 產生的 Plugin。不安裝 Skill 也可以直接指定使用 Twinkle Hub Bridge 進行查詢。

### 費用與使用限制

- Twinkle Hub 資料查詢可能依工具計價消耗 Credits，執行前可先檢查費用。
- Sites 建置、編輯與 Hosting 依 ChatGPT 方案及[官方規定](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)為準。
- Plugin、Skill 功能可能因帳號、訂閱方案及介面而異。
- 本版本僅支援單一 API Key，請保持 Site 為私人、僅擁有者可存取。若要支援多人或部署至外部主機，需另外實作身分驗證、授權、金鑰隔離與限流。
- 此 Bridge 的通用執行工具沒有獨立的唯讀工具白名單，請先檢查工具再使用唯讀查詢。

### 實際部署與驗證

v0.1.0 已於 2026-12-22 完成私人 Site 部署、兩項自動化測試、建置與產物驗證、Secret 設定、MCP 認證及實際資料查詢測試。獨立安裝 ZIP 亦已完成解壓縮、兩項自動化測試、建置與 MCP 私人 Site 部署；安裝過程未呼叫 GitHub Plugin。API 認證需要使用者自行設定 Secret。同日另一次獨立測試確認：設定 Secret 後未重新發布時認證失敗，重新發布同一個已儲存版本並等待生效後，認證成功。詳見[驗證紀錄](#verification)。

## License

[MIT](LICENSE) — Copyright (c) 2026 Andrew Tsuei.

The license applies to the source code in this repository, not to the Twinkle Hub service, third-party trademarks or government datasets. Follow the applicable service terms and data licenses.
