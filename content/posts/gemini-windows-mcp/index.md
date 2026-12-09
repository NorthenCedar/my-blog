---
title: 如何让 Google Gemini 网页版通过自定义 MCP 安全操控 Windows 电脑（全流程教程）
date: 2026-12-05
updated: 2026-12-09
summary: 用 Cloudflare Tunnel 接通 Gemini 与 Windows，手把手搭好文件读写与 AGY 远程控机并避坑。
tags: [AI, 教程]
draft: false
slug: gemini-windows-mcp
cover: ./cover.jpg
coverAlt: Gemini 网页版调用自定义文件 MCP（Windows File Desk）在桌面创建文本文件的对话界面
---

我最早的想法很简单：人离开电脑以后，想在网页版 Gemini 里随手看看本机 Antigravity 的任务跑到哪了。等两边接通，我又顺手想让它帮我改个桌面文档——为了这点小事再派一次 IDE 任务有点大动干戈，于是干脆在 Windows 上又单开了一个只管文件的 MCP（我给它起名叫 `Windows File Desk`）。

两条路最后共用一条 Cloudflare Tunnel：一条管 Antigravity 会话，一条管白名单里的本地文件。因为不用自己手敲整套后端代码，下面我会把**可直接复制给本地 AI Agent 的提示词**、**Cloudflare 隧道配置**以及**实测踩过的坑**按顺序整理好，照着做一遍就能跑通。

## 一、先搞懂原理：网页里的 Gemini 怎么碰到本机？

Gemini 的对话和工具调用都跑在 Google 云端，就算你把 Gemini 网页装成桌面应用，它也没法直接碰你电脑上的硬盘和 IDE。想让它安全地替你办事，只需要把三样东西串起来：

1. **电脑上的「办事员」（本地 MCP 服务）**：只监听本机 `127.0.0.1`，由你规定它只能看哪些目录、改动文件前必须等你本人点批准。
2. **一条加密专线（Cloudflare Tunnel）**：把你电脑上那个本地端口映射成一个公网 `https://` 地址，不用开路由器端口，也不用公网 IP。
3. **Gemini 的自定义连接器（Custom Apps）**：在 Gemini 网页版里填上这个 `https://` 地址并完成授权，之后在聊天框里 `@` 它就能直接干活。

整个链路一句话概括就是：

`Gemini 云端` → `你的公网 HTTPS 地址` → `Cloudflare 隧道` → `电脑上的 cloudflared` → `本机 MCP 服务（127.0.0.1）`

> 补充一个小细节：远端 Gemini 访问的是你的公网 HTTPS 地址，而你自己在电脑上点「批准/拒绝」时打开的是本机 `127.0.0.1`，审批页永远不会暴露到公网上。

### 选哪条路线？按需求挑就行

| 路线 | 本机服务与端口 | 适合做什么 | 是否消耗 Antigravity 额度 |
| --- | --- | --- | --- |
| **路线 A · `agy-nexus-mcp`** | `127.0.0.1:8765`（对接 Antigravity IDE/CLI 与 Overwatch Studio） | 远程查代码、看会话进度与 Diff，批准租约后派发编程任务 | 只读代码与会话不消耗额度；派发给 IDE 执行时按实际模型计费 |
| **路线 B · Windows 文件 MCP** | `127.0.0.1:8766`（原生 Python + OAuth + 本机审批页） | 列目录、读文件、搜内容，审批后在白名单目录内新建/修改/删除文件 | 完全独立，不依赖也不消耗 Antigravity 额度 |

> **新手建议**：如果你只是想让 Gemini 帮你整理桌面或指定文件夹里的文档，**直接只做路线 B 就够了**，最轻量也最直观；如果本来就在用 Antigravity 跑项目，再顺手把路线 A 一起接上。

## 二、开工前的准备清单

动手前把下面三件事确认好，后面基本不会卡壳。

### 1. Google 账号与 Gemini 入口

