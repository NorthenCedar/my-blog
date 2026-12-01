---
title: 手机互通（PhoneHub）
summary: 为解决 OPPO 互联强开 IPv4 转发与 Clash TUN 冲突而写的纯用户态 Windows 11 × Android 轻量互通工具：支持同 Wi-Fi 免装 App 与手机热点 TLS 1.3 自动切换，集成双向剪贴板、WebView2 相册互传、非抢焦验证码弹窗与快捷截图。
tagline: 不碰系统路由，也能把手机和电脑接顺手。
category: TOOL
status: 已完成
order: 6
tags:
  - Windows
  - Android
  - 跨设备
  - 轻量工具
visual: image
effect: lift
images:
  - src: ./phonehub-ui.jpg
    alt: 手机互通（PhoneHub）Windows 桌面端相册与文件浏览界面
links:
  - label: 看看实现过程与细节
    href: /posts/phone-hub/
  - label: 查看 GitHub 仓库
    href: https://github.com/NorthenCedar/phone-hub
preview: {}
---
原本使用的 OPPO 互联守护进程会周期性给网卡强行开启 IPv4 转发，与 Clash Verge（mihomo）TUN 模式同时开启时会触发回环风暴，导致全网超时、CPU 飙升和界面卡顿。彻底停用相关服务后，我按照「纯用户态、不改系统路由、不碰转发、不装虚拟网卡」的原则，编写了这套轻量跨设备互通工具。

同 Wi-Fi 下借助无窗口 `scrcpy`、独立端口 ADB 与指定物理 WLAN 网卡的 Win32 `dnsapi.dll` 原生 mDNS 发现，手机端免安装即可连接；手机开热点时则自动切换至配套的极简 Android 控制面板与 TLS 1.3 证书指纹固定通道。工具将双向剪贴板、WebView2 缩略图相册互传、右下角非抢焦验证码弹窗以及与 QQ 自动错峰的原生截图收拢在一个托盘中，配合 SHA-256 预编译 DLL 缓存与命名事件原生启动器实现快速响应。
