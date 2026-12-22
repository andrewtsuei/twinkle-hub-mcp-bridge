# Twinkle Hub MCP Bridge

An unofficial, single-user, dependency-free MCP proxy that lets the owner of a private ChatGPT Site use their own Twinkle Hub API key through ChatGPT's Site-generated plugin.

[繁體中文安裝說明](#繁體中文安裝說明)

This is a community proof of concept, not an official Twinkle Hub or OpenAI product. It is intended for personal use, not a shared public API service.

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

Download the repository using GitHub's **Code → Download ZIP**, or clone it using Git. Extract the archive if needed. Open a new ChatGPT chat, attach the archive or provide the repository URL, and use the prompt below. If ChatGPT cannot read the archive or repository, attach the extracted source files in their original structure or provide the checkout through Codex.

```text
@Sites Create a new private ChatGPT Site using the attached
Twinkle Hub MCP Bridge repository as its source.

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
The original private version was deployed and queried successfully. This portable package is locally tested; a second-account installation has not yet been verified.

### 3. Configure the key (do not put it in chat)

Open the newly created Site and its Settings. Find Environment Variables / Secrets and add:

| Field | Value |
| --- | --- |
| Name | `TWINKLE_HUB_API_KEY` |
| Value | Your own Twinkle Hub API key |
| Secret | Enabled |

Save or apply the setting, then ask ChatGPT to redeploy the same new private Site so the runtime receives the secret. The Site's landing page indicates whether a secret is configured, not whether the upstream credential is valid.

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

1. 確認自己的 ChatGPT 帳號可使用 Sites，並在 [Twinkle Hub Dashboard](https://hub.twinkleai.tw/dashboard) 取得自己的 API Key。
2. 從 GitHub 點選 **Code → Download ZIP**，在 ChatGPT 網頁版或桌面版開新對話，上傳 ZIP 或提供 repository URL。
3. 使用上方的部署 Prompt，請 ChatGPT 沿用此原始碼，建立**全新的私人 Site**、保留 MCP capability、執行測試並部署。若 ZIP 無法讀取，可解壓後提供檔案或使用 Codex 的 checkout。不要覆蓋已正常使用的 Site。
4. 在新 Site 的 Settings → Environment Variables / Secrets 設定 `TWINKLE_HUB_API_KEY`，開啟 Secret，儲存後重新部署。不要把 Key 貼到聊天或 GitHub。
5. 到 Plugins → Personal → Created by you 啟用新 Site 自動產生的 Plugin。若未出現，請 ChatGPT 協助連接，或開新對話。
6. 先說「請使用我新建立的 Twinkle Hub Bridge，執行 connection_status，不要執行付費查詢」。確認連線成功後，再查詢資料。
7. 選擇性安裝 [Twinkle Hub Skill](skills/twinkle-hub/SKILL.md)，之後可使用「測試 Twinkle」或「用 Twinkle 查台灣人口統計」等自然語言指令。

本版為個人使用的單一 API Key 架構，**請勿將部署的 Site 公開或分享給其他人**。公開的是 GitHub 原始碼，而不是你設定 Key 的 Site。若要讓多人使用，須再實作 OAuth、各使用者 Key 的管理、權限隔離與限流。

## License

[MIT](LICENSE) — Copyright (c) 2026 Andrew Tsuei.