目前 Gemini 的自定义连接器（Custom Apps）对账号有硬性要求（见 [Gemini 自定义应用官方文档](https://support.google.com/gemini/answer/17209137?hl=en)）：

- **个人 `@gmail.com` 账号**（学校 / 公司 Workspace 账号暂不支持）且年满 18 岁；
- 账号地区 / 出口为**美国**；
- 界面语言为 **English**；
- 已开启 **Gemini History**。

具体检查步骤：

1. 打开 [Gemini 网页版](https://gemini.google.com/) 登录你的个人 Google 账号，把 Google 账号与 Gemini 界面语言都切到 **English**。
2. 点左下角 **Settings**，确认 **Gemini History** 处于开启状态。
3. 在 **Settings → Connected Apps**（如果设置里没直接看到，先点进 **Personal Intelligence**）里找到 **Custom apps → Add a custom app**，也可以直接访问 [Connected Apps 入口](https://gemini.google.com/apps)。第一次添加时可能直接弹出输入框，已有连接后才会显示添加按钮。

### 2. 网络出口与浏览器隔离

> **先说重点：如果你自己已经有能正常用的美国节点（比如你自己的订阅或自建节点），完全不需要下载 Proton，直接用你自己的美国节点就行！**

下面只给**手里没有现成美国节点**、或者想单独隔离一个测试环境的朋友参考：

- **浏览器环境隔离（可选）**：为了不和日常主力浏览器串 Cookie，可以从 [本站资源页](/resources/) 下载 AdsPower，专门给 Gemini 建一个独立浏览器环境，把语言设为英文并配置好代理；嫌装软件麻烦，直接用 Chrome 新建一个干净的独立个人资料（Profile）也一样好用。
- **没有美国节点时，怎么用 Proton 免费节点**：
  - **推荐做法（直接导入 Clash）**：登录 [Proton VPN 网页后台](https://account.protonvpn.com/) → 进入 **Downloads → WireGuard configuration**，选择免费的美国节点（Free US）生成并下载 `.conf` 配置文件，把里面的 WireGuard 节点参数导入到你常用的 Clash 客户端（如 Clash Verge Rev、FlClash 等支持 WireGuard 的内核）里即可直接用，和现有分流规则无缝配合，不用再额外挂一个系统 VPN 客户端。
  - **备选做法（官方客户端）**：也可以直接装 [Proton VPN Windows 客户端](https://protonvpn.com/support/protonvpn-windows-vpn-application)，登录免费套餐后点 **Connect**；免费版默认随机分配国家，若没分到美国可以点 **Change server** 换线（有冷却时间，见 [免费节点切换说明](https://protonvpn.com/support/change-server-free-plan)）。注意官方客户端走的是系统级 VPN，不需要再把节点地址填进 AdsPower 的 SOCKS5 代理里；开着系统 VPN 时记得顺手测一下后面的 `cloudflared` 能不能正常连通。

出口检测只用于排查代理和分流是否生效，账号能不能看到 Custom Apps 入口，最终以 Google 实际页面为准。

### 3. 本机环境与 Cloudflare 域名

- **基础工具**：Windows 电脑，已安装 **PowerShell 7、Python 3、Git** 和 **`cloudflared`**（安装方式见 [Cloudflare Tunnel 文档](https://developers.cloudflare.com/tunnel/get-started/)）。如果走路线 A，先装好 Antigravity IDE/CLI（若所用版本依赖 Unix 模块，另备 WSL 2）。
- **一个本地 AI 编程助手**：比如 Codex、Antigravity 或 Claude Code，下面两条路线的服务端都可以直接把提示词丢给它帮你生成并测通。
- **一个托管在 Cloudflare 的域名**：给 MCP 单独留一个二级域名，比如 `mcp.example.com`（不影响你主站或博客）。

在 PowerShell 7 里跑一下这四行，确认都能输出版本号：

```powershell
$PSVersionTable.PSVersion
python --version
git --version
cloudflared --version
```

## 三、手把手部署（共 4 步）

> **安全底线先说在前头**：公网 HTTPS 只是把通道打通了，**绝对不要开放无鉴权的全盘读写，也不要挂「任意执行 PowerShell」这种危险工具**。路线 B 的安全防线有五道：**OAuth 登录鉴权 + 目录白名单 + 每次写删都在本机网页点批准 + 删除只进回收站 + 本机审计日志**。第一次跑建议先建一个空的测试文件夹放进白名单，等全流程跑通了再按需加入桌面等常用目录。

### 第 1 步：搭好本机 MCP 服务（路线 A / B 二选一或全做）

#### 路线 B · Windows 原生文件 MCP（推荐先做这个）

这条路线直接跑在 Windows 原生 Python 虚拟环境里，基于官方 [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk)（FastMCP）提供 Streamable HTTP 接口。配置、口令和日志会放在 `%LOCALAPPDATA%\WinFileMcp` 这类仅当前用户可读写的目录里，不会暴露给文件工具。

把下面整段提示词复制给你的本地 AI Agent（把 `mcp.example.com` 和 `<专门建立的测试目录>` 换成你自己的）：

```text
用 Windows 原生 Python + 官方 mcp Python SDK（FastMCP）部署单用户文件 MCP。
用独立 venv 和锁定依赖，监听 127.0.0.1:8766；不使用 WSL，不改动 8765。
示例主机 mcp.example.com。生成 32 随机字节的 64 字符十六进制 path_key，
提供 /<64位随机路径>/mcp，支持 Streamable HTTP 的 JSON 与 SSE 协商。

1. 生成独立随机 client_id、client_secret、本机审批口令。config.json 放在仅当前
   Windows 用户可写的应用数据目录，其中 public_host 填域名、redirect_uri 先留空。
   审批口令保存加盐慢哈希，设置失败限速。不要把口令、Cookie、路径密钥或令牌写日志。
   Gemini 提供的 HTTPS 回调由我在绑定时原样写入 redirect_uri，启动时校验配置，
   授权请求中的回调必须和此配置精确匹配。未配置时拒绝授权。
2. 单客户端 OAuth 授权码流程（优先 S256 PKCE）。发布 OAuth 授权服务元数据和受保护
   资源元数据；无访问令牌的 MCP 请求返回 401，WWW-Authenticate 提供 resource_metadata。
   建立 /authorize、/token 和 /revoke。用本机独立审批页确认授权，授权码短期、一次性，
   与客户端、回调、资源和 PKCE 挑战绑定。state 可选、作为不透明值原样返回。
   OAuth 单字段允许 16384 字符且限制总请求大小。token 兼容 HTTP Basic 或表单认证，
   使用一种认证方式即可；返回标准 Bearer JSON。若提供刷新令牌，支持轮换与撤销。
   有 PKCE 时严格验证 S256；如确需兼容不带 PKCE 的固定 confidential client，确保
   通过 Client Secret 身份验证后才能换令牌，且保留授权码绑定和一次性校验。
3. 白名单默认只含 <专门建立的测试目录>，需要时再加 Windows 的桌面和指定子目录。
   工具只接受白名单别名加相对路径；校验路径、符号链接、junction、reparse point、
   UNC、设备路径、ADS 与目录穿越。批准后执行之前重新校验目标和文件状态，
   防止请求排队期间路径被替换。禁止读写应用代码、配置、脚本和凭据。
4. 只提供 list_directory、read_file、search_files、write_file、edit_file、delete_path。
   给读工具标 readOnlyHint；给写和删标 destructiveHint。读结果限量。
   每次新建、覆写、编辑、删除均生成待审批单，显示目标与差异，由 127.0.0.1:8766/local
   的本机表单核对并审批，禁止从公网入口直接访问审批页。保留 Host、Origin 和 CSRF 校验，
   仅本机表单用 Referrer-Policy: same-origin。删除优先回收站，失败不永久删除。
   审计包含时间、操作、目标和结果，不收集文件内容和凭据。
5. 生成 start-win-pc-mcp.ps1、stop-win-pc-mcp.ps1，检查本机就绪，用 PID 和启动路径
   确认归属。输出本机审批页 URL 和配置位置。加入 tunnel.yml 时只路由必要的 MCP、
   OAuth 发现和流程端点，保留现有入口；未经我确认不要启动或重启公网连接器。
6. 用临时文件与测试凭据验证 discovery、initialize、tools/list；无令牌、越权路径、
   CSRF 或错误口令必须失败。覆盖长 state、两种客户端认证、PKCE 不匹配、审批前不落盘、
   拒绝写入、审批后只改指定文件。本机通过后再验证公网 HTTPS 发现端点。
```

> **常见误区提醒**：这里的 `Client ID` 和 `Client Secret` 是你本机服务自己生成的，**不需要**去 Google Cloud Console 创建任何 OAuth 应用。在这个流程里，Google 是来连你服务的客户端，详情见 [Google Connected Apps OAuth 指南](https://developers.google.com/connected-apps/mcp/oauth)。

#### 路线 A · 连接 Antigravity 与 Overwatch Studio（按需选做）

如果你还想让 Gemini 远程查看或操控本机 Antigravity，先克隆开源项目 [agy-nexus-mcp](https://github.com/FrankXLT/agy-nexus-mcp) 并核对版本号：

```powershell
Set-Location $env:USERPROFILE
git clone https://github.com/FrankXLT/agy-nexus-mcp.git
Set-Location agy-nexus-mcp
git describe --tags --always
```

注意一个小坑：仓库里的 `scripts/setup.ps1` 虽然能生成密钥，但我实测的 `v4.9.6` 服务端代码用到了 Linux 专用的 `fcntl`，因此在 Windows 上建议直接放进 **WSL 2** 里跑，再去读取 Windows 上的 Antigravity 数据目录。另外不同版本的认证方式略有区别（新版以 **Overwatch Studio Passkey + 逐会话租约**为主，旧版用 `PATH_SECRET` + `PASS_HASH`），按你检出版本的 [部署指南](https://github.com/FrankXLT/agy-nexus-mcp/blob/main/docs/DEPLOYMENT.md) 来就行。

把下面这段提示词交给本地 AI Agent，尖括号里换成你的实际目录：

```text
在这台 Windows 电脑部署开源的 agy-nexus-mcp。
源码 https://github.com/FrankXLT/agy-nexus-mcp
目标端口 8765，域名 mcp.example.com，测试工作区 <我的测试项目目录>。

1. 检查 Git、PowerShell 7、Antigravity IDE/CLI、Python 和 WSL 2。读当前版本的 README、
   docs/QUICKSTART.md、docs/DEPLOYMENT.md 和 scripts/setup.ps1。确定 Streamable HTTP
   的真实启动命令、鉴权模式和最低依赖，记录 Git 版本。如果 Unix 专用依赖无法在
   Windows Python 运行，按文档用 WSL 2 或受支持的容器部署。
2. 使用对应版本的官方向导生成 PATH_SECRET 等凭据，写入仓库外受限目录；保留现有凭据，
   除非我明确要求轮换。旧版维持 PASS_HASH 口令锁；租约版按文档设置 Passkey、
   read_only 与 read_handoff。限制服务监听和防火墙，核对 Windows 本机 cloudflared
   能访问 127.0.0.1:8765。若需要 Host Companion，把它留在本地。
3. 给服务进程配置实际的 AGY_DATA_DIR、AGY_CONFIG_DIR 和必要的数据库路径。用该进程的
   身份检查所选会话的项目 ID 与工作区；如使用 WSL，按版本支持设置 Windows 盘符映射。
   对测试会话申请 read_only 租约；在 Overwatch Studio 需要批准时交给我。
4. 生成 start-agy-nexus.ps1 和 stop-agy-nexus.ps1。只启停这个实例，启动后检查就绪状态，
   停止前核对进程归属。完成后提供本机 Studio URL 和 HTTPS MCP URL 的本地查看方式。
5. 配合下文的 tunnel.yml，仅发布 MCP 路径；Studio 默认保留在本机。
   公开前本机用 initialize 和 tools/list 检查，拿到租约后再验证一次只读工具。
   若需要登录、同意权限或启动公网连接器，停在该步交给我，不在输出里打印任何凭据。
```

部署好后，路线 A 在 Gemini 里添加 `https://mcp.example.com/<AGY密钥路径>/mcp` 即可（不要把路线 B 的 OAuth 凭据填进去）。使用时先在电脑上打开本机 Overwatch Studio（如 `http://127.0.0.1:8765/web`），在 Gemini 里向具体会话申请 `read_only` 租约，核对四位匹配码后在 Studio 点 **Approve**（详见 [上游快速上手](https://github.com/FrankXLT/agy-nexus-mcp/blob/main/docs/QUICKSTART.md)）。

### 第 2 步：用 Cloudflare Tunnel 给本机服务配公网网址

这里用**本地管理的命名隧道**（规则写在本地 `tunnel.yml` 里，一眼就能看清对外暴露了哪些路径）。如果你已经有一条在 Cloudflare 网页后台管理的远程隧道，就去后台配对应的路由，不要混用。

第一次创建隧道时，在 PowerShell 7 里依次运行：

```powershell
cloudflared tunnel login
cloudflared tunnel create windows-mcp
cloudflared tunnel route dns windows-mcp mcp.example.com
```

第一条会弹出浏览器让你选要绑定的域名；第二条会返回一个 `<TUNNEL_UUID>` 并在 `~/.cloudflared/` 下生成对应的 `.json` 凭据文件；第三条会自动给 `mcp.example.com` 加上 DNS 解析。

接着新建 `$env:USERPROFILE\.cloudflared\tunnel.yml`，把尖括号里的占位符替换成你自己的 UUID、用户名、域名和随机路径（只做其中一条路线的话，删掉另一条规则即可，**最后一行 `http_status:404` 必须保留**）：

```yaml
tunnel: "<TUNNEL_UUID>"
credentials-file: 'C:\Users\<你的用户名>\.cloudflared\<TUNNEL_UUID>.json'

ingress:
  - hostname: mcp.example.com
    path: '^/(<文件MCP的64位密钥路径>/(mcp|authorize(/continue/[A-Za-z0-9_-]+)?|token|revoke)|\.well-known/(oauth-authorization-server|oauth-protected-resource(/<文件MCP的64位密钥路径>/mcp)?))$'
    service: http://127.0.0.1:8766
  - hostname: mcp.example.com
    path: '^/<AGY密钥路径>/mcp$'
    service: http://127.0.0.1:8765
  - service: http_status:404
```

为什么第一条规则里多了 `.well-known/...`？因为 Gemini 连接 OAuth 服务时，会自动访问这两个发现端点来读取授权页和换令牌的地址；而本机审批页 `/local` 故意不写进规则里，公网访问会直接撞到最后的 `404`。更多语法见 [Cloudflare 隧道配置文档](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/configuration-file/)。

先启动你的本机 MCP 服务（在另一个 PowerShell 窗口执行 Agent 生成的启动脚本）：

```powershell
$scriptDir = [Environment]::GetFolderPath('Desktop')
# 按你部署的路线执行对应启动脚本
& (Join-Path $scriptDir 'start-win-pc-mcp.ps1')
& (Join-Path $scriptDir 'start-agy-nexus.ps1')
```

再回到隧道窗口，校验规则并前台启动隧道（按 `Ctrl+C` 停止）：

```powershell
$cfg = Join-Path $env:USERPROFILE '.cloudflared\tunnel.yml'
cloudflared tunnel --config $cfg ingress validate
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/.well-known/oauth-authorization-server'
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/<AGY密钥路径>/mcp'
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/local'
cloudflared tunnel --config $cfg --protocol http2 run windows-mcp
```

看一眼校验输出：第一条应命中 `8766`，第二条应命中 `8765`，`/local` 必须命中 `404`。

### 第 3 步：跑 5 行自检命令，确认内外网都通

先别急着切回 Gemini，用 `curl.exe` 把路线 B 的关键端点验一遍（注意写 `curl.exe` 避免命中 PowerShell 自带的旧别名）：

```powershell
$origin = 'https://mcp.example.com'
$key = '<文件MCP的64位密钥路径>'
$rpc = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"smoke-test","version":"1"}}}'

# 1. 本机审批页：应返回 200
curl.exe -fsS --noproxy '*' 'http://127.0.0.1:8766/local'
# 2. 公网 OAuth 发现文档：应返回 200 JSON
curl.exe -fsS "$origin/.well-known/oauth-authorization-server"
curl.exe -fsS "$origin/.well-known/oauth-protected-resource/$key/mcp"
# 3. 公网未授权访问 MCP：应返回 401 且带 WWW-Authenticate 头
$rpc | curl.exe -i "$origin/$key/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' --data-binary '@-'
# 4. 公网访问本机审批页：应返回 404（确认隔离生效）
curl.exe -i "$origin/local"
```

四项预期全部对上，说明你的本机服务、OAuth 发现文档和 Cloudflare 隧道都已经就绪。

### 第 4 步：回到 Gemini 网页版绑定并实测写文件

下面按步骤把路线 B 接进 Gemini：

1. **填地址拿回调**：在 Gemini 打开 **Connected Apps → Add a custom app**，把 `https://mcp.example.com/<文件MCP的64位密钥路径>/mcp` 粘到 **MCP Server URL**；展开下方的 **Additional settings**（或 **Advanced features → Show more**），点击 **Copy redirect URI**。
2. **回填回调并重启服务**：打开本机 `config.json`，把刚复制的完整回调地址原样填进 `redirect_uri`（别改路径也别多删斜杠），顺手记下同一文件里的 `client_id` 和 `client_secret`。保存后重启 `8766` 服务让新配置生效（隧道不用重启）。
3. **完成 OAuth 授权**：回到 Gemini，填入 **Client ID** 与 **Client Secret**，点 **Next**。浏览器会打开授权等待页并引导你跳到本机 `127.0.0.1:8766` 的 **Authorize Gemini** 页面，输入你的本机审批口令点 **Approve**，页面自动回跳完成绑定。
4. **发第一条指令并点批准**：回到 Gemini 聊天框，输入 `@` 选中刚绑定的应用（比如封面里的 `Windows File Desk`），先试一句「列出桌面测试目录」，再试一句「帮我在桌面写一个 txt」。此时电脑上打开 `http://127.0.0.1:8766/local`，核对目标路径和写入内容无误后点 **Approve**，文件就会立刻落盘到桌面；顺手也可以点一次 **Deny**，验证拒绝后本地文件纹丝不动。

![Gemini 网页版通过 Windows File Desk 审批后在桌面写入的文本文件](./win-file-desk-result.png)

看到记事本里稳稳躺着 Gemini 写进去的文字，整条链路就彻底跑通了。

## 四、实操踩坑与速查表

下面都是我在实测过程中真实撞上的坑，遇到报错直接按症状对号入座：

### 1. 找不到 Connected Apps，或者看不到 Copy redirect URI

- **症状**：设置里翻不到入口，或者填完网址没看到回调地址按钮。
- **排查**：先点进 **Personal Intelligence** 找 **Connected Apps**；再逐项确认是否是个人 `@gmail.com`、英文界面、美国出口、已开 **Gemini History**。如果用了代理隔离环境，直接在当前浏览器里查一下出口 IP，别在另一个浏览器测完以为这边也生效了。**Copy redirect URI** 通常要先填完完整 URL 且端点可达后才会显示。

### 2. 隧道连不上，或 Gemini 报错 `The MCP server could not be reached`

- **症状**：公网打不开、返回 `502`，或者跳转到验证页。
- **排查**：
  1. 先测本机 `127.0.0.1:8766/local` 通不通，再测公网 HTTPS。隧道在线但报 `502`，多半是本机服务没启动、WSL 端口没映射通，或者 `tunnel.yml` 里的路径写错了。
  2. 如果公网被拦到人机验证页，去 Cloudflare 后台查 **Security Events**，看看 WAF / Bot Fight Mode / Access 是否误拦了 Google 服务器的请求。
  3. 如果本地网络阻断了默认 UDP/QUIC，启动命令加上上文的 `--protocol http2` 改走 TCP `7844` 出站（详见 [cloudflared 运行参数](https://developers.cloudflare.com/tunnel/reference/run-parameters/)）。

### 3. 授权时报错 `OAuth state is required` 或 `OAuth state is too long`

- **症状**：点完 Next 跳授权时直接被本机服务拒绝。
- **原因与修法**：
  - 前者是因为服务把 `state` 设成了必填，实际上应把它当成**可选的不透明字符串**原样回传，不要拿它兼作本机 CSRF 令牌。
  - 后者是因为 Google 传过来的 `state` 非常长。除了把本机服务的单字段上限放宽到 **16,384 字符**、调大请求缓冲外，还要留意 Cloudflare 边缘本身对整条编码后 URL 有 **16 KB** 限制（见 [Cloudflare 连接限制](https://developers.cloudflare.com/fundamentals/reference/connection-limits/)）。同时 `/token` 端点要兼容 `Authorization: Basic` 与表单传参两种客户端认证，PKCE 仍严格按 [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636.html) 做 S256 校验。

### 4. 本机口令明明输对了，点 Approve 却提示 `Invalid origin`

- **症状**：在 `127.0.0.1:8766/local` 输对口令点批准，页面直接报错 `Invalid origin`。
- **原因与修法**：这根本不是口令错，而是审批页在验口令前就拦下了请求——旧页面响应头里的 `Referrer-Policy: no-referrer` 会让 Chrome 在同源 POST 时把 `Origin` 标成 `null`（见 [Fetch Origin 规范](https://fetch.spec.whatwg.org/#origin-header)）。把**本机审批页**的 `Referrer-Policy` 改成 `same-origin` 后重启服务，浏览器就会正常带上 `http://127.0.0.1:8766`；原有的 CSRF 和外部来源拦截照常保留。

### 5. WSL 跑 `agy-nexus-mcp` 报错 `LEASE_PROJECT_UNRESOLVED`

- **症状**：路线 A 申请租约时提示找不到项目目录。
- **原因与修法**：说明 WSL 里的服务没能把 Windows 的项目路径对应上（比如 `file:///d%3A/Projects/DemoApp` 需要映射到 `/mnt/d/Projects/DemoApp`）。先在 WSL 里用下面两行验证路径可达：

```bash
wslpath -u 'D:\Projects\DemoApp'
test -d /mnt/d/Projects/DemoApp && realpath /mnt/d/Projects/DemoApp
```

然后把 `AGY_WINDOWS_DRIVE_D=/mnt/d` 写入 WSL 启动 MCP 进程的环境变量（其他盘符同理，参考 [WSL 路径互操作文档](https://learn.microsoft.com/en-us/windows/dev-environment/wsl-interop)），重启 `8765` 后再重新申请 `read_only` 租约。注意不要把整个盘根 `/mnt/d` 当作租约工作区。

## 五、用完怎么收尾

- **不用就关**：临时用完直接停掉隧道（`Ctrl+C`）并运行对应的停止脚本：

```powershell
$scriptDir = [Environment]::GetFolderPath('Desktop')
& (Join-Path $scriptDir 'stop-win-pc-mcp.ps1')
& (Join-Path $scriptDir 'stop-agy-nexus.ps1')
```

- **定期检查白名单和审计日志**：不再需要让 Gemini 碰某个目录时，直接从 `config.json` 的白名单里删掉。
- **截图前遮敏感信息**：64 位随机密钥路径、`client_secret`、审批口令和隧道 `.json` 凭据都只留在自己电脑里；发截图前扫一眼地址栏和终端，若不慎泄露立刻轮换凭据并重新绑定。
