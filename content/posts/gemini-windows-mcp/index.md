---
title: 如何让 Google Gemini 网页版通过自定义 MCP 安全操控 Windows 电脑（全流程教程）
date: 2026-12-05
summary: 用 Cloudflare Tunnel 接通 Gemini 与 Windows，实测 AGY 租约、文件审批和 OAuth 排错。
tags: [AI, 教程, 工具]
draft: false
slug: gemini-windows-mcp
---

我最早想做的事很简单：离开电脑以后，还能在 Gemini 里看看本机 Antigravity 跑到哪了。等两边接通，我又想顺手改个桌面文件。为了这点小事再派一次 IDE 任务，有点绕，于是又在 Windows 上单开了一个文件 MCP。

这两条路最后共用一条 Cloudflare Tunnel。一个管 Antigravity 会话，一个管白名单里的文件。中间踩过几个很有迷惑性的坑：浏览器打不开连接器、Google 带来的 `state` 长得出乎意料，还有明明口令输对了，本机审批页照样回一句 `Invalid origin`。下面把配置和排查顺序都记下来。

## 一、网页里的 Gemini 是怎么碰到本机的

Gemini 的对话和工具调用由 Google 的服务处理。就算你在 Windows 上打开网页、把网页装成桌面应用，Gemini 也不会因此获得本机磁盘和 IDE 的权限。它需要一个可以调用的工具服务，由你决定工具能看什么、能做什么。

这套连接的顺序是：Gemini → 公网 HTTPS 地址 → Cloudflare Tunnel → Windows 上的 `cloudflared` → 监听回环地址的 MCP 服务。**Streamable HTTP** 是 MCP 的 HTTP 传输方式，客户端在 `/mcp` 上发 JSON-RPC 请求，服务端按协议返回 JSON 或 SSE。浏览器只是发起连接和授权的地方。远端 Gemini 访问的是公网 HTTPS 地址，你自己在电脑上点审批时访问的是 `127.0.0.1`。[MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk)

| 路线 | 本机服务 | 适合做什么 | Antigravity 额度 |
| --- | --- | --- | --- |
| A · `agy-nexus-mcp` | `127.0.0.1:8765`，Antigravity IDE/CLI 与 Overwatch Studio | 查代码、看会话和 Diff、审批租约后派发任务 | 直接读取已有代码和会话记录不触发 AGY 推理。委派到 IDE 执行会按实际模型和账号计入额度 |
| B · Windows 原生文件 MCP | `127.0.0.1:8766`，Python 和 OAuth 授权码 | 列目录、读文件、搜索，审批后新建、编辑或删除白名单内文件 | 没有 AGY 依赖，也不消耗 AGY 额度 |

> 只想让 Gemini 整理桌面上的几个文档，可以直接看路线 B。已经在 Antigravity 里跑项目，想远程看进度或继续派活，就先做路线 A。

## 二、开工前先准备什么

### 账号、语言和入口

