---
title: 用 Telegram 远程指挥云服务器 AI，打通 Obsidian WebDAV 手机秒同步笔记
date: 2026-12-17
summary: 在 Linux 云服务器用 Telegram Bot 桥接本地 agy CLI，打通 Obsidian WebDAV 同步，手机发图发消息即可自动整理笔记。
tags: [AI, 教程, 工具]
draft: false
cover: ./cover.jpg
coverAlt: 欢呼着宣告任务完成的紫发星芒猫耳 Gemini 角色插画
---

平时出门在外，我有两件特别挠头的小事。第一件是人不在电脑前，想看一眼云服务器跑得正不正常、改两行脚本，或者扔张报错截图让 AI 帮我排个错，掏出手机在巴掌大的屏幕里敲 SSH 实在折磨；第二件是上课拍了一堆黑板和 PPT、或者路上刷到一篇好资料，总想着「回宿舍再整理进 Obsidian」，结果十次有九次就永远躺在相册里吃灰了。

此前我已经在云服务器上搭好了自建 Obsidian WebDAV 同步，用来替代官方的 Obsidian Sync。顺着这个底座往前再推一步，一个很自然的想法冒了出来：**既然我的笔记库本来就明文躺在云服务器硬盘上，为什么不直接在服务器里放一个 Telegram Bot 桥接本地 AI CLI（`agy`），让我在手机上发条消息或甩一组照片，AI 直接在服务器上干活、整理成规范 Markdown 写进笔记库，电脑和手机点一下同步就能看到？**

整套方案在一台 Oracle Cloud ARM64（`aarch64`、Ubuntu 24.04.4 LTS、Python 3.12）上已经稳定跑通。本文把这套系统的架构选型、工程细节、最棘手的 Linux 双向权限坑，以及用 `AGENTS.md` 给 AI 立规矩的实战经验完整复盘一遍。

## 一、先看全链路：手机一句话怎么变成电脑上的 Obsidian 笔记

整套闭环里**不需要给 Bot 开放任何公网入站端口**，也不需要买 Obsidian Sync 会员，所有组件各司其职：

```text
  手机 / 电脑 Telegram（私聊或超级群组 Topics）
             │
             │  Long Polling（仅出站 HTTPS，零公网入站端口）
             ▼
  云服务器 · agy-tg-bot.service（ubuntu 用户 / aiogram 3 + SQLite）
             │  · AllowlistMiddleware 白名单拦截
             │  · 图片/相册 1.2s 防抖聚合 → <cwd>/.tg_uploads/
             │  · 按需拉起子进程：agy -p "..." --output-format stream-json
             ▼
  本机 AI CLI · Google Antigravity CLI（agy）
             │  · 读图 / 读库内 AGENTS.md / 读写 Markdown
             │  · 需入库图片从 .tg_uploads/ 复制到可见 attachments/
             ▼
  共享笔记目录 · /srv/webdav/obsidian/学习笔记（g+s + POSIX 默认 ACL）
             ▲
             │  同组读写、other 零权限隔离
             │
  云服务器 · obsidian-webdav.service（obsidian-webdav 用户 / rclone）
             │  仅监听 127.0.0.1:18080 + bcrypt htpasswd 认证
             ▼
  Cloudflare Tunnel（复用现有隧道，按路径 /dav 转发，零额外端口）
             ▼
  Windows & Android Obsidian · Remotely Save 插件（点一下同步即见）
```

实际用起来的手感非常爽：下课随手拍 8 张分析化学的课件和笔记，一口气甩进 Telegram 里的「学习笔记」话题，补一句「帮我整理成新笔记，题目你自己想」；十几秒后 Bot 把新路径和摘要发回来，我回到电脑前点一下 Remotely Save 同步，一篇带 YAML 属性、分节清晰、LaTeX 公式排得整整齐齐的笔记就已经躺在 `Inbox/` 里了。而在另一个叫 `workspace` 的话题里，同一个 Bot 还能直接进项目目录帮我改代码、跑单元测试，甚至自己给自己升级功能。

