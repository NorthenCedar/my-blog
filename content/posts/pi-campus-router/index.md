---
title: 拿树莓派 4B 搭一台校园网单卡并发软路由
date: 2026-11-29
summary: 从逆向 Dr.COM 认证、在 ESP32-S3 桌宠里手写 NAPT，到用树莓派 4B 单卡 5GHz 并发与教育网 IPv6 NAT66 接管宿舍校园网。
tags: [教程, 工具, 项目]
draft: false
cover: ./terminal-status.jpg
coverAlt: 远程 SSH 登录树莓派 4B 查看 uap0 热点在线设备与收发流量的终端截图
---

宿舍里的校园网有两个特别磨人的老毛病：一是每次重新连上都得弹网页登录认证，二是账号限制同时在线设备数——手机、笔记本、平板加一块开发板，动不动就互相顶下线。另外我平时出门在外，也希望能随时远程 SSH 回宿舍里的树莓派拿点东西或者跑个任务。

与其在每台设备上分别折腾自动登录脚本、还要忍受设备名额打架，不如直接让宿舍里一直通电的设备替所有终端把认证和转发全扛下来。这篇文章记录我从协议逆向、走弯路在 ESP32-S3 桌宠里手写 NAPT，到最后用树莓派 4B 做出一套稳定好用的单网卡 5GHz 并发路由的全过程，源码已开源在 [GitHub 仓库](https://github.com/NorthenCedar/pi-campus-router)，文末也附上了脱敏后的一键部署包。

## 一、先拆开校园网认证：逆向 Dr.COM 登录接口

自动化的前提是把人工点网页登录的动作变成一条稳定的 HTTP 请求。

连上校园网未认证时，浏览器访问普通 HTTP 页面会被劫持到校园网的 Dr.COM 认证门户（我校是 `172.16.253.3/a79.htm`）。把页面加载的 `a41.js` / `pc.js` 扒下来顺着登录按钮事件一路追下去，核心其实非常干脆——浏览器最后发出的就是一条指向 `801` 端口的 JSONP GET 请求：

```text
GET http://172.16.253.3:801/eportal/?c=Portal&a=login&callback=dr1003&login_method=1&user_account=...&user_password=...&wlan_user_ip=<本机IP>&wlan_ac_ip=172.16.253.1&...
```

只要拿到 WAN 口当前分配到的内网 IP，带上账号密码并**绕过本机系统代理**（`urllib.request.ProxyHandler({})`）直连门户，返回 JSONP 里的 `result=1`（登录成功）或 `ret_code=2`（本就在线）就算通了。

做连通性探活时我也踩过一个小坑：单纯靠 `ping` 或者访问某些国内大站容易被门户劫持成 `200 OK` 的跳转页。后来统一改成请求 `connect.rom.miui.com/generate_204` 和 `connectivitycheck.gstatic.com/generate_204`——真通网会干净地返回 `HTTP 204`，若响应体里夹了门户特征（如 `Dr.COM`、`a79.htm` 或门户 IP）就立刻判定为需要重新登录，再补一个阿里 DNS `223.5.5.5:443` 的 TCP 连通性兜底。

## 二、走过的一段硬核弯路：在 ESP32-S3 桌宠里手写 NAPT

最开始手边正好摆着之前改过固件的那颗 [ESP32-S3 幻珠桌宠](/posts/huanzhu-ai/)。它本来就天天插电待在桌角、自带 Wi-Fi，我当时冒出一个有点极客的想法：干脆把软路由也塞进它的固件里，一边眨眼睛聊天、一边顺手帮我共享校园网。

我直接反汇编了原版 `app0.bin`，摸清 ESP-IDF lwIP 的 `netif` 与 `pbuf` 结构体偏移后，在 `ethernet_input -> ip4_input` 这条路径上打补丁挂钩，在完全保留原有桌宠功能的前提下，硬生生手写了一套 512 槽位的 IPv4 NAPT 引擎：

- 支持 TCP / UDP / ICMP 端口地址转换，按协议区分连接超时回收；
- 用 1024 桶开放寻址哈希表做 `O(1)` 快速查表，避免逐槽线性扫描拖慢中断上下文；
- 用 **RFC 1624 增量校验和更新**（修改源/目的 IP 和端口时只增量修正 16-bit 校验和），减少整包重算开销；
- 对 TCP SYN 报文强制做 **MSS 1380 钳制**，避开校园网 MTU 分片丢包；
- 内置透明 DNS 转发，并在后台维护线程里强制保持 `WIFI_PS_NONE` 关闭省电休眠。

这套 C 补丁真的跑通了：手机连上桌宠发出来的热点可以免认证上网，长时间跑下来也没丢包。但实测下载速度时，现实很快泼了盆冷水——ESP32-S3 只有一根 2.4GHz 单天线，同时负责 STA 收包和 SoftAP 发包时，空口时间直接腰斩再叠加 2.4GHz 宿舍楼里的严重信道干扰，实际速率并不理想。

验证完可行性之后，我把桌宠的实机固件无损刷回了原版（这套 NAPT 源码只留作存档），正式把接力棒交给了性能更充裕、自带 5GHz 的**树莓派 4B**。

## 三、最终方案：树莓派 4B 单网卡 5GHz 并发路由

转到树莓派 4B 后，我不想为了当路由再去外挂一堆丑丑的 USB 网卡和网线，目标很明确：**只用板载那颗 CYW43455（`brcmfmac` 驱动）无线网卡，一卡同时连校园网和发 5GHz 热点，且彻底无人值守。**

### 1. 单卡 AP + STA 同频并发

树莓派 4B 的板载无线芯片支持 `managed + AP` 单信道并发，但有两个硬前提必须同时满足：

1. **虚拟口隔离**：从 `wlan0` 上动态切出一个带独立本地管理 MAC 的虚拟接口 `uap0`（`iw dev wlan0 interface add uap0 type __ap`），并在 `/etc/NetworkManager/conf.d/99-unmanaged-uap0.conf` 里明确让 NetworkManager 放手不管 `uap0`，防止两者抢接口控制权。
2. **严格同频同信道**：单射频芯片同一时间只能锁在一个信道上。`pi-router-ap.sh` 启动时会先等待 `wlan0` 关联成功，从 `iw dev wlan0 info` 里实时读出上游的频段和信道（比如 5GHz 信道 44），再动态生成同频同信道的 `hostapd.conf`；同时先用 `hostapd -t` 预检一次，如果 `brcmfmac` 固件对 VHT 参数挑刺，就自动回退到同信道纯净的 `802.11n` 模式。顺手还会关闭 `wlan0` 的 `power_save`，把无线延迟压下来。

为了防止上游宿舍路由器某天自动切换信道导致热点失联，`campus_drcom.py` 守护进程每 30 秒巡检时还会顺便比对 `wlan0` 和 `uap0` 的信道，一旦发现错位就自动重启 `pi-router-ap.service` 重新对齐。

### 2. 内核态 NAT4 + 教育网 IPv6 加速（NAT66）

在校园网里折腾路由，**千万不要把 IPv6 弄丢了**。我用 `pi-router-netperf.sh` 实测单流与 8 流并发后发现，校园网原生分配的教育网 IPv6（`2001:250:...`）下载吞吐比 IPv4 快了足足 **3～4 倍**。

要让热点下面的手机和电脑也享受到这条高速通道，得跨过三个细节坑：

1. **`accept_ra=2` 不能漏**：Linux 一旦打开 `net.ipv6.conf.all.forwarding=1`，内核默认就会停止接收上游路由器的 IPv6 RA 通告，树莓派自己会丢掉教育网 IPv6 默认路由。必须显式给 WAN 口加上 `net.ipv6.conf.wlan0.accept_ra=2`（以及 `eth0`），才能边转发边保住上游 IPv6。
2. **ULA 内网 + 独立 `nftables` 表做 NAT66**：校园网只给树莓派下发单地址而非前缀委派（PD），所以这里给 `uap0` 配了一段私有 ULA 网段（公开脚本默认 `fd50:50::/64`），让 `dnsmasq` 通过无状态 RA 给下联设备分发 IPv6 地址，再用一张完全独立的 `nftables` 表 `inet pi_router` 做 IPv4 Masquerade、IPv6 NAT66、TCP SYN MSS 钳制，同时全局开启 `fq` + `tcp_bbr`。把规则完全隔离在独立表里有个很大好处：**绝不会误删或冲突树莓派上原有的 Tailscale 防火墙规则**。
3. **绕开校园网对 IPv4:53 的 DNS 过滤**：部署完我用自写的 `pi-router-v6check.sh` 跑统计，发现一开始下联设备竟然还是在走 IPv4。排查后才发现校园网对常规 IPv4 的 53 端口有过滤（像 `223.5.5.5`、`119.29.29.29` 基本超时），导致很多域名拿不到 `AAAA` 记录。把 `dnsmasq` 改成 `no-resolv` + `all-servers` 并行查询 IPv6 上游 DNS（`2400:3200::1`、`2400:3200:baba::1`、`2001:4860:4860::8888`，辅以 `114.114.114.114`）并开 8192 条本地缓存后，`AAAA` 记录秒回，下联设备绝大部分流量顺滑切进了教育网 IPv6 主通道。

### 3. 无人值守与出门远程 SSH 回家

整套服务交给两个 `systemd` 单元托管：

- `pi-router-ap.service`：负责虚拟口 `uap0`、内核参数、`nftables` 规则、专属 `dnsmasq` 实例与 `hostapd` 热点；
- `campus-drcom.service`：每 30 秒做一次外网连通性巡检，掉线自动重登 Dr.COM、换信道自动对齐热点，并把实时状态写入 `/run/pi-router/status.json`。

树莓派上原本就跑着 Tailscale。得益于校园网原生公网 IPv6，Tailscale 经常可以直接完成 P2P 打洞直连。哪怕人已经离开宿舍回家了，打开电脑终端一条 `ssh` 就能连回宿舍里的树莓派，随时看当前热点的在线设备和流量统计：

![远程 SSH 登录树莓派 4B 查看 uap0 热点在线设备与收发流量的终端截图](./terminal-status.jpg)

## 四、实测体验与硬件已知天花板

日常使用这套方案共享校园网非常省心：手机、电脑、平板统一连进树莓派的 5GHz 热点，再也不用反复弹认证页，刷视频、拉镜像走教育网 IPv6 都很顺畅，多台设备同时在线也只占校园网 1 个认证名额。

不过有一处硬件物理瓶颈也得如实写出来：树莓派 4B 板载的是 1×1 SISO 的 SDIO 无线模组，如果两台设备同时连在 `uap0` 热点下做**局域网 P2P 大文件互传**，数据要经历「设备 A → 树莓派 → 设备 B」的无线进无线出双跳，实测传输极限在 **2.6～4 MB/s** 左右。日常共享外网完全无压力，但如果你有高频内网大文件互传需求，建议两台设备直连，或者给树莓派插一张 USB 3.0 无线网卡把热点口分担出去。

## 五、下载与一键部署指南

我已经把整套脚本和运维手册做了彻底脱敏，去掉了个人账号、宿舍配置和私密参数，既开源在 GitHub 仓库，也打包成轻量压缩包放在站内供直接下载：

- [GitHub 仓库（NorthenCedar/pi-campus-router）](https://github.com/NorthenCedar/pi-campus-router)
- <a href="/downloads/pi-campus-router.zip" download>下载树莓派校园网路由部署包（pi-campus-router.zip）</a>

压缩包内包含 `config.env.example`、`setup_pi_router.sh`、`pi-router-ap.sh`、`campus_drcom.py`、`pi-router-v6check.sh`、`pi-router-netperf.sh` 以及完整的中文 `README.md`。

### 快速部署步骤（Raspberry Pi OS / Debian + NetworkManager）

1. 将压缩包上传到树莓派并解压：

```bash
unzip pi-campus-router.zip
cd pi-campus-router
```

2. 复制配置模板并填入你自己的校园网与热点信息：

```bash
cp config.env.example config.env
nano config.env
```

按注释填写 `CAMPUS_SSID`、`CAMPUS_PASS`（若校园网为无密码开放 Wi-Fi 可留空）、`PORTAL_USER`、`PORTAL_PASS` 以及你自己设定的 `AP_SSID` 和 `AP_PASS`（至少 8 位）。

> **非安大高校如何适配**：模板里默认的 `PORTAL_HOST` / `PORTAL_PORT` / `PORTAL_AC_IP` 为安徽大学 Dr.COM 参数。如果你所在学校同样是 Dr.COM `eportal` 门户，用浏览器开发者工具抓一次登录请求，把对应参数填进 `config.env`（必要时微调 `campus_drcom.py` 里的查询字段和 `WAN_IP_PREFIX`）即可复用整套并发路由与 IPv6 加速。

3. 执行一键安装脚本（如果树莓派部署当下没有外网，可预先把 `hostapd` 与 `dnsmasq` 的 `.deb` 放进同级 `debs/` 目录走离线安装）：

```bash
sudo bash setup_pi_router.sh
```

脚本会自动安装依赖、配置 NetworkManager 忽略 `uap0`、开启 IP 转发与 TCP BBR、注册并启动两个 `systemd` 服务，并在后台切往校园网（优先 5GHz）完成首次登录。等待 10 秒左右即可搜索并连上你设置的 5GHz 热点。

### 常用状态自检命令

```bash
# 查看 Dr.COM 认证状态、WAN IP 与当前信道
cat /run/pi-router/status.json

# 查看连上热点的设备租约
cat /run/pi-router/dnsmasq.leases

# 查看下联设备 IPv4 / IPv6 流量占比与 AAAA 解析
sudo pi-router-v6check.sh

# 复测校园网 IPv4 / IPv6 单流与多流吞吐
pi-router-netperf.sh
```

更多修改配置、临时关闭热点以及彻底卸载恢复初始状态的命令，都整理在压缩包里的 `README.md` 中。如果你在别的高校校园网适配时遇到了新的门户协议或坑，也欢迎直接在下面留言交流。
