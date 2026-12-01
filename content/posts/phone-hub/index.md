---
title: 做了一套轻量Windows × Android手机互通
date: 2026-12-02
summary: 为解决 OPPO 互联强开 IPv4 转发与 Clash TUN 的底层冲突，写了一套纯用户态轻量手机互通：双无线模式、相册互传、验证码弹窗与截图一体。
tags: [工具, 项目]
draft: false
cover: ./phonehub-ui.jpg
coverAlt: 手机互通（PhoneHub）Windows 桌面端相册与文件浏览界面
---

日常在电脑和手机之间切换时，最常用到的功能其实很明确：剪贴板互通、快速把照片或文件在两端互传，以及在电脑屏幕上顺手看一眼短信验证码和消息提醒。

之前在 Windows 上一直用 **OPPO 互联（O+Connect）**，体验本身还不错，但它和 **Clash Verge（mihomo）的 TUN 模式**存在严重的底层冲突——两者同时开启时，网络会频繁超时、CPU 占用飙升，甚至连鼠标移动都会出现明显卡顿。

定位清楚原因并停用 OPPO 互联后，我按照「**纯用户态、不改系统路由、不碰 IPv4 转发、不建虚拟网卡**」的原则，自己写了一套轻量替代品：**手机互通（PhoneHub）**。项目已经开源在 [GitHub 仓库（NorthenCedar/phone-hub）](https://github.com/NorthenCedar/phone-hub)，下面记录一下问题根因、整体设计和几个关键实现细节。

![手机互通（PhoneHub）Windows 桌面端相册与文件互传界面](./phonehub-ui.jpg)

## 一、冲突根因：OPPO 互联为什么会影响 Clash TUN

最初遇到断网和卡顿，我还以为是代理节点或局域网不稳定。后来排查系统日志和网络接口状态才发现，问题出在底层转发策略的冲突上：

1. OPPO 互联的后台进程 `devicespace.exe` 会每隔几秒调用一次 Win32 `SetIpInterfaceEntry`，把机器上几乎所有网卡的 **IPv4 Forwarding（IP 转发）** 强制打开；
2. Clash Verge（mihomo）开启 TUN 模式时，系统会存在一条默认路由 `0.0.0.0/0 → 198.18.0.2`（指向 mihomo TUN）；
3. 一旦物理网卡同时开启了 IPv4 转发，mihomo 自身发出的出站连接就会被 Windows 重新转发回 TUN，触发回环检测并持续输出 `reject loopback connection`。结果就是全网（包括直连流量）超时、mihomo CPU 满载、日志迅速膨胀，桌面交互也跟着掉帧。

彻底禁用 OPPO 互联服务及其虚拟网卡 `vgate0` 后，网络立刻恢复正常。为了后续长期稳定使用，我在新工具的 `NetworkPolicy.ps1` 里加了一层**只读网络体检守护**：启动和运行期间会持续核验物理网卡的 IPv4 转发状态，只放行经过特征核验的 `Mihomo` TUN 例外（同时匹配 `Meta Tunnel` 描述、`wintun.sys` 驱动、`198.18.0.1/30` 地址和 `0.0.0.0/0 → 198.18.0.2` 路由），绝不主动修改系统网络配置。

## 二、双模式无线连接：随网络自动切换

日常使用主要分两种场景：在宿舍或家里连同一个路由器 Wi-Fi，或者出门在外拿手机流量开热点。手机互通把这两种链路都接了进来，电脑切换网络时托盘会自动识别并切换。

![手机互通（PhoneHub）应用图标：深墨圆角底色上的显示器、手机与绿色无限符号](./phonehub-icon.png)

### 1. 同 Wi-Fi 无线调试（手机免装 App）

电脑和手机在同一局域网下时，手机端不需要安装任何软件：

- 剪贴板同步基于开源的 `scrcpy` 无窗口模式，文件、相册与通知读取则走独立端口的隔离 ADB（`127.0.0.1:5038`），避免与 Android Studio 或其他调试工具默认的 `5037` 端口冲突；
- Android 无线调试的端口会动态变化，常规 mDNS 发现方式在存在 Clash TUN 或 VMware 虚拟网卡时，很容易被虚拟网卡截走组播包，导致重连偏慢。

为此我在 `PhoneMdnsBrowser.cs` 里直接通过 P/Invoke 调用 Win32 `dnsapi.dll` 的 `DnsServiceBrowse`，把 `InterfaceIndex` 明确绑定到物理 WLAN 网卡，只解析真实无线接口上的 `PTR` / `SRV` / `A` 记录，稳定提取 `adb-<序列号>-*` 的端点；同时将最近一次可用的地址缓存在本地，下次重连优先做快速 TCP 探活，进一步缩短连接耗时。

### 2. 手机热点模式（极简控制面板 + TLS 1.3）

在手机开移动数据热点给电脑联网时，改由配套的自研 Android 组件接管：

- **控制面板 App**（包名 `io.northcedar.phonehub`）：基于原生 Android SDK 编写，界面采用纸白与墨绿配色，支持随系统切换浅色与深色模式，只保留连接状态卡片、「启用同步」开关和「重新连接」按钮；
- **热点后台服务端**（`PhoneHubHotspot.dex`）：负责热点下的剪贴板、相册、文件上传和通知通道。

通信安全方面，电脑与手机之间走 **TLS 1.3** 加密连接，握手阶段使用 `CryptographicOperations.FixedTimeEquals` 做 **32 字节证书 SHA-256 指纹固定**，再叠加 **32 字节会话 Token** 与随机 Challenge 双向校验；手机端控制面板与后台组件之间同样使用 EC 公钥校验身份。

首次使用时，保持电脑连着手机热点并插一次 USB，执行 `./windows/Test-PhoneHotspot.ps1 -Mode Setup` 即可自动安装 APK、生成 1 年期自签名证书与随机 Token 并完成配对。看到 `PhonePanelPaired=True` 后就可以拔掉数据线，之后出门直接开热点即可加密同步。

## 三、核心功能：覆盖高频跨设备操作

### 1. 双向剪贴板同步

无论处于同 Wi-Fi 无线调试、USB 还是手机热点模式，手机与电脑复制文本后都可以双向自动同步，不需要再借助聊天软件反复转发。

### 2. WebView2 相册与文件互传

桌面主窗口采用系统自带的 **WebView2** 承载纯原生 HTML + CSS + JS 前端，无额外打包体积，视觉上延续了纸白墨绿与 Windows 亚克力毛玻璃效果：

- **手机端缩略图加速**：为了避免浏览网格视图时直接拉取原图拖慢速度，手机端配套了一个轻量的双线程 Java 组件 `PhoneThumbnails.dex`，本地调用 `BitmapFactory` 的 `inSampleSize` 降采样，生成 **240×180 JPEG 缩略图**（单张上限 96 KB）批量返回给电脑；
- **流畅浏览与多选操作**：前端使用虚拟滚动渲染长列表，支持列表 / 网格视图切换、`Ctrl+F` 即时搜索、单击预览、`Ctrl+C` 直接复制图像到剪贴板，以及 `Ctrl` / `Shift` / `Ctrl+A` 多选后一键批量保存到电脑；
- **电脑传文件到手机**：支持点击工具栏按钮或直接从资源管理器拖入窗口上传。上传完成后会自动将手机端文件的修改时间刷新为当前传输时刻，并触发 Android 媒体库扫描，打开手机相册或文件管理就能立刻在最前面找到。

### 3. 手机消息与验证码弹窗

手机收到新通知时，电脑右下角会弹出纸白底 + 墨绿点缀的**非抢焦弹窗**（`ShowNoActivate`），阅读消息时不会打断当前窗口的打字或操作焦点：

- 默认显示 **3 秒自动消失**，鼠标悬停时暂停计时，移开后重新计时 3 秒；点击 `×` 或右键可立即关闭；
- 内置 `PhoneNotificationParser.cs` 自动识别短信验证码（同时兼容部分通知自带的快捷复制动作），提供一键「复制验证码」按钮；微信、QQ 与企业微信提供「复制消息」，其余通知仅作轻量展示，并过滤掉常见系统杂项通知；
- 托盘右键菜单内附带纯内存的 **「最近消息」抽屉**，最多保留 15 条，不落盘，退出程序即自动清空。

### 4. 原生桌面快捷截图

常驻托盘后顺手集成了一个轻量的原生截图工具，默认通过 `Ctrl+Alt+A` 唤起：

- **与 QQ 快捷键自动错峰**：底层键盘钩子触发前会检查当前会话是否运行着 `QQ.exe`，QQ 在线时自动让位，不抢占原有快捷键习惯；
- **低延迟渲染与精准吸附**：进入截屏时预先生成亮面与暗面两张渲染表面，拖拽选区可稳定保持在 **< 1ms/帧**；窗口自动吸附会主动过滤 Win11 的透明系统层和 DWM 隐藏窗口（`cloaked`、`WS_EX_TRANSPARENT`、零透明度分层窗口、`Progman` / `WorkerW` 等），并以 DWM 真实边框作为吸附范围，无吸附区域时默认全屏；
- **常用标注齐全**：支持 0–96px 圆角调节、导出阴影开关、画笔、可再次点击编辑的文字、马赛克、二次裁剪与 `Ctrl+Z` 撤销，按 `Enter` 写入剪贴板，`Ctrl+S` 保存 PNG。

## 四、面向「轻量、秒开」的几项优化

Windows 端基于 **PowerShell 7 + C# 混合架构** 实现。为了避免每次启动都触发 Roslyn 现场编译带来的耗时与内存开销，专门做了三处收口优化：

1. **SHA-256 预编译 DLL 本地缓存（`PhoneHubCache.ps1`）**：将 PowerShell 版本、CPU 架构与所有 `.cs` 源文件的 SHA-256 组合生成 16 位哈希指纹，首次运行编译为本地 DLL 缓存并自动清理旧版；后续启动直接 `Add-Type -Path` 加载已编译程序集，显著降低冷启动时间与内存占用；
2. **原生启动器 `手机互通.exe` 命名事件秒唤**：双击桌面图标时，极轻的 C# 原生启动器会先检查互斥体 `Local\LanLink.PhoneClipboard.Tray`；若托盘已在后台运行，直接触发命名事件 `Local\LanLink.PhoneHub.Open` 唤醒隐藏常驻的 WebView2 窗口并立刻退出，无需重复冷启动 PowerShell；
3. **零 WMI 会话状态快路径（`session.json`）**：将活跃会话状态、PID、对端地址与选择器原子写入本地 `session.json`，绕开耗时的 WMI 进程查询，让状态检测和断线重连响应更干脆。

## 五、开源仓库与快速开始

项目源码及预构建的 `手机互通.exe`、`PhoneHubHotspot.dex`、`PhoneThumbnails.dex`、`PhoneHubCompanion.apk` 均已上传至 GitHub：

- [GitHub 仓库（NorthenCedar/phone-hub）](https://github.com/NorthenCedar/phone-hub)

### 环境要求

- **系统**：Windows 11 + PowerShell 7（`pwsh`）+ Android 12+（API 31+）；
- **外部工具**（未内置于仓库，自行准备后通过参数或默认路径指定）：
  - [scrcpy](https://github.com/Genymobile/scrcpy)
  - [Android Platform Tools (`adb`)](https://developer.android.com/tools/releases/platform-tools)

### 常用命令示例

```powershell
# 注册开始菜单与桌面快捷方式
& ./windows/launcher/Register-PhoneHub.ps1

# 首次 USB 一键部署与配对手机热点模式
& ./windows/Test-PhoneHotspot.ps1 -Mode Setup

# 运行网络策略单元测试与 TUN 体检
& ./tests/Test-NetworkPolicy.ps1
& ./tests/Test-PhoneWirelessNetwork.ps1
& ./windows/Health.ps1 -Stage P1-file -TunProbe
```

整套工具跑顺之后，在保持 Clash TUN 正常开启的前提下，剪贴板同步、相册文件互传、验证码提醒和快捷截图都收拢到了一个安静轻便的托盘入口里。如果你也在 Windows 上遇到过类似的网络冲突，欢迎参考仓库里的实现，或在评论区交流使用和适配经验。