![Telegram 超级群组双话题实机截图：左侧「学习笔记」话题接收 8 张照片自动生成分析化学笔记，右侧「workspace」话题完成代码修改与 21 项单测并展示命令菜单与 Token 统计](./tg-topics-showcase.jpg)

## 二、Telegram Bot 桥接本机 `agy` CLI：轻、稳、好指挥

### 1. 为什么选 Long Polling + 按需拉起 `agy`

给 Telegram Bot 选接入方式时，Webhook 看起来更「教科书」，但在个人云服务器上反而多了一堆累赘：你得为它配公网入口、反代路径、HTTPS 证书和签名校验。换用 **Long Polling（长轮询）** 之后，服务器只做主动出站请求，防火墙上一个入站端口都不用开。

技术栈我选了非常轻的组合：Python 3.12 + `aiogram 3` + `python-dotenv` + 本地 SQLite（`data/state.db`），再注册成系统级 `systemd` 服务 `agy-tg-bot.service`（`Restart=always`）。

空闲时整个 Python 进程安安静静阻塞在内核 `epoll` 里，CPU 几乎是 0%，常驻内存也就 40～60 MB（有活跃会话缓存时也才百兆出头）。重头戏 Google Antigravity CLI（`agy` v1.5.23）**绝不常驻后台**，只在收到白名单消息时作为子进程按需拉起，任务跑完立即退出回收。

### 2. 用 `stream-json` 接管流式输出与多轮续聊

要让命令行 AI 变成顺手的聊天机器人，核心是走非交互流式协议，而不是干等进程退出后再吐一大坨纯文本：

```bash
# 首轮对话：开启非交互流式 NDJSON 输出
agy -p "<用户指令>" --output-format stream-json --dangerously-skip-permissions --mode auto

# 后续对话：携带上一轮保存的 conversation_id 实现多轮续聊
agy -p "<追问指令>" --resume "<conversation_id>" --output-format stream-json ...
```

`agy` 的 stdout 会逐行吐出结构化 NDJSON 事件，主要有三类：

- **`init`**：会话建立瞬间给出本轮 `conversation_id` 与当前生效的 `permission_mode`；Bot 立刻把 `conversation_id` 落库，下一轮自动带 `--resume`，上下文自然就接上了。
- **`step_update`**：包含两类动态——一类是 `tool`（AI 正在调用什么工具、传了什么参数，比如 `read_file`、`write_file` 或执行命令），另一类是 `agent_response` 里的逐段 `text_delta`。
- **`result`**：整轮收尾事件，汇总最终回答、耗时以及 Token 消耗统计。

把这套事件流接进 Telegram 时，我顺手做了几处特别提升体感的打磨：

