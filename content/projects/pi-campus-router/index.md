---
title: 树莓派 4B 校园网单卡并发路由
summary: 用一块树莓派 4B 解决宿舍校园网反复网页认证和终端数限制：单网卡 5GHz AP+STA 同频并发、Dr.COM 无人值守保活、教育网 IPv6 NAT66 加速，出门也能远程 SSH 回家。
tagline: 一块小板子，接管整间宿舍的校园网。
category: NETWORK
status: 已完成
order: 5
tags:
  - 树莓派
  - 校园网
  - IPv6
  - 软路由
visual: image
effect: develop
images:
  - src: ./cover.jpg
    alt: 远程 SSH 登录树莓派 4B 查看 uap0 热点在线设备与收发流量的终端实拍
links:
  - label: 看看折腾过程与部署教程
    href: /posts/pi-campus-router/
  - label: 查看 GitHub 仓库
    href: https://github.com/NorthenCedar/pi-campus-router
  - label: 下载脱敏部署包 (.zip)
    href: /downloads/pi-campus-router.zip
preview: {}
---
宿舍校园网每次连接都要弹网页认证，还限制同时在线设备数量。最初我试过在 ESP32-S3 桌宠固件里挂钩 lwIP 手写 512 槽 IPv4 NAPT，虽然跑通了零丢包上网，但受限于单天线 2.4GHz 的物理带宽上限，最后把桌宠无损还原，改用桌边的树莓派 4B 来做这套正式方案。

整套脚本只靠树莓派 4B 板载的 `brcmfmac` 单网卡就能同时连 5GHz 校园网并同频广播 `uap0` 热点；内核态通过独立 `nftables` 表完成 IPv4 NAT 与教育网 IPv6 NAT66（不干扰已有 Tailscale），并由 Python 守护进程每 30 秒巡检 Dr.COM 登录状态和自动对齐信道。现在宿舍里手机、电脑、平板连上热点就能免认证走高速 IPv6 上网，出门在外也能借着 Tailscale 直接 SSH 回来看状态。
