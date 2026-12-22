# Twinkle Hub MCP Bridge

Query Taiwan government open data from [Twinkle Hub](https://hub.twinkleai.tw/dashboard) in ChatGPT through your own private ChatGPT Site. No separate server required.

[繁體中文安裝說明](#繁體中文安裝說明) · [Installation ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip)

**Example:** "Twinkle 一下台北空氣品質"

<img src="docs/images/twinkle-hub-chatgpt-aqi.webp" alt="Actual Twinkle Hub air quality query in ChatGPT" width="640">

Actual query on December 22, 2026 / 實際查詢結果（非即時資料）。

## Installation

### 1. Paste the Installation Prompt

You need a ChatGPT account with [Sites access](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) (web or desktop) and your own [Twinkle Hub API key](https://hub.twinkleai.tw/dashboard).

Open a new chat and paste the prompt below **once**. ChatGPT can retrieve the repository through a connected GitHub plugin. Without it, try the public URL; if the complete source is unavailable, [download the ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip) and attach it to the chat. ZIP-only deployment has been verified; direct URL installation without the plugin has not.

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

### 2. Set your API key

After ChatGPT deploys the Site and pauses, open the Site menu → **Settings**.

<img src="docs/images/site-settings-menu.webp" alt="Site menu: Settings" width="280">

Under **Environment variables**, select **Add variable**:

| Field | Value |
| --- | --- |
| Key | `TWINKLE_HUB_API_KEY` |
| Value | Your Twinkle Hub API key |
| Secret | On |

Save the setting. **Never paste the key into chat or code.** Keep Sharing set to **Only visible to you**.

<img src="docs/images/site-environment-variables.webp" alt="Add variable with Secret enabled" width="800">

### 3. Say “Done”

Return to the **same chat** and say **“Done”**. ChatGPT should republish the existing Site and verify the plugin connection. No second prompt is needed.

Expected result:

```text
Authenticated Twinkle Hub MCP initialization succeeded.
```

If the plugin is not connected, open **Plugins → Personal → Created by you** and connect your Bridge. If the Secret has not taken effect immediately after publishing, wait briefly and retry.

You can now ask ChatGPT to use Twinkle Hub. For the “Twinkle 一下…” shortcut, optionally attach [SKILL.md](skills/twinkle-hub/SKILL.md) and ask ChatGPT to install it as a personal Skill.

**For personal use only:** one API key per owner-private Site. Do not deploy unchanged to a public or external host. Inspect upstream tools and select read-only operations.

---

## 繁體中文安裝說明

Twinkle Hub MCP Bridge 讓你直接在 ChatGPT 查詢台灣政府開放資料，不必自行架設伺服器。

### 1. 貼上 Installation Prompt

確認帳號支援 [ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)（網頁版或桌面版），並在 [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard) 取得自己的 API Key。

開啟新對話，將以下 Prompt **貼上一次**。ChatGPT 可透過已連接的 GitHub Plugin 取得 Repo；未安裝 Plugin 時，可先嘗試直接讀取公開 URL。如無法取得完整原始碼，請[下載 ZIP](https://github.com/andrewtsuei/twinkle-hub-mcp-bridge/raw/refs/heads/main/downloads/twinkle-hub-mcp-bridge-v0.1.0-install.zip) 並上傳至對話。ZIP 安裝方式已實測；無 Plugin 的直接 URL 安裝尚未驗證。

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

### 2. 設定 API Key

ChatGPT 完成 Site 部署並暫停後，開啟 Site 左上角選單 → **Settings**。

<img src="docs/images/site-settings-menu.webp" alt="Site 選單中的 Settings" width="280">

在 **Environment variables** 選擇 **Add variable**：

| 欄位 | 填入內容 |
| --- | --- |
| Key | `TWINKLE_HUB_API_KEY` |
| Value | 你自己的 Twinkle Hub API Key |
| Secret | 開啟 |

儲存設定。**請勿把真實金鑰貼到對話或原始碼。** 確認 Sharing 為 **Only visible to you**。

<img src="docs/images/site-environment-variables.webp" alt="環境變數與 Secret 設定" width="800">

### 3. 說「設定好了」

回到**同一個 ChatGPT 對話**，只要說 **「設定好了」**。ChatGPT 就會依原先指示重新發布既有 Site 並驗證 Plugin 連線，不必再貼另一段 Prompt。

預期回覆：

```text
Authenticated Twinkle Hub MCP initialization succeeded.
```

若 Plugin 尚未連接，請至 **Plugins → Personal → Created by you** 啟用你的 Bridge。重新發布後若金鑰尚未生效，請稍候再測試。

現在即可請 ChatGPT 使用 Twinkle Hub 查詢資料。若想直接說「Twinkle 一下……」，可選擇性上傳 [SKILL.md](skills/twinkle-hub/SKILL.md)，請 ChatGPT 安裝為個人 Skill。

**僅限個人使用：** 每個私人 Site 使用一組 API Key。請勿直接部署至公開或外部主機；查詢前先檢查上游工具並選擇唯讀操作。

## License

[MIT](LICENSE) — Copyright (c) 2026 Andrew Tsuei.

Unofficial integration; not affiliated with Twinkle Hub or OpenAI.