- **1.8 秒节流进度条**：收到消息先秒回一条 `⏳ 正在执行...` 占位消息，随后在读取 NDJSON 流时每隔约 1.8 秒编辑刷新一次，把当前正在调用的工具名和已生成的文字预览推出来；同时妥善吃掉 `MessageNotModified` 异常，并针对 Telegram 的 Flood Wait 做限流退避，避免疯狂刷屏触发风控。
- **16 MiB 单行缓冲**：Python `asyncio` 子进程管道默认的单行读缓冲只有 64 KiB，一旦 `agy` 在某个 `step_update` 里吐出一段很长的代码或大文件内容，`readline()` 会直接抛出 `LimitOverrunError` 崩掉。把子进程 stdout 缓冲直接拉到 `16 * 1024 * 1024`（16 MiB）后彻底安稳。
- **超长回复防截断 + 自动补代码围栏**：Telegram 单条消息有 4096 字符硬上限。回复超过 3800 字符时，Bot 一方面会按段落切分发送（并且追踪未闭合的 ```` ``` ```` 代码围栏，跨段自动在段尾补闭合、段首重开语言标签，防止 Markdown 炸版），另一方面直接把完整正文导出成 `.md` 文件附件一起发回来，方便保存或转发；末尾还会统一附带模式、本轮真实耗时、本轮 `in/out` Token 与当前话题累计 `total`。
- **独立进程组 `/stop` 防孤儿进程**：拉起 `agy` 子进程时务必带上 `start_new_session=True`，让它独立占一个进程组（PGID）。万一 AI 跑偏了或者陷入死循环，发一条 `/stop` 直接用 `os.killpg` 给整组进程发 `SIGTERM`，等 3 秒还没退干净就补 `SIGKILL`，不会把孙子进程留在服务器上偷吃 CPU。

### 3. 安全白名单、多话题隔离与三档权限模式

把一台带完整 Shell 能力的本地 AI 挂到聊天软件上，安全底线必须焊死在最外层。我在 `aiogram` Dispatcher 最外层挂了一个 `AllowlistMiddleware`，只放行 `.env` 里写死的个人 Telegram User ID（例如 `ALLOWED_USER_IDS=123456789`）；任何陌生人的私聊、拉群或回调按钮，一律静默丢弃不回半个字，只在服务端留一条告警日志。

日常用法上，SQLite 按 `(chat_id, message_thread_id or 0)` 作为主键来隔离状态，天然同时兼容两种形态：

- **私聊 Bot**：`thread_id` 为 `0`，随时随地当全局助手用。
- **私人超级群组开启 Topics（最推荐）**：一话题一项目！比如上面截图里，「学习笔记」话题的默认工作目录锁在 `/srv/webdav/obsidian/学习笔记`，「workspace」话题锁在代码目录，两边互不干扰，各自维护独立的 `cwd`、`conversation_id`、权限模式、模型、思考强度以及话题累计 Token。用 `/cd` 切目录时还会自动清空当前 `conversation_id`，彻底杜绝切完项目还把上个仓库的上下文带过去的尴尬。

Bot 启动时会通过 `set_my_commands` 自动注册 14 个斜杠命令菜单，常用的包括：

| 命令 | 作用说明 |
| :--- | :--- |
| `/mode [turbo\|edit\|safe]` | 切换权限档位：`turbo`（`--dangerously-skip-permissions --mode auto`）、`edit`（`--mode accept-edits`）、`safe`（`--sandbox --mode plan`） |
| `/cd` / `/ls` | 切换或查看当前话题绑定的工作目录（`/cd` 自动重置会话） |
| `/new` / `/resume` / `/stop` | 开新会话、切回历史会话、或强杀当前正在跑的进程组 |
| `/models` / `/model` / `/effort` | 查看可用模型、切换模型与思考强度 |
| `/status` / `/usage` / `/get` | 看当前路由状态与累计 Token、查额度、或用 `/get <路径>` 把服务器文件/图片反向传回 Telegram |

> **Ubuntu 24.04 的一个真实小坑**：Ubuntu 24.04 默认启用了 AppArmor 对非特权 `userns`（用户命名空间）的限制，导致 `agy` 在使用 `--mode auto` 时会在 stderr 里吐一段沙箱警告。实测在 `turbo` 档位下配合 `--dangerously-skip-permissions` 依然可以正常以 `always-proceed` 执行各类文件与终端工具，不必为了消这段 stderr 去全局关掉系统 AppArmor。

### 4. 图片、多图相册与文件的双向闭环

手机端最爽的场景莫过于「拍完照直接扔给 AI」。在 Telegram 里，如果你一次选中 8 张照片发出去，API 并不是打包成一个对象推送，而是会在几百毫秒内连续触发 8 次独立消息，它们共用同一个 `media_group_id`。

如果不做聚合，Bot 就会一秒内拉起 8 个 `agy` 进程互相踩踏。我的做法是：

1. **相册 1.2 秒防抖聚合**：收到带 `media_group_id` 的图片时，先取最高清原图下载到当前工作目录下的 `<cwd>/.tg_uploads/`，然后重置一个 1.2 秒定时器；等整组相册收齐后合并成一次任务交给 `agy`。
2. **有字直跑，无字暂存**：发图或发 PDF 时如果附带了说明文字，Bot 会自动拼接提示词指示 `agy` 先调用 `read_file` 看完这批文件再按要求处理；如果只丢了图没打字，Bot 会先暂存文件并回一个带 Inline Button **「🔍 直接分析刚发的文件」** 的消息——可以直接点按钮，也可以紧接着补发一条文字指令，Bot 会自动把刚暂存的文件路径带进下一轮提示词。
3. **反向回传**：服务器上生成的图表、日志或导出文件，在聊天框里敲一句 `/get <相对路径>` 就能直接发回 Telegram。

## 三、打通自建 Obsidian WebDAV：解决双向权限隔离

### 1. 原有的零端口同步底座

Obsidian 的同步我一直用的都是开源免费组合：**Windows 和 Android 端安装 Remotely Save 插件**（注意这里不能开 E2EE 端到端加密，否则服务器上存的全是密文块，AI 根本读不懂，必须明文存储 `.md`），协议选 WebDAV。

服务端直接复用本机已有的 `rclone` 跑一个轻量 `obsidian-webdav.service`：

- 使用专用低权限系统用户 `obsidian-webdav` 运行；
- 仅监听本机回环地址 `127.0.0.1:18080`，配合 `bcrypt` 加密的 `htpasswd` 账号密码认证；
- 笔记数据目录放在 `/srv/webdav/obsidian/学习笔记`；
- 公网 HTTPS 直接复用这台服务器上原本就在跑的 **Cloudflare Tunnel**，新增一条路径路由把 `https://dav.example.com/dav`（或现有域名下的 `/dav` 路径）转发到 `127.0.0.1:18080`，既和原有站点共存，又不用在防火墙上暴露任何额外端口。