Google 的帮助页列出的条件是 **年满 18 岁、在美国、使用个人 Google 账号、开启 Gemini History**，目前自定义连接器只提供英文。可以用个人 `@gmail.com` 验证，学校和公司账号不在这次开放范围内。自定义应用要先在网页版添加，连接后才可在受支持的客户端里使用。[Gemini 自定义应用帮助](https://support.google.com/gemini/answer/17209137?hl=en)

1. 在浏览器中打开 [Gemini 网页版](https://gemini.google.com/)，用符合条件的个人账号登录。把 Google 账号和 Gemini 界面设成 **English**。如果单独用了浏览器环境，也把该环境的首选语言设成英文。Windows 界面语言可以按需统一，Google 的帮助页没有把它列为硬性条件。
2. 从左下角打开 **Settings**，确认 **Gemini History** 已开启。
3. 在 **Settings → Connected Apps** 里找 **Custom apps → Add a custom app**。设置里没直接列出 Connected Apps 时，先进入 **Personal Intelligence**。也可以直接打开 [Connected Apps](https://gemini.google.com/apps)。第一次添加可能直接显示输入框，已有连接时才会看到添加按钮。

### 浏览器环境和网络

我用独立浏览器环境隔离 Cookie 和账号。新建环境可以从 [本站资源页](/resources/) 打开 AdsPower 的下载或注册入口：下载安装后，在 AdsPower 里给 Gemini 建一个独立的浏览器配置，设好英文首选语言，只在这个环境里登录用于测试的 Google 账号。它的作用是防止测试时串用 Cookie；平时用普通 Chrome 的独立个人资料也能做隔离。

- **已有可用的美国出口**：在 AdsPower 对应环境的代理设置里填入服务提供的 HTTP 或 SOCKS5 地址、端口和账号信息，先在该环境里检查出口，再登录 Gemini。机房 IP 的归属地显示美国，也不能据此判断账号和连接器是否会被 Google 接受。
- **需要测试不同的网络出口**：从 [Proton VPN 的 Windows 安装指南](https://protonvpn.com/support/protonvpn-windows-vpn-application) 下载并登录，选免费套餐后点 **Connect**。在 **Countries** 中查看当前出口，必要时用 **Change server**。美国在免费节点覆盖范围内，服务器由 Proton 随机分配，切换有冷却时间，免费版不能保证选到美国。Windows 客户端建立的是系统 VPN 连接，AdsPower 里不用把 VPN 服务器地址填成 SOCKS5 代理。开着 VPN 时，也检查一次 `cloudflared` 的出站连通性。[Proton 免费节点切换规则](https://protonvpn.com/support/change-server-free-plan)

出口检测只用于排查代理、分流和线路。是否有资格，以 Google 的地区、账号要求和实际界面为准。

### 本机工具

- **Windows、PowerShell 7、Python 3、Git**。路线 B 在 Windows 原生 Python 虚拟环境里跑。路线 A 先装好 Antigravity IDE/CLI，打开一个能识别的测试工作区。需要 Linux 运行时的版本另备 WSL 2 或上游支持的容器环境。
- **一个本地编程 Agent**，例如 Codex、Antigravity 或 Claude Code。下面的部署提示词可以整段复制过去。
- **Cloudflare 账号、DNS 托管在 Cloudflare 的域名和 `cloudflared`**。准备一个专门给 MCP 的子域名，例如 `mcp.example.com`。如果域名上已经有博客，给新子域名单独建记录。[Cloudflare Tunnel 安装与前置条件](https://developers.cloudflare.com/tunnel/get-started/)

PowerShell 里先确认这些命令存在：

```powershell
$PSVersionTable.PSVersion
python --version
git --version
cloudflared --version
```

## 三、部署两条 MCP 路线

### 先划好共享边界

公网 HTTPS 解决的是传输和访问路径。拿到公网地址的人仍然可以尝试请求 MCP 地址，所以**不要开放无鉴权的全盘读写，也不要挂任意 PowerShell 执行工具**。路径里即使带一段随机值，也很容易经由浏览器历史、日志或截图流出。

路线 B 把权限收在五个地方：**OAuth 身份认证、目录白名单、每次变更在本机审批、删除走回收站、本机审计**。第一次建议只共享一个空的测试目录，流程通了再加要用的子目录。像桌面和文档这种地方，里面的文件有可能在读操作时直接进入 Gemini 上下文，选白名单的时候就要把这件事考虑进去。

### 路线 A · 连接 Antigravity 与 Overwatch Studio

先克隆源码并看正在使用版本的文档。下面的仓库目录按需要改：

```powershell
Set-Location $env:USERPROFILE
git clone https://github.com/FrankXLT/agy-nexus-mcp.git
Set-Location agy-nexus-mcp
git describe --tags --always
```

`scripts/setup.ps1` 是 PowerShell 配置向导，能生成密钥，并不代表运行时的 Python 依赖都支持 Windows。在我核对的 `v4.9.6` 部署里，服务端导入了 Unix 专用的 `fcntl`，所以在 WSL 里运行服务，让它读取 Windows 上 Antigravity 的数据和项目。留意你所用版本的认证方式：较旧的版本会用 `PATH_SECRET` 加口令锁 `PASS_HASH`，当前我核对的版本以 **Overwatch Studio Passkey 和逐会话租约**为主。按版本文档配置，旧版的解锁口令和新版的 Studio 恢复口令不能混用。[上游项目](https://github.com/FrankXLT/agy-nexus-mcp) · [部署指南](https://github.com/FrankXLT/agy-nexus-mcp/blob/main/docs/DEPLOYMENT.md)

把这一段交给本地 Agent，尖括号内填自己的环境。桌面浏览器登录、Passkey 注册和租约审批留给你亲自点。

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

以后在 Gemini 添加 `https://mcp.example.com/<AGY密钥路径>/mcp`，路线 A 按上游的连接方式操作，别把路线 B 的 OAuth 凭据填过来。先打开 Windows 上的 Overwatch Studio（示例 `http://127.0.0.1:8765/web`），再在 Gemini 请求某个具体会话的 `read_only` 租约，在 Studio 的待批准提示里对上四字符匹配码，核对项目和权限后点 **Approve**。如果你的版本或浏览器需要 HTTPS 才能完成 Passkey 注册，走上游有保护的 Studio 配置，先核对 Passkey 设置和对应的 origin，再开放 Studio 路由。控制台与 Host Companion 都不需要通过本文的 MCP 公共规则直接暴露。[上游租约操作说明](https://github.com/FrankXLT/agy-nexus-mcp/blob/main/docs/QUICKSTART.md)

### 路线 B · 搭建 Windows 原生 OAuth 文件 MCP

这条路线用官方 MCP Python SDK 的 FastMCP 提供 Streamable HTTP，用本机浏览器审批。参考我实际跑过的分工，服务代码放在专用安装目录，`config.json`、运行日志和本机口令放在 `%LOCALAPPDATA%\WinFileMcp` 一类受当前用户保护的目录。凭据、代码、启停脚本和审计目录都要排除在文件工具的共享范围之外。

下面这段提示词让本地 Agent 生成服务、初始化脚本、启停脚本和测试。先跑本机测试，再进入公网配置。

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

这里的 OAuth 客户端凭据由你自己的服务生成。Google 是连接 MCP 的那个客户端。实际对接用到的回调由 Gemini 提供，没必要另外去 Google Cloud Console 创建一个用于「用 Google 登录」的应用。[Google Connected Apps OAuth 指南](https://developers.google.com/connected-apps/mcp/oauth)

### 一条 Cloudflare Tunnel 分流两个服务

下面用**本地管理的命名隧道**演示，规则放在本地 `tunnel.yml`。如果你现有那条是用 Dashboard token 启动的远程管理隧道，要在 Dashboard 配置对应路由，或者新建一条本地管理隧道。改本地 YAML 不会覆盖云端配置。

第一次使用时在 PowerShell 里执行下面三条。已有本地管理隧道就沿用现有名称和凭据，只为示例子域名新增记录。

```powershell
cloudflared tunnel login
cloudflared tunnel create windows-mcp
cloudflared tunnel route dns windows-mcp mcp.example.com
```

登录时在浏览器选择自己的域名。把隧道 UUID 和凭据文件路径填入配置，替换 YAML 里的示例域名和两个密钥路径。建议把文件保存在 `$env:USERPROFILE\.cloudflared\tunnel.yml`。如果用现有隧道，把具体的路径规则插在同主机的兜底规则之前，保留别的主机原有路由。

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

路线 B 的发现端点也要转发。Gemini 常用 `/.well-known/oauth-authorization-server` 读取授权、换令牌端点，也可能先走 `/.well-known/oauth-protected-resource/<文件MCP的64位密钥路径>/mcp`。本机审批 `/local` 则不在公网分流里。若只上其中一条路线，删掉另一条对应的 ingress 条目，最后那条 404 要保留。[Cloudflare 配置文件与规则匹配](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/configuration-file/)

```powershell
$cfg = Join-Path $env:USERPROFILE '.cloudflared\tunnel.yml'
cloudflared tunnel --config $cfg ingress validate
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/.well-known/oauth-authorization-server'
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/<AGY密钥路径>/mcp'
cloudflared tunnel --config $cfg ingress rule 'https://mcp.example.com/local'
cloudflared tunnel --config $cfg --protocol http2 run windows-mcp
```

规则命令的最后一项应该匹配 404，第一项应去 8766（部署路线 B 时），第二项替换路径后应去 8765（部署路线 A 时）。最后一行是前台启动命令，等本机服务就绪后再运行。连接失败可直接看终端日志，停的时候按 `Ctrl+C`。

在单独的 PowerShell 窗口，用脚本启动或停止本机服务。下面按所选路线执行对应命令，脚本路径以实际存放位置为准：

```powershell
$scriptDir = [Environment]::GetFolderPath('Desktop')
& (Join-Path $scriptDir 'start-agy-nexus.ps1')
& (Join-Path $scriptDir 'start-win-pc-mcp.ps1')

# 不用时先停专用隧道，再停止所选本机服务。
& (Join-Path $scriptDir 'stop-win-pc-mcp.ps1')
& (Join-Path $scriptDir 'stop-agy-nexus.ps1')
```

要把穿透也并进一键启停，让 Agent 给这四个脚本加一个可选开关，仅管理**脚本自己启动的专用连接器**。共用隧道时单独管理 `cloudflared`，否则停一个 MCP 可能连带把另一条服务停掉。改了 ingress 才要重启该连接器加载 YAML；只改 MCP 的 `config.json`，重启相应的 MCP 服务即可。

### 先自检，再回 Gemini 绑定 OAuth

下面命令以路线 B 为例。先检查本机审批页、HTTPS 发现文档、未认证的 MCP 响应和公网审批隔离。`curl.exe` 避免与 PowerShell 的别名混淆。

```powershell
$origin = 'https://mcp.example.com'
$key = '<文件MCP的64位密钥路径>'
$rpc = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"smoke-test","version":"1"}}}'
curl.exe -fsS --noproxy '*' 'http://127.0.0.1:8766/local'
curl.exe -fsS "$origin/.well-known/oauth-authorization-server"
curl.exe -fsS "$origin/.well-known/oauth-protected-resource/$key/mcp"
$rpc | curl.exe -i "$origin/$key/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' --data-binary '@-'
curl.exe -i "$origin/local"
```

预期是本机审批页和发现文档返回 `200`，未授权的 MCP 请求带 `WWW-Authenticate` 返回 `401`，公网 `/local` 返回 `404`。另外用测试客户端拿到测试令牌后跑一次 `initialize` 和 `tools/list`，核对只有计划中的文件工具。如果响应返回 `Mcp-Session-Id`，后续请求按规范带上它。自检时别把包含密钥路径的响应头贴出去。

1. 在 Gemini 打开 **Add a custom app**，把 `https://mcp.example.com/<文件MCP的64位密钥路径>/mcp` 粘到 **MCP Server URL**。填好后展开 **Additional settings** 或 **Advanced features → Show more**，点 **Copy redirect URI**。有些界面会等端点可达才显示。
2. 打开本机 `config.json`，把复制到的完整 URI 原样写入 `redirect_uri`，保存后从同一配置文件取出 `client_id` 和 `client_secret`。不要删回调的路径、改末尾斜杠，也别拿示例地址代填。
3. 重启 8766 服务读入新配置。如果这次同时新增了入口规则，重启 `cloudflared` 读入 `tunnel.yml`，然后再检查发现地址。沿用已经生效的规则时，保持隧道运行即可。
4. 回到 Gemini，填 **Client ID** 与 **Client Secret**，点 **Next**。浏览器打开等待页后，按链接进入 `127.0.0.1:8766` 上的本机 **Authorize Gemini** 页。输入本机审批口令，点 **Approve**，回到原来的等待页完成回调。Client Secret 只填在 Gemini 的凭据栏。
5. 回到聊天框，输入 `@` 并选择刚绑定的应用。先试「列出桌面测试目录」，再试「在桌面测试目录创建 `成功.txt`，写入 `MCP 已连通`」。浏览器里打开 `http://127.0.0.1:8766/local`，点进待审批单，确认目标路径和内容后点 **Approve**。回到资源管理器确认文件确实出现。顺手再试一次 **Deny**，确认内容没有变化。[Gemini 连接与工具调用说明](https://support.google.com/gemini/answer/17209137?hl=en)

## 四、实操避坑

### 没看到 Connected Apps，或者没有 Copy redirect URI

先看 **Personal Intelligence** 里是否有 **Connected Apps**。再核对个人账号、英文、美国地区和 **History**。浏览器走代理时，可以顺手检查这个环境的出口 IP，避免在另一只浏览器里测速后误以为当前环境也走了同一条线路。**Copy redirect URI** 要先填完整 MCP Server URL 再找，部分界面把它收在附加设置里。

### 隧道连不上，或者 Gemini 说 The MCP server could not be reached

先从 Windows 上测对应的回环端口，再测 HTTPS。隧道显示连接正常但返回 `502`，优先检查服务是否仍在监听、WSL 端口是否能从 Windows 回环访问、对应主机和路径有没有匹配错。公网跳到 HTML 验证页时，去 Cloudflare 查 **Security Events**，核对 WAF、Bot Fight Mode 或 Access 有没有把 Google 的服务端请求拦下来。用专用子域和可控的规则排查，尤其别为了排错把需要保留的 OAuth 或本机审批去掉。

默认传输遇到 UDP/QUIC 阻断时，试上文的 `--protocol http2`。它切的是 `cloudflared` 到 Cloudflare 边缘的链路，仍需要能出站到 TCP `7844`。如果同一台电脑也在用 VPN，切换前后分别看一眼这个链路，能省掉不少猜测。[cloudflared 运行参数](https://developers.cloudflare.com/tunnel/reference/run-parameters/)

### OAuth state is required，或者 OAuth state is too long

前一个错误是服务硬要客户端传 `state`。服务端可以把该参数视为可选，存在时按解码后的原值存储并回传；客户端提供的非空值不能裁剪、重写或拿来当本机表单的 CSRF 令牌。继续校验精确回调、授权码、客户端、资源和有绑定的 PKCE。

后一个错误要同时检查**服务端的单字段长度、整个 HTTP 查询/表单的字节上限和 Web 服务器缓冲区**。我把应用层单字段调到 **16,384 字符**，用带 URL-safe/Base64 符号的长 `state` 做了回调往返测试。Cloudflare 对编码后的整个 URL 另有 **16 KB** 限制，可能在请求到本机之前就拒绝。如果本机完全没有收到这次请求，继续调 Python 的长度上限也影响不到 Cloudflare 边缘。

`/token` 要兼容 `Authorization: Basic …` 和表单中的 `client_id` / `client_secret`，同一次请求只用一种。成功时返回 `token_type: "Bearer"`、`access_token` 和 `expires_in`，有刷新令牌时返回 `refresh_token`。放宽传输长度时，S256 的挑战值和 verifier 仍按 PKCE 规范校验。[Cloudflare URL 限制](https://developers.cloudflare.com/fundamentals/reference/connection-limits/) · [PKCE 规范](https://www.rfc-editor.org/rfc/rfc7636.html)

### 本机口令正确，点 Approve 却显示 Invalid origin

我也以为输错口令了，结果审批页是在校验口令之前就拒了请求。旧表单的 `Referrer-Policy: no-referrer` 让 Chrome 给同源 POST 带上 `Origin: null`。把**本机审批表单**的响应策略改为 `same-origin`，浏览器就会带上 `http://127.0.0.1:8766`。继续拒绝 `null` 和外部来源，CSRF 与口令照常验证。重启后从 Gemini 重新发起授权，先前的待审批单可能已经失效。[Fetch 标准中的 Origin 规则](https://fetch.spec.whatwg.org/#origin-header)

### WSL 上的 agy-nexus-mcp 返回 LEASE_PROJECT_UNRESOLVED

这个错误说明服务没能把会话绑定到一个存在的、具体的项目目录。先看当前服务进程读取的是不是 Windows IDE 真正使用的数据和会话数据库。再看项目记录里的路径格式。比如 `file:///d%3A/Projects/DemoApp` 要先解码盘符，再转换成 WSL 的 `/mnt/d/Projects/DemoApp`。

```bash
wslpath -u 'D:\Projects\DemoApp'
test -d /mnt/d/Projects/DemoApp && realpath /mnt/d/Projects/DemoApp
```

在有对应映射功能的版本中，把 `AGY_WINDOWS_DRIVE_D=/mnt/d` 写进 **WSL 里实际启动 MCP 的进程环境**，按需给其他盘符补映射。若当前上游版本没有这个配置，先用它提供的工作区注册办法，或在本地适配文件 URI 的规范化；校验结果还要落在明确挂载的盘符内。之后用运行服务的同一用户检查目录可访问性，重启 8765，再对同一个真实会话申请 `read_only`。挂整盘根不是有效的租约项目，别把 `/mnt/d` 当作最终工作区。[Microsoft WSL 路径互操作](https://learn.microsoft.com/en-us/windows/dev-environment/wsl-interop)

## 五、用完怎么收尾

- 临时用完就停止专用隧道和对应 MCP，确认监听端口关闭。共享隧道优先停自己的本机服务，其他业务仍可用。
- 定期翻一下本机审计日志，对照哪些请求只是排队、哪些批准执行、实际改了哪些文件。不再需要某个目录时，从白名单里移除。
- 完整密钥路径、OAuth Client Secret、审批口令和隧道凭据都只在自己的机器和需要它的界面里使用。分享截图前检查地址栏、终端和请求头。如果已经泄露，轮换对应凭据，撤销旧令牌或租约，再重新绑定。
