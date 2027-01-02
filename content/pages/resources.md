---
# 资源页内容（站点内容层；主题不持有正文）。
# 可在本地「写作台」或云端写作台直接增删分类与资源条目：
#   · 名称 name（必填）/ 链接 href（必填）/ 一句话简介 summary（必填）
#   · 可选：角标 badge、按钮文案 cta、提取码 code、详细说明 detail、封面 cover、配图 images、标签 tags
# ★ 大体积安装包与小说建议放到独立域名/Cloudflare R2（r2.dev）、GitHub Releases 或网盘，不要挂在博客主域名下，
#   这里填写外链地址与提取码（code），不要直接提交大文件进博客仓库。
title: 资源
intro: 自用与私藏的网络加速、效率工具、修图剪辑、AI 应用、动漫小说与宝藏网站。
groups:
  - title: 网络代理与加速
    note: 手机端新手推荐先从免配置应用上手，进阶再自行搭建节点配合客户端使用；附网速与 IP 检测站。
    items:
      - name: 旋风加速器
        href: https://www.23420154.com/M2EVSLS
        summary: 新手首选手机网络加速器，每天提供免费时长，无需额外配置点开即用。
        detail: 适合刚入门先解决基础外网访问，再慢慢折腾其他工具。可直接点击上方按钮通过该链接下载，或直接拉取我整理好的纯净安装包：[下载旋风加速器 Android APK（19.5 MB）](https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/xuanfeng-accelerator.apk)。
        badge: Android · 新手首选
        cta: 前往下载
        tags: [新手友好, 免配置, Android]
      - name: FlClash
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/FlClash.apk
        summary: 界面简洁干净的跨平台代理客户端，支持 Clash.Meta 内核，需自备节点。
        detail: 界面清爽无广告，适合手机端日常使用；需要自己准备节点。如果想学习自己搭建节点，可以看这份教程：[自建节点视频教程（YouTube）](https://m.youtube.com/watch?v=chcFg878840&pp=0gcJCSQMAYcqIYzv)（需先开启网络加速，小白建议先用上一项的旋风加速器）。更多平台版本见 [GitHub Releases](https://github.com/chen08209/FlClash/releases)。
        badge: Android · 开源
        cta: 下载 APK
        tags: [代理, Clash, 开源]
      - name: Clash Verge Rev
        href: https://github.com/clash-verge-rev/clash-verge-rev/releases
        summary: 桌面端主流 Clash 图形客户端，支持 Mihomo 内核与 TUN 虚拟网卡，需自备节点。
        detail: 支持 Windows / macOS / Linux，规则分流与界面交互都很成熟。不会从 GitHub 下载或拉取较慢，可配合「实用工具&网站」里的 [gh-proxy](https://gh-proxy.com/) 加速；想自己搭节点可参考 [自建节点视频教程（YouTube）](https://m.youtube.com/watch?v=chcFg878840&pp=0gcJCSQMAYcqIYzv)。
        badge: 桌面端 · 开源
        cta: GitHub 下载
        tags: [桌面端, Clash, 开源]
      - name: Proton免费领节点
        href: https://account.proton.me/u/1/vpn/WireGuard
        summary: Proton VPN官方的免费VPN节点，可以自己下载到加速器里配置
        detail: Proton伟大无需多言（他家的邮箱也挺好用），cloudflare的机房的节点（那个自建节点教程）实测已被谷歌的gemini拉入黑名单，只要走cloudflare的机房就会被“当前地区不可用”，用反重力和gemini时可以用proton的节点代替，白嫖万岁！
        badge: 免费VPN
        cta: 前往领免费节点
        images: [/resources/covers/res-7a163ad7db21.jpg]
        tags: [加速节点, 免费鸡蛋]
      - name: URnetwork（ur.io）
        href: https://ur.io/zh
        summary: 去中心化、开源的社区隐私代理网络，免费版自带每日大额流量，支持多平台客户端。
        detail: 与传统单公司机房 VPN 不同，URnetwork 采用开源的分布式社区节点与多跳隐私架构，默认隐藏真实出口 IP 并内置广告与追踪拦截。免费套餐即提供每日可用流量（适合日常备选与轻量隐私访问），付费 Pro 档另提供 HTTPS / SOCKS5 代理与 WireGuard 配置导出。
        badge: 跨平台 · 开源
        cta: 前往官网
        images: [/resources/covers/urnetwork.webp]
        tags: [代理, 隐私网络, 开源]
      - name: Shifter 免费网页代理
        href: https://shifter.io/cn/web-proxy
        summary: 免安装、基于真实住宅 IP 的免费在线网页代理，原生中文界面且支持 120 个国家地区切换。
        detail: 由知名住宅代理服务商 Shifter 官方提供的免费网页代理，无需注册或安装客户端，选好国家地区、粘贴网址完成验证即可在独立新标签页浏览。相比传统走机房服务器的免费代理，它走的是对应地区的真实住宅 IP（覆盖美、日、港、台、新、英、德等 120 个国家/地区），不易被常规机房风控直接拦截；如果主站偶尔打不开，也可使用同源备用入口 [IP Info 网页代理（54 国 · 每日 30 分钟 / 100 MiB）](https://ip-info.com/web-proxy)。适合临时查跨区页面、比价或轻度应急，注意这是公共网页中转代理，切勿在里面登录主力敏感账号或输入银行卡信息。
        badge: 网页代理 · 住宅 IP
        cta: 打开代理
        tags: [网页代理, 住宅IP, 免安装]
      - name: v2rayN
        href: https://github.com/2dust/v2rayN/releases
        summary: 经典老牌桌面端代理客户端，兼容 Xray / sing-box 等多协议，需自备节点。
        detail: Windows 下装机量极高的代理管理软件，协议支持全面、细粒度路由灵活。建议在 Releases 中优先下载带 Core 的完整压缩包；想自己搭节点同样可看 [自建节点视频教程（YouTube）](https://m.youtube.com/watch?v=chcFg878840&pp=0gcJCSQMAYcqIYzv)。
        badge: Windows · 开源
        cta: GitHub 下载
        tags: [桌面端, V2Ray, 开源]
      - name: AdsPower 指纹浏览器
        href: https://www.adspower.net/share/0wzvYo
        summary: 独立隔离浏览器指纹、Cookie 与代理 IP 的多账号防关联工具，适合海外注册与多环境隔离。
        detail: 所谓指纹浏览器，就是为每个浏览器窗口单独生成一套独立的设备指纹（Canvas、WebGL、时区、语言、字体等）并绑定各自的本地缓存与代理 IP，让网站把不同窗口识别为互不关联的独立设备，防止多账号登录或注册时互相风控关联。注册时填入邀请码 0wzvYo 可领取新人福利。如果你觉得AdsPower两个免费环境不够用？可以下载[BitBrowser](https://www.bitbrowser.cn/)，他有10个免费环境，但我感觉没AdsPower那么好用
        badge: 跨平台 · 指纹浏览器
        cta: 前往注册
        code: 0wzvYo
        images: [/resources/covers/adspower.webp]
        tags: [指纹浏览器, 环境隔离, 防关联]
      - name: Speedtest by Ookla
        href: https://www.speedtest.net/
        summary: 权威在线测速网站，可直观测试宽带或网络代理后的上下行速率与延迟。
        detail: 打开即测，适合切换不同节点后对比延迟（Ping）、抖动与实际下载上传带宽，快速判断当前代理线路质量。
        badge: 在线测速
        cta: 打开测速
        tags: [测速, 网络检测]
      - name: MyIP
        href: https://www.myip.com/
        summary: 快速查看当前出口 IP 与归属地，验证网络代理是否生效以及落地地区。
        detail: 开启代理后打开页面即可确认当前显示的 IP 地址、所属国家/地区与运营商，排查代理或分流规则是否按预期生效非常顺手。
        badge: IP 检测
        cta: 查看 IP
        tags: [IP查询, 网络检测]
      - name: Ping0（IP 纯净度检测）
        href: https://ping0.cc/
        summary: 中文直观、口碑和准确度都很高的 IP 纯净度与风控值检测站，一键看清住宅与机房属性。
        detail: 配合代理或指纹浏览器使用时非常顺手，打开即可直接查看当前出口 IP 的纯净度、风控值百分比、IP 类型（家庭宽带 / IDC 机房 / 原生或广播 IP）及 ASN 归属，免注册秒出结果。如需交叉复核欺诈分，也可搭配 [Scamalytics IP Fraud Score](https://scamalytics.com/ip) 对照查看。
        badge: IP 纯净度检测
        cta: 检测当前 IP
        tags: [IP纯净度, 风控检测, 网络检测]
  - title: 实用工具&网站
    note: 装机必备与效率神器集合；下面不少工具托管在 GitHub，不会从 GitHub 下载的话搜一下或问 AI 就能搞定，非常简单。
    items:
      - name: Watt Toolkit（原 Steam++）
        href: https://github.com/BeyondDimension/SteamTools/releases
        summary: 合法合规的开源免费网络加速工具，可一键直连 GitHub 与 Steam，微软应用商店也能直接搜到。
        detail: 本分类下面很多工具都需要从 GitHub 下载，装上 Watt Toolkit 开启 GitHub 加速即可顺畅直连。官网目前在维护，最省事的方式是直接在 Windows「微软软件商城（Microsoft Store）」里搜索 Watt Toolkit 一键安装，或点击上方按钮从 GitHub Releases 下载；不想安装客户端也可复制 GitHub 链接到 [gh-proxy（GitHub 文件加速）](https://gh-proxy.com/) 中转高速拉取。
        badge: 跨平台 · 开源免费
        cta: GitHub 下载
        images: [/resources/covers/watt-toolkit.webp]
        tags: [GitHub加速, 开源, 必备]
      - name: GitHub 文件加速（gh-proxy）
        href: https://gh-proxy.com/
        summary: 免安装的网页端 GitHub 代理下载站，复制 Releases 或文件链接即可高速拉取。
        detail: 如果不想在本地安装 Watt Toolkit 或其他加速工具，直接把 GitHub 里的安装包或源码链接粘贴到这个网页中转下载即可，省心顺手。
        badge: 在线工具
        cta: 打开网站
        tags: [GitHub, 代理下载, 免安装]
      - name: 图吧工具箱
        href: https://www.tbtool.cn/
        summary: 新电脑到手必装的全能硬件工具箱，硬件检测、性能烤机、磁盘分区一应俱全。
        detail: 电脑刚到货第一件事就是装它！内置 CPU / 显卡 / 内存 / 屏幕 / 外设检测、烤机测试以及 DiskGenius 等磁盘分区工具——想查配置、验新机或调整磁盘分区大小，凡是和硬件相关的都能在里面找到，绿色纯净无捆绑。
        badge: Windows · 装机必备
        cta: 官网下载
        images: [/resources/covers/tbtool.webp]
        tags: [硬件检测, 磁盘分区, 装机必备]
      - name: LinkSwift（网盘直链下载助手）
        href: https://github.com/hmjz100/LinkSwift
        summary: 基于篡改猴（油猴）插件的网盘高速下载助手，配合下载器轻松提速。
        detail: 使用前需先在浏览器安装「篡改猴（Tampermonkey）」扩展，再按仓库说明导入脚本并在篡改猴中简单配置即可；过程非常简单，遇到不清楚的步骤直接问 AI 就能一步步搞定。
        badge: 油猴脚本 · 开源
        cta: 前往仓库
        images: [/resources/covers/linkswift.webp]
        tags: [网盘加速, 油猴脚本, 开源]
      - name: Filee
        href: https://github.com/KnifeLemon/Filee
        summary: 轮盘拖拽式万能文件格式转换神器，涵盖音视频、图片、文档等数百种格式。
        detail: 还在靠傻改后缀名把 MP4 转 MP3？用 Filee 选中文件拖到轮盘对应格式就能快速无损转换，涵盖音视频、图片、字幕等几百种常见格式，效率极高。
        badge: Windows · 开源
        cta: 前往仓库
        images: [/resources/covers/filee.webp]
        tags: [格式转换, 效率, 开源]
      - name: DashBeam
        href: https://github.com/tonyantony300/dashbeam
        summary: 端到端直连的 P2P 跨网大文件传输工具，不经过中转服务器，跑满自家带宽。
        detail: 文件传输全程点对点完全私密、不落云端服务器，不限同一局域网——只要双方都联网，哪怕远在天涯海角也能直接互传超大文件，速度轻松跑满带宽，彻底告别微信和 QQ 的体积限制。
        badge: P2P 传输 · 开源
        cta: 前往仓库
        images: [/resources/covers/dashbeam.webp]
        tags: [文件传输, P2P, 大文件]
      - name: HiBit Uninstaller
        href: https://hibitsoft.ir/Uninstaller.html
        summary: 强力软件卸载与残留清理工具，连顽固流氓软件与注册表残留都能扫干净。
        detail: 觉得某些流氓软件（比如 360 全家桶）怎么删都删不干净？HiBit Uninstaller 支持强制卸载并在卸载后深度清理残留文件与注册表，官网同时提供安装版和免装绿色版，强烈推荐常备。
        badge: Windows · 免费
        cta: 官网下载
        tags: [软件卸载, 注册表清理, 必备]
      - name: APKPure & Cafe Bazaar(apk商店)
        href: https://apkpure.net/
        summary: 解决 Google Play 地区限制与搜不到应用的安卓下载站与替代应用商店组合。
        detail: 在 Google Play（谷歌商城）里遇到「当前国家/地区不可用」或直接搜不到的海外应用与历史版本，可以先到 [APKPure](https://apkpure.net/) 直接搜索下载原版 APK / XAPK 安装包，免登录谷歌账号就能拉取。如果谷歌商城和 APKPure 这两个都找不到，可以再试试下载 [Cafe Bazaar](https://cafebazaar.ir/app?l=en) 这款老牌第三方安卓应用商店（支持英文界面），不少冷门或受区服限制的应用在里面能搜到。
        badge: Android · APK 下载
        cta: 打开 APKPure
        tags: [APK下载, 安卓商店, 地区限制]
      - name: Video DownloadHelper
        href: https://chromewebstore.google.com/detail/video-downloadhelper/lmjnegcaeklhafolokijcfjliaokphfk
        summary: 老牌 Chrome 网页视频下载插件，轻松保存没有下载按钮的网页视频。
        detail: 看到精彩网页视频却找不到下载按钮时，装上这款 Chrome 插件就能自动嗅探并下载页面里的视频；遇到分段加密流（HLS/DASH）时按插件提示安装官方配套组件即可合并保存。
        badge: Chrome 插件
        cta: 应用商店安装
        tags: [浏览器插件, 视频下载]
      - name: Scrapling
        href: https://github.com/D4Vinci/Scrapling
        summary: 具备自适应反爬能力的 Python 网络爬虫工具，命令行与 AI Agent 均可直接调用。
        detail: 面向进阶用户的轻量抓取框架（需敲命令行），能快速把目标网页的文字内容提取出来并自适应反爬机制，也可以直接接入你的 AI Agent 当作网页抓取工具使用。
        badge: Python · 命令行
        cta: 前往仓库
        tags: [爬虫, CLI, AI工具]
      - name: JuiceSSH（Android SSH 客户端）
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/JuiceSSH-3.2.2.apk
        summary: 我喜欢的 Android SSH 客户端，终端界面简洁耐看，底部快捷键也适合在手机上敲命令。
        detail: JuiceSSH 的原 Google Play 页面已无法下载，这里留了 3.2.2 版 APK（约 23.7 MiB）。如果你也看重界面，又想直接从商店安装，可以选 [Termius（Google Play）](https://play.google.com/store/apps/details?id=com.server.auditor.ssh.client)。
        badge: Android · SSH
        cta: 下载 APK
        images: [/resources/covers/juicessh.webp]
        tags: [SSH, Android, 终端, Termius]
      - name: Cursor & Zed（现代代码编辑器）
        href: https://cursor.com/
        summary: 两款体验出众的现代代码编辑器，一个主打深度 AI 编程协作，一个以 Rust 原生极速与轻盈见长。
        detail: 两款定位互补、日常写代码非常顺手：[Cursor 官网](https://cursor.com/) 基于 VS Code 生态无缝迁移插件与快捷键，内置代码补全、多文件上下文问答与 Agent 自动改码，写大项目和重构效率极高；[Zed 官网](https://zed.dev/) 用 Rust 与 GPU 渲染原生打造，冷启动与大文件滚动几乎零延迟、内存占用极低，同样支持内置 AI 助手与多人实时协作。想吃满 AI 编码与插件生态选 Cursor，追求极致跟手和轻量体验选 Zed。
        badge: 跨平台 · 编辑器
        cta: Cursor 官网
        tags: [编辑器, AI编程, 开发工具]
      - name: Obsidian
        href: https://obsidian.md/download
        summary: 用本地纯 Markdown 文件搭建个人知识库的跨平台笔记软件，支持双向链接、关系图谱与海量社区插件。
        detail: 最大的优势是所有笔记都以最纯粹的 .md 文本保存在自己电脑本地，不绑定云端封闭格式——哪怕哪天不用 Obsidian 了，随便拿 Typora、VS Code 或记事本也能直接打开继续写，彻底告别数据焦虑。核心玩法是用双向链接把读书笔记、课堂错题、博客草稿和技术文档连成网，配合反向链接与全局关系图谱，随时能顺藤摸瓜找回相关上下文；再加上官方白板（Canvas）、LaTeX 数学公式、代码块渲染以及上千款社区插件（日程、看板、Git / WebDAV 多端同步等），从轻量随手记到重度学习与写作都能顺手接住，个人使用永久免费。
        badge: 跨平台 · Markdown 笔记
        cta: 官网下载
        images: [/resources/covers/obsidian.webp]
        tags: [笔记, Markdown, 双向链接]
      - name: 定位精灵 & 虚拟跑步（Android 模拟定位）
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/dingwei-jingling.apk
        summary: 两款免 Root 的安卓模拟定位与路线跑步工具，配合手机开发者选项即可模拟 GPS 轨迹。
        detail: 自用拿来模拟跑校园跑的两款安卓定位工具，点击上方主按钮直接下载「定位精灵」（24.0 MB），另一款也放了高速直链：[下载虚拟跑步 APK（15.0 MB）](https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/xuni-paobu.apk)。使用前需先在手机「设置 → 关于手机」连续点击版本号开启**开发者选项**，再进入「开发者选项 → 选择模拟位置信息应用」，把对应软件设为模拟位置应用后即可生效（定位精灵侧重定点与自定义路径模拟，虚拟跑步更偏向配速和连续跑步轨迹，可按自己学校的软件情况挑一个顺手的用）。
        badge: Android · 需开发者模式
        cta: 下载定位精灵 APK
        tags: [Android, 模拟定位, 校园跑]
      - name: Reims-Go
        href: https://github.com/Nwflower/Reims-Go
        summary: 在 x86 Windows 上开箱即用的 GPU 加速 macOS 虚拟机启动器，下载镜像、建机与日常使用一站搞定。
        detail: 基于 [reims-vgpu](https://github.com/steelbrain/reims-vgpu) 打造的开源 Windows 桌面客户端，把 macOS 的 Metal 图形经 Vulkan 转发给宿主独显执行，告别传统虚拟机无显卡加速的卡顿体验。安装运行时、直接从 Apple 官方拉取 macOS 镜像、创建与启动虚拟机都在一个窗口内完成，无需手敲命令；支持剪贴板互通、共享文件夹、文件拖拽、中文输入法以及 SSH 与 VS Code 远程连接（目前主要在 NVIDIA RTX 显卡与 macOS Tahoe 26 上测试，持续迭代中）。快速上手与说明见 [官网文档（reims.dev）](https://reims.dev/)，安装包可直接前往 [GitHub Releases](https://github.com/Nwflower/Reims-Go/releases/latest) 获取。
        badge: Windows · 开源
        cta: 前往仓库
        images: [/resources/covers/reims-go.webp]
        tags: [macOS虚拟机, GPU加速, 开源]
      - name: WebToEpub
        href: https://github.com/dteviot/WebToEpub
        summary: 开源浏览器插件，一键将轻小说、网文与多章节网页打包导出为标准 EPUB 电子书。
        detail: 支持 Chrome（含 Edge 等 Chromium 内核浏览器）与 Firefox（含安卓版 Firefox），内置 Kakuyomu、小说家になろう、Royal Road、AO3、Baka-Tsuki 等数百个轻小说与网文站点的专用解析器，并提供通用默认解析器。在目录页点开插件即可自动识别全部章节，自由筛选起止章节、调整标题顺序、设置封面与抓取限速间隔，支持暂停缓存与错误重试后一键打包成 EPUB 离线阅读；既可在浏览器扩展商店直接安装，也能从 GitHub 仓库手动加载最新版。
        badge: 浏览器插件 · 开源
        cta: 前往仓库
        images: [/resources/covers/webtoepub.webp]
        tags: [浏览器插件, EPUB, 开源]
  - title: 修图与摄影
    note: 桌面端与手机端常用调色、修图和视频剪辑工具。
    items:
      - name: Adobe Lightroom Classic（PC 免费版 + Android）
        href: https://pan.baidu.com/s/14Hq4EP3r8buklSoI7DJ5UA?pwd=NoCe
        summary: 摄影后期与 RAW 批量调色标杆工具，提供 PC 免费版网盘与 Android 手机端直链。
        detail: 免费版 Lightroom，无需多言。上方主按钮为 Windows PC 免费版压缩包（2.73 GB，解压即可使用）；提示：在网盘下载时，可以在上方「实用工具&网站」里找网盘下载加速工具（如 LinkSwift）提速。手机端可直接点击此处高速下载：[Lightroom Android APK（120 MB）](https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/Lightroom.apk)。
        badge: Windows / Android
        cta: 网盘下载 PC 版
        code: NoCe
        tags: [调色, 摄影后期, RAW]
      - name: Photon Studio
        href: https://tenzen.studio/photon/
        summary: 轻量级免费 Photoshop 平替，仅几百兆体积，功能与快捷键和 PS 几乎一致。
        detail: Photoshop 动辄十几个 GB 太占空间，Photon Studio 体积轻巧却几乎具备 PS 的核心功能，而且快捷键一模一样，用习惯 PS 的人打开就能直接上手。可前往官网或直接通过 [Microsoft Store（官方商店页）](https://apps.microsoft.com/detail/9PLD16DV387N) 安装，也可以在微软软件商城直接搜索 Photon Studio 获取。
        badge: Windows · 免费
        cta: 前往官网
        images: [/resources/covers/photon-studio.webp]
        tags: [PS平替, 轻量修图, 免费]
      - name: DaVinci Resolve（达芬奇）
        href: https://www.blackmagicdesign.com/cn/products/davinciresolve
        summary: 电影级专业视频剪辑与调色套件，官方直接提供功能极强的永久免费版。
        detail: 免费版达芬奇，无需多言。因为完整安装包体积极大，直接从 Blackmagic Design 官网下载官方免费版最省心且始终保持最新，剪辑、调色、音频与特效全套配齐。
        badge: 跨平台 · 官方免费版
        cta: 官网下载
        tags: [视频剪辑, 调色, 专业]
      - name: 像素蛋糕（PixCake）
        href: https://www.pixcakeai.com/
        summary: 主打人像精修与商业级批量出图的 AI 修图软件，修图效率极高。
        detail: AI 磨皮、祛瑕、肤色统一与光影重塑效果非常自然，批量修图省时省力，啥也不说了，AI 修图真好用。
        badge: AI 修图
        cta: 打开官网
        tags: [AI修图, 人像后期]
  - title: AI 工具与应用
    note: AI 搜索、AI 浏览器、编程 Agent 模型切换、大模型客户端、手机端 Agent 与学术写作工具。
    items:
      - name: Perplexity
        href: https://www.perplexity.ai/
        summary: 主打“联网检索 + 逐句附带原始来源引用”的 AI 搜索引擎，查资料、做调研和核对事实极快。
        detail: 和普通大模型纯靠记忆“自由发挥”不同，Perplexity 在你输入自然语言问题后会实时抓取多篇网页与官方文档，把零散信息提炼成结构化答案，并在每条关键结论后面附上可点击的原始出处角标，省去在传统搜索引擎里翻广告和营销号的功夫。日常做技术调研、查软件配置、比对方案差异或核对某条说法时，可以先快速扫一眼结论，再顺着引用链接直达原文确认细节，还支持在同一会话里连续追问、查看关联网页与图片；免费版就足以应付日常高频检索，网页端与手机 App 都很顺手。
        badge: AI 搜索 · 带引用
        cta: 打开 Perplexity
        images: [/resources/covers/perplexity.webp]
        tags: [AI搜索, 资料检索, 引用]
      - name: CC Switch
        href: https://github.com/farion1231/cc-switch
        summary: 让 Codex / Claude Code 等编程 Agent 通过 API 自由接入任意大模型的切换工具。
        detail: 通过 CC Switch 可以把 Codex、Claude Code 等 Agent 通过自定义 API 接入各种大模型（例如在 Codex 中直接调用 DeepSeek 等模型），多配置切换直观方便。
        badge: 桌面端 · 开源
        cta: 前往仓库
        tags: [Agent, API切换, 开源]
      - name: Claude（Android APK）
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/Claude.apk
        summary: Anthropic 官方 Claude 手机端安装包，解决国区 Google 账号不便下载的问题。
        detail: 如果你的 Google 账号地区在中国，在应用商店往往不便直接下载 Claude，可直接拉取这里整理的纯净 APK 安装包（62.5 MB，不含任何个人账号数据）。
        badge: Android · 直链
        cta: 下载 APK
        tags: [Claude, Android, 大模型]
      - name: Mika & OpenMinis（手机端 Agent）
        href: https://github.com/wangzan101/Mika
        summary: 两款手机端开源 AI Agent，可读写手机文件并协助操作手机或完成移动开发。
        detail: 两者各有专长：[Mika](https://github.com/wangzan101/Mika) 针对手机交互做了专门优化，更适合在后台默默帮你操作手机、不抢占屏幕；[OpenMinis](https://github.com/OpenMinis/OpenMinis) 自带独立 Linux 沙箱，不太适合直接帮你点击翻页，但非常擅长在手机上改文件、跑脚本和做开发，适合专业用户。
        badge: Android · 开源 Agent
        cta: 查看 Mika
        tags: [手机Agent, 开源, 自动化]
      - name: ClawsGO Science
        href: https://clawsgo.science/?inviteCode=TMEH2N
        summary: 面向科研与学术论文撰写的专业 AI 写作助手平台。
        detail: 专门针对学术调研、文献梳理与论文结构写作做了优化，比通用对话框写论文专业不少，科研赶稿很省心。
        badge: AI 写论文
        cta: 打开网站
        tags: [论文写作, 科研, AI]
      - name: Moli & Lexmount 云浏览器
        href: https://browser.lexmount.com/settings/sessions
        summary: 专为 AI Agent 打造的 Rust 轻量开源浏览器引擎，其官方云端控制台也可临时当作带海外代理的云浏览器应急。
        detail: 由 Lexmount 团队出品的开源内核 + 云端浏览器组合：[Moli（GitHub 开源仓库）](https://github.com/lexmount/moli) 采用 Rust 编写，主打“结构优先、按需渲染”，默认不渲染像素因此体积极小、冷启动飞快，支持 CLI / CDP / WebDriver 并可直接输出 Markdown，很适合给 AI Agent 做网页抓取与自动化；配套的 [Lexmount 云浏览器控制台](https://browser.lexmount.com/settings/sessions) 能直接在网页里拉起海外云端 Chrome 会话，偶尔缺海外环境时也能临时当成带代理的云浏览器应急（例如注册部分有地区限制的海外服务）。注意免费版每月仅 10 小时云端时长与 30 MB 代理流量，更适合临时应急而非长期主力，也尽量不要在云端浏览器里输入主力敏感密码或银行卡信息。
        badge: AI 浏览器 · 开源 / 云端
        cta: 打开云浏览器
        tags: [AI浏览器, 开源, 应急代理]
  - title: 动漫与小说
    note: 免费追番站点、高画质追番客户端、免费小说站，以及我私藏强推的全本 TXT 直链。
    items:
      - name: 动漫共和国
        href: https://www.dongman.to/
        summary: 番剧收录非常齐全的免费在线动漫站，新番老番打开即看。
        detail: 资源库完整、完全免费，网页端打开就能直接追番；如果想在手机或电脑上获得更高清的画质与播放体验，推荐搭配下面的 Kazumi。
        badge: 在线追番 · 免费
        cta: 打开网站
        tags: [动漫, 追番, 免费]
      - name: Kazumi
        href: https://kazumi.app/
        summary: 跨平台免费开源追番客户端，番源齐全且支持开启高画质播放。
        detail: 基于自定义规则聚合片源，完全免费，画质能开得很高、播放体验流畅，手机和电脑多端都能装。
        badge: 跨平台 · 高画质
        cta: 前往官网
        tags: [动漫, 客户端, 高画质]
      - name: 《诡秘之主》全本精校 TXT
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/books/lord-of-mysteries.zip
        summary: 爱潜水的乌贼代表作，我看过最好看的小说，强烈推荐！
        detail: 蒸汽朋克、克苏鲁诡谲氛围与严谨的二十二条途径序列体系完美融合，伏笔精妙、群像出彩，是我读过最好看的小说，强烈推荐没看过的一定去读！压缩包内为精校全本 TXT（4.55 MB，解压即读）。
        badge: TXT · 强烈推荐
        cta: 下载全本
        tags: [小说, 奇幻, 强推]
      - name: 《宿命之环》全本 TXT
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/books/circle-of-inevitability.zip
        summary: 《诡秘之主》同世界观续作（作者：爱潜水的乌贼），读完第一部可按兴趣续读。
        detail: 承接《诡秘之主》的续作，个人感觉写得没有第一部那么惊艳，但如果看完第一部想继续补全诡秘世界观与后续剧情，也可以一并收下（压缩包 3.77 MB，解压即读）。
        badge: TXT · 续作
        cta: 下载全本
        tags: [小说, 续作, 奇幻]
      - name: 氪星小说
        href: https://www.kxxs.top
        summary: 免费在线看小说与打包下载全本 TXT 的小说站点，分类齐全。
        detail: 想找其他完本或热门网文时来这里搜就行，既支持网页免费在线阅读，也能直接下载 TXT 放进手机或电纸书离线看。
        badge: 小说阅读 / 下载
        cta: 打开网站
        tags: [小说站, TXT下载, 免费]
  - title: 游戏
    note: 买正版省钱平台、Steam 加速工具，以及纯净脱敏版 Minecraft 启动器。
    items:
      - name: SteamPY
        href: https://steampy.com/
        summary: Steam 游戏 CDKey 与低价交易平台，买 Steam 游戏能省下不少钱。
        detail: 入手 Steam 正版游戏前先来这里比价，热门大作与史低 Key 往往便宜一大截。手机端也可以直接下载官方客户端：[下载 SteamPY Android APK（46.2 MB）](https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/SteamPY.apk)。
        badge: 网页 / Android
        cta: 打开网站
        tags: [Steam, 低价买游戏, CDKey]
      - name: Watt Toolkit（Steam 加速）
        href: https://github.com/BeyondDimension/SteamTools/releases
        summary: 合法合规的开源免费加速工具，一键解决 Steam 商店、社区打不开的问题，微软应用商店也能搜到。
        detail: 玩 Steam 必备神器，免费加速商店、社区、创意工坊并支持本地令牌与账号切换，同时还能加速 GitHub（详见上方「实用工具&网站」分类）。官网维护中，推荐直接在 Windows 微软软件商城（Microsoft Store）搜索 Watt Toolkit 安装，或点击上方前往 GitHub Releases 获取。
        badge: 跨平台 · 免费
        cta: GitHub 下载
        images: [/resources/covers/watt-toolkit.webp]
        tags: [Steam加速, 开源, 游戏工具]
      - name: PCL2（自改去强制更新旧版）
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/PCL2-no-force-update.zip
        summary: 我自己亲手改掉强制更新的 Plain Craft Launcher 2 旧版，各版本均可正常下载！
        detail: 之前旧版 PCL2 会弹窗强制更新，我亲手改掉了强制更新机制并保留了配套防更新文件，所以整文件夹打包放出（13.55 MB），解压即用且可正常下载各 Minecraft 游戏版本。已彻底清除我的地图、模组、日志与账号信息，完全纯净。
        badge: Minecraft · 自改纯净版
        cta: 下载压缩包
        tags: [Minecraft, 启动器, 自改]
      - name: BlockHelm Launcher
        href: https://github.com/zqq-699/BlockHelm-Launcher
        summary: UI 颜值高、交互更方便的开源 Minecraft 启动器，日常体验比 PCL2 更顺手。
        detail: 界面现代简洁，整合了版本下载、联机与资源中心，个人用下来觉得比 PCL2 更好用；链接直达官方 GitHub 仓库下载纯净最新版，不含任何个人数据。
        badge: Minecraft · 开源
        cta: 前往仓库
        images: [/resources/covers/blockhelm-launcher.webp]
        tags: [Minecraft, 启动器, 开源]
  - title: 接码、地址与转运
    note: 注册海外网站、填写测试账单地址，或需要真实海外收件仓海淘转运与代收信件时的顺手工具。
    items:
      - name: HeroSMS
        href: https://hero-sms.com/cn
        summary: 覆盖 180+ 国家的国外手机号接码平台，用于接收海外网站与平台注册验证码。
        detail: 注册海外网站或应用收不到国内短信时，可以按需使用虚拟号码在线接收短信验证码，同时支持 API 自动化调用。
        badge: 海外接码
        cta: 打开网站
        images: [/resources/covers/hero-sms.webp]
        tags: [接码, 验证码, 海外注册]
      - name: USAddressGen（美国免税州地址生成）
        href: https://usaddressgen.com/tax-free-address/
        summary: 一键生成美国免税州标准地址，适合外区账号注册与免税账单填写。
        detail: 专门生成俄勒冈、特拉华等美国免消费税州的规范街道与邮编信息，注册美区服务时非常省事。
        badge: 免税州地址
        cta: 打开网站
        tags: [免税州, 地址生成, 外区注册]
      - name: 多国地址生成器
        href: https://duoguodizhi.com/
        summary: 全球多国地址与资料生成器，邮编、街道、邮箱、姓名、税号一应俱全。
        detail: 支持全球多个国家和地区的规范地址一键生成，街道、邮编、随机姓名、辅助资料与税号一步配齐，界面干净简洁，ui真心不错
        badge: 全球地址生成
        cta: 打开网站
        images: [/resources/covers/res-c8edf3fe0048.jpg]
        tags: [全球地址, 资料生成]
      - name: Tiptrans（海外真实转运地址）
        href: https://www.tiptrans.com/zh/
        summary: 免费注册即可获取德国、英国、捷克、香港等地个人专属真实收件仓，支持海淘合并转运与信件代收。
        detail: 与上面的虚拟地址生成器不同，Tiptrans 提供的是真实可收件的海外转运仓地址（附带个人专属编号），适合海淘拼箱转寄或代收海外实体信件与银行卡；下单填写时记得保留分配的公司名与个人编号，方便仓库准确入库。
        badge: 海外转运 · 真实地址
        cta: 前往官网
        images: [/resources/covers/tiptrans.webp]
        tags: [海外转运, 真实地址, 海淘]
      - name: 美国地址生成器（全球地址）
        href: https://www.meiguodizhi.com/
        summary: 全球多国地址与资料生成器，邮编、街道、邮箱、姓名、住址一应俱全。
        detail: 支持美国及全球多个国家和地区的规范虚拟地址一键生成，街道门牌、邮编、随机姓名与辅助资料一步配齐，开箱即用。
        badge: 全球地址生成
        cta: 打开网站
        tags: [全球地址, 资料生成]
  - title: 懂得都懂
    note: 懂的人自然懂，请在合规网络环境下按需自取。
    items:
      - name: 哔咔漫画（PicACG）
        href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/apps/picacg.apk
        summary: 哔咔漫画 Android 引导旧版 APK 直链与官网入口，懂得都懂。
        detail: 上方直链为纯净旧版存档引导包（8.58 MB，不含任何个人账号数据），方便没开网络代理时直接下载安装，装完后可按需在应用内更新；如果想直接获取官方最新版，可开启网络代理前往官网：[picacomic.com](https://www.picacomic.com/)。
        badge: Android · 引导包 + 官网
        cta: 下载引导 APK
        tags: [漫画, Android]
      - name: 禁漫天堂（JMComic）
        href: https://18comic.vip/
        summary: 禁漫入口，懂的都懂——回家了。
        detail: 常用直达入口地址，访问时一般需要配合网络代理；收藏防迷路。
        badge: 在线站点
        cta: 打开网站
        tags: [漫画, 站点]
      - name: 衣姿 PoseWear
        href: https://posewear.pages.dev/#pose
        summary: 姿势库、服装库与人物库超全的 AI 图片生成工作台，需填入自己的 API Key。
        detail: 内置丰富的多角度姿势、穿搭、人物与场景控制面板，当正常的 AI 生图参考与出图网站就已经非常顺手；右上角开启 18+ 模式还能解锁新世界，需自备生图 API Key 使用。
        badge: AI 生图 · 需自备 Key
        cta: 打开网站
        images: [/resources/covers/posewear.webp]
        tags: [AI绘图, 姿势库, 工作台]
  - title: 有趣的网站
    note: 没事逛一逛总能发现惊喜的宝藏互联网站点。
    items:
      - name: Internet Archive（互联网档案馆）
        href: https://archive.org/
        summary: 非营利“互联网博物馆”，通过时光机回看各大网站多年前的历史老版本。
        detail: 旗下的 Wayback Machine 收录了超过一万亿张历史网页快照，输入任意网址就能穿越回几年前甚至二十年前的老界面；站内还免费保存着海量绝版老软件、怀旧网页游戏、电子书与纪录片，是名副其实的互联网数字图书馆。
        badge: 互联网博物馆
        cta: 打开档案馆
        images: [/resources/covers/internet-archive.webp]
        tags: [时光机, 档案, 宝藏网站]
      - name: Yandex
        href: https://yandex.com/
        summary: 俄罗斯最大的搜索引擎，无需网络代理即可检索大量国际网站与外网资料。
        detail: 直连即可搜索不少海外网页，而且它的「以图搜图」识别准确度极高，找高清原图、画师出处或冷门资源时往往比常见搜索引擎更好使。
        badge: 搜索引擎 · 免代理
        cta: 打开搜索
        images: [/resources/covers/yandex.webp]
        tags: [搜索, 以图搜图, 国际站]
      - name: Anywear（Decart AI 赛博试穿）
        href: https://anywear.decart.ai/
        summary: 基于实时视频生成模型的 AI 赛博试衣间，把各大网站的衣服直接“穿”在身上。
        detail: 区别于只能传静态照片的传统换装，Anywear 用实时视频模型驱动，打开摄像头就能动态实时试穿——转身、换姿势衣服都会自然贴合；还能直接从各大购物网站拖入心仪单品“赛博试穿”，网购前先看上身效果非常有趣。
        badge: AI 实时试衣
        cta: 去试穿
        tags: [AI试穿, 黑科技, 有趣]
      - name: Broadcastify
        href: https://www.broadcastify.com/
        summary: 全球最大的实时公共安全、航空塔台、铁路与海事无线电音频直播平台。
        detail: 免费在线收听世界各地数千路实时电台音频流，涵盖警务与消防调度、机场塔台空管（ATC）、铁路通信及海事频道。不用买实体扫描仪，打开网页就能听到大洋彼岸此刻正在发生的真实无线电通话，很有赛博沉浸感。
        badge: 全球实时电台
        cta: 打开收听
        images: [/resources/covers/broadcastify.webp]
        tags: [无线电, 实时音频, 空管]
      - name: TinEye
        href: https://tineye.com/
        summary: 老牌反向图片搜索引擎，专门用来查一张图的原始出处、最早出现时间与更高清版本。
        detail: 上传图片或直接粘贴图片链接就能全网反向检索，尤其擅长识别经过裁剪、调色、压缩或二次搬运的配图，支持按最早收录时间或最高分辨率排序。和上面的 Yandex 互补，找原图、查假图或溯源非常实用。
        badge: 反向搜图
        cta: 去搜原图
        tags: [以图搜图, 溯源, 工具]
      - name: urlscan.io
        href: https://urlscan.io/
        summary: 免费网页安全沙箱扫描器，不亲自点开可疑链接就能看网页截图、跳转链与外链请求。
        detail: 把不放心的网址贴进去，它会用云端浏览器替你访问并生成完整体检报告——包含全页截图、完整重定向链路、DOM 结构、加载的资源与外联 IP/证书以及安全引擎判定，查钓鱼站、短链还原或分析网站技术栈都很好用。
        badge: 网页沙箱 · 安全扫描
        cta: 去扫描
        tags: [网页沙箱, 安全检测, 网址分析]
      - name: Canarytokens（金丝雀诱饵令牌）
        href: https://canarytokens.org/generate
        summary: Thinkst 开源免费的蜜罐诱饵生成器，有人点开你的陷阱链接或文件就会立刻告警。
        detail: 支持一键生成追踪链接（Web bug）、二维码、伪装文档、DNS、AWS 密钥、MySQL 导出包乃至 MCP 配置等多种“金丝雀”诱饵，塞进简历、网盘、代码库或防盗文档里，一旦有人打开或触发就会把访问时间、来源 IP 与客户端信息第一时间发到你的邮箱或 Webhook。
        badge: 免费蜜罐 · 触发告警
        cta: 生成诱饵
        images: [/resources/covers/canarytokens.webp]
        tags: [安全, 蜜罐, 黑科技]
      - name: ADSB.lol（全球开源航班雷达）
        href: https://adsb.lol/
        summary: 社区驱动的开源免费实时航空追踪雷达，无广告不删减地查看全球正在飞行的航班。
        detail: 依托世界各地无线电爱好者架设的 ADS-B 接收站汇总数据，打开 [globe.adsb.lol](https://globe.adsb.lol/) 就能在地图上实时追踪上空每一架飞机的呼号、机型、航线、海拔高度与飞行速度，支持按地区、机型和高度筛选；完全社区运维、不商业屏蔽特殊航班，拿来配合上面的 Broadcastify 听塔台空管非常过瘾。
        badge: 开源雷达 · 实时航班
        cta: 打开雷达
        images: [/resources/covers/adsb-lol.webp]
        tags: [航班雷达, 开源, 航空]
  - title: 免费领鸡蛋
    note: 免费域名、AI 免费额度、公益 API 中转站与开发者羊毛福利汇总，看到顺手的直接领。
    items:
      - name: DNSHE 免费域名
        href: https://my.dnshe.com/
        summary: 可免费领取二级域名的平台，支持自定义 DNS 解析，适合建站练手或绑 Cloudflare。
        detail: 注册后即可免费申请二级域名并自由配置解析记录，拿来搭测试站、静态博客或练手小项目很方便。点击上方按钮可直接一键复制邀请码 51IJF423ZW。
        badge: 免费域名
        cta: 前往领取
        code: 51IJF423ZW
        images: [/resources/covers/res-1d0204f079a3.png]
        tags: [免费域名, 建站, 白嫖福利]
      - name: Hvoya AI 免费额度汇总
        href: https://www.hvoyai.com/user/register?invite=HVLL3995CA
        summary: 一站式查看各个 AI 厂商与平台的免费试用额度、API 赠金和开发者福利。
        detail: 集中整理主流大模型厂商、API 平台、AI 编程工具与算力云服务放出的免费额度与新人补贴，不用到处翻零散信息，按需挑选领取即可。也可直接浏览 [免费福利汇总页](https://www.hvoyai.com/free-ai-credits/)，邀请码 HVLL3995CA。
        badge: AI 免费福利
        cta: 查看福利
        code: HVLL3995CA
        tags: [AI福利, 免费额度, 羊毛汇总]
      - name: 公益 API 中转站（0z.hk / ly.77625）
        href: https://newapi.0z.hk/dashboard/overview
        summary: 两个可免费体验的公益大模型 API 中转站点，适合测试接口或轻度数据收集。
        detail: 主入口：[newapi.0z.hk](https://newapi.0z.hk/dashboard/overview)，备用入口：[ly.77625.xyz](https://ly.77625.xyz/)。注册 77625 路由站时可使用下方的邀请码。用来跑测试、做轻量数据收集很方便，不过比较火的旗舰模型高峰期会比较卡，按需使用即可。
        badge: 免费 API 中转
        cta: 打开主站
        code: X2C5DQ35TN
        tags: [API中转, 免费, 大模型]
  - title: 社区、聊天与学习
    note: 薅羊毛交流社区、朋友亲手做的端到端加密聊天工具，以及好用的开发者学习路线图。
    items:
      - name: 1A2X 社区
        href: https://1a2x.com/
        summary: 干货密集的实用交流社区，里面有很多帖子手把手教薅各种羊毛与玩转各类工具。
        detail: 社区里活跃着不少实操分享帖，涵盖软件限免、云服务、AI 额度与各种平台福利的薅羊毛攻略，平时有空刷一刷常能淘到好东西。
        badge: 薅羊毛社区
        cta: 逛逛社区
        tags: [社区, 薅羊毛, 福利攻略]
      - name: SiteTalk 社区
        href: https://www.sitetalk.net/
        summary: 界面清爽的技术与建站交流社区，涵盖 AI、开发运维、VPS、Linux 与资源锦囊等板块。
        detail: 氛围不错的新兴中文技术论坛，自带分区清晰的讨论区与实时聊天室，常能刷到 AI 工具最新羊毛与用法、免费 Linux 容器、1Panel 与建站运维脚本等实用干货，折腾网站和服务器时逛一逛很有收获。
        badge: 技术与建站社区
        cta: 逛逛社区
        images: [/resources/covers/sitetalk.webp]
        tags: [社区, 建站运维, AI与VPS]
      - name: Shizuku Chat（端到端加密聊天）
        href: https://www.lk-shizuku.top/chat/
        summary: 我朋友做的端到端加密聊天软件，轻量干净、体验顺手，欢迎去体验支持一下！
        detail: 由友链里的「LK-Shizuku」独立开发的端到端加密聊天工具，消息全程加密传输、界面简洁好用，打开就能直接聊，感兴趣的话欢迎去体验支持一下我朋友的作品。
        badge: 朋友作品 · 端到端加密
        cta: 打开聊天
        tags: [端到端加密, 聊天工具, 朋友作品]
      - name: SimpleX Chat
        href: https://simplex.chat/
        summary: 首个完全没有任何用户标识符的开源端到端加密聊天工具，连随机账号 ID 都没有。
        detail: 区别于需要手机号、邮箱或固定公钥 ID 的传统加密软件，SimpleX Chat 采用单向临时消息队列机制，服务器既不知道你是谁也不知道你在和谁聊；支持扫码或一次性邀请链接建联、阅后即焚、语音视频通话，也支持全平台客户端与自建中继服务器，是极致的隐私通信方案。
        badge: 无账号 ID · 极致隐私
        cta: 前往官网
        tags: [端到端加密, 隐私聊天, 开源]
      - name: roadmap.sh（开发者学习路线图）
        href: https://roadmap.sh/
        summary: 全球高口碑的开源互动式技术学习路线图，覆盖前后端、AI、网络安全、C/Python 等方向。
        detail: 把各个技术领域拆解成清晰的树状学习路径，点击每个节点都能直接查看精选文档、教程与知识点说明，还支持勾选进度，无论是系统入门还是查漏补缺都非常顺手。
        badge: 开源学习路线
        cta: 查看路线图
        images: [/resources/covers/res-49971bf13f10.png]
        tags: [学习路线, 编程自学, 开源]
---