### 2. 最棘手的踩坑：为什么两个服务一碰面就权限打架？

架构图画起来只有一条箭头，但真让 Bot 切进 `/srv/webdav/obsidian/学习笔记` 干活时，迎头就是一盆冷水：`Permission denied`。

原因很清楚：`obsidian-webdav.service` 为了安全，默认以专用用户 `obsidian-webdav` 加上 `UMask=0077` 运行，整个仓库目录权限是 `0700`；而 `agy-tg-bot.service` 是以 `ubuntu` 用户运行的，连目录门都进不去。

这里千万不要图省事直接来一把 `chmod -R 777` 让整个笔记库对 `other` 裸奔——而且哪怕你只把现有文件 `chmod` 一遍，过两天照样会撞上更隐蔽的**双向新建文件权限死锁**：

1. **手机/电脑同步上来的新笔记，AI 读不到**：因为 `rclone` 的 `UMask=0077`，新建文件默认权限是 `600`，`ubuntu` 用户照样无权读写；
2. **AI 新建的笔记，客户端改完同步回服务器时报错**：因为 `agy` 是以 `ubuntu:ubuntu` 建的文件，客户端修改后通过 Remotely Save 推回服务器时，`obsidian-webdav` 用户没权限覆盖或删除它。

### 3. 优雅解法：同组 + `UMask=0007` + `setgid` + POSIX 默认 ACL

正确的姿势是**始终保持 `other` 零权限**，让 `ubuntu` 和 `obsidian-webdav` 通过共享用户组 + 目录继承 + 默认 ACL 实现彻底的双向读写删：

```bash
# 1. 动手前先备份原有 systemd unit 文件
sudo cp /etc/systemd/system/obsidian-webdav.service /etc/systemd/system/obsidian-webdav.service.bak

# 2. 安装 acl 工具，并把运行 Bot 的 ubuntu 用户加入 obsidian-webdav 组
sudo apt-get update && sudo apt-get install -y acl
sudo usermod -aG obsidian-webdav ubuntu
```

接着编辑 `/etc/systemd/system/obsidian-webdav.service`，把原本的 `UMask=0077` 改成 `UMask=0007`（只对同组开放读写，对 `other` 依然是完全不可见的 `0`）：

```ini
[Service]
User=obsidian-webdav
Group=obsidian-webdav
UMask=0007
```

然后给整个 WebDAV 数据根目录补上组读写、`setgid`（`g+s`，保证今后无论谁在里面新建文件或子目录，所属组都自动继承为 `obsidian-webdav`），以及 POSIX 访问 ACL 与默认 ACL（确保所有**未来新建的文件和子目录**都会自动带上 `group:obsidian-webdav:rwx` 且 `other::---`）：

```bash
# 3. 递归开启组读写与 setgid 位
sudo chgrp -R obsidian-webdav /srv/webdav/obsidian
sudo chmod -R g+rwX /srv/webdav/obsidian
sudo find /srv/webdav/obsidian -type d -exec chmod g+s {} +

# 4. 设置当前 ACL 与默认继承 ACL（大 X 表示只给目录和原有可执行文件加 x）
sudo setfacl -R -m g:obsidian-webdav:rwX,o::--- /srv/webdav/obsidian
sudo setfacl -R -d -m g:obsidian-webdav:rwX,o::--- /srv/webdav/obsidian

# 5. 重载并重启两个服务（让 ubuntu 进程重新拿到新加入的附加组）
sudo systemctl daemon-reload
sudo systemctl restart obsidian-webdav agy-tg-bot
```

改完千万别急着拿正式笔记库当小白鼠：我先在 `/srv/webdav/obsidian/` 下面临时建了一个测试目录，分别以 `obsidian-webdav` 和 `ubuntu` 两个身份互相创建、修改、覆盖、删除文件，确认双向全通且 `other` 权限始终是 `---`，再把正式库接进 Bot。

跑完以后在终端里看两个服务的常驻状态与 ACL 输出，非常清爽：

![SSH 终端查看 agy-tg-bot 与 obsidian-webdav 服务运行状态及 /srv/webdav/obsidian 的 POSIX ACL 与 setgid 权限验证截图](./server-systemd-acl.png)

可以看到 `obsidian-webdav.service` 常驻只占了 **11.8 MB** 内存，`/srv/webdav/obsidian` 清晰带着 `# flags: -s-`、`default:group:obsidian-webdav:rwx` 以及 `default:other::---`，既安全又省心。

## 四、用 `AGENTS.md` 给 AI 立规矩：新建、改旧、插图不翻车

权限打通之后，AI 已经拥有了对整个 Obsidian 仓库的读写能力——但如果什么都不交代，让它自由发挥，很快就会把你精心整理的笔记库搞得风格乱七八糟：文件名带非法冒号导致 Windows 同步失败、把你原来的重点覆盖掉、或者把图片留在隐藏目录里导致手机死活刷不出来。

我的做法是在 Obsidian 正式仓库的根目录直接放一份 `AGENTS.md`。这样做有个特别舒服的副作用：**这份规则文件本身也会跟着 Remotely Save 同步到电脑和手机的 Obsidian 里**，哪天觉得 AI 的整理格式不合胃口，直接在 Obsidian 里像改普通笔记一样改两句 `AGENTS.md`、点一下同步，下一次发消息立刻生效。

我的 `AGENTS.md` 核心主要立了四条硬规矩：

```markdown
# Obsidian 笔记库协作规范

## 1. 新建笔记
- 除非我明确指定目录，否则一律新建在 `Inbox/` 下。
- 顶部附带标准 YAML Frontmatter（`title`、`date`、`tags`），正文使用 Obsidian 兼容的 LaTeX（`$...$` / `$$...$$`）与双链 `[[...]]`。
- 文件名禁止出现 `\ / : * ? " < > |` 等 Windows/Android 非法字符（中英文冒号统一用 `-` 或中文全角替代）。

## 2. 修改已有笔记
- 修改前必须先调用 `read_file` 通读全文，优先做局部增量补充或修订，完整保留原有内容与结构。
- 未经我明确指令，严禁删除或重命名仓库内已有笔记。

## 3. 图片入库规范（避坑关键）
- Bot 暂存图片的 `.tg_uploads/` 是点开头的隐藏目录，Remotely Save 默认不会同步！
- 若我要求将图片嵌入笔记，必须先把图片复制到仓库可见的 `attachments/` 目录（按语义重命名），再在正文用 `![[文件名.jpg]]` 引用；若我明确说「不用放图片」，则只提炼文字与公式。

## 4. 每次操作完汇报
- 完成后在回复里简要列出：操作类型（新建/修改）、笔记路径、以及核心内容摘要。
```

第三条**隐藏目录图片坑**一定要重点划出来：Telegram Bot 为了不污染项目根目录，默认把收到的图片放进 `.tg_uploads/`；但在 Obsidian + Remotely Save 的默认配置里，以 `.` 开头的隐藏文件夹是不会被同步的。如果 AI 直接在笔记里写 `![](.tg_uploads/xxx.jpg)`，当时在服务器上看着没毛病，同步到电脑和手机上全都会裂图。把这条规矩写死进 `AGENTS.md` 后，只要需要配图，AI 就会老老实实把图拷到 `attachments/` 并用 Obsidian 原生的 `![[...]]` 语法嵌入，双端同步秒出图。

最后再分享一个**防同步冲突的日常小习惯**：因为 Remotely Save 不是像 Google Docs 那样的字符级实时协同，如果我刚刚在电脑上改过某篇旧笔记、还没点同步，紧接着又在手机 Telegram 里让 AI 去改同一篇，两边就容易撞出冲突副本。养成一个顺手动作就行——**让 AI 改旧笔记前先点一下同步推上服务器；AI 回复改完后，再点一下同步拉回本地**。新建 `Inbox/` 笔记则完全没有这个顾虑，随时发、随时拉。

下面就是文章开头那 8 张分析化学照片，经 Telegram 发给 AI 后，在电脑端 Obsidian 点一下同步直接打开的最终成品——左侧能同时看到 `Inbox/` 里刚落盘的新笔记和根目录下的 `AGENTS` 规则文件，右侧的笔记属性标签和正文层级一目了然：

![电脑端 Obsidian 点完 Remotely Save 同步后打开由 AI 自动生成的分析化学笔记，左侧可见 Inbox 与 AGENTS 规则文件，右下角显示同步成功](./obsidian-synced-note.jpg)

## 五、折腾完之后的真实体感

这套「Telegram + 本机 `agy` CLI + 自建 WebDAV + `AGENTS.md`」跑顺之后，手机在我手里的定位彻底变了：它不再只是一个只能刷信息的消费终端，而是随时能调动一台带完整 Linux 环境、AI Agent 和个人知识库的远程入口。

现在我每天最高频的三个用法是：

1. **拍完照秒变结构化复习笔记**：上课拍的板书、PPT 或错题，一口气发进「学习笔记」话题，十几秒就能把公式、修约规则、例题整理成规范 Markdown 放进 `Inbox/`，回寝室打开电脑已经躺在那儿了；
2. **随手丢链接做资料拆解**：刷到一篇好文章或开源项目，顺手把链接丢给 Bot，让它提炼要点、记好出处并挂上双链归档；
3. **出门轻量远程运维与改码**：切到 `workspace` 话题，查服务日志、改个小配置、让 AI 跑完单测再把结果汇报给我，全程不用在手机上搓一行 SSH。

没有花哨的前端界面，也没有按月续费的云同步账单——一台低配 ARM64 云服务器、两个加起来只吃几十兆内存的 `systemd` 服务，加上一份放在笔记库里的 `AGENTS.md`，就已经把移动端随手记录、AI 自动加工和全平台本地优先知识库稳稳地串成了一条线。
