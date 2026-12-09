---
title: 模拟打字台（AutoTyper）
summary: Windows 原生 SendInput 逐字模拟录入工具：不走剪贴板、无视网页禁粘贴与输入法干扰，支持自然/极速/拟真节奏预设、窗口置顶、全局 Esc 急停与断点继续打字，附纯 PowerShell 零依赖脚本备选。
tagline: 不能粘贴的输入框，让它替你一字一字敲进去。
category: TOOL
status: 已完成
order: 7
tags:
  - Windows
  - 模拟打字
  - 效率工具
  - 桌面端
visual: image
effect: stack
images:
  - src: ./cover-main.jpg
    alt: 模拟打字台桌面端主界面：左侧深色亚克力节奏预设栏与右侧待录入正文编辑区
  - src: ./cover-typing.jpg
    alt: 模拟打字台置顶窗口向记事本实时逐字录入英文长文的运行演示
links:
  - label: 看看实现过程与细节
    href: /posts/auto-typer/
  - label: 查看 GitHub 仓库
    href: https://github.com/NorthenCedar/auto-typer
  - label: 下载桌面版 (.exe · 17.1 MB)
    href: https://pub-3fbbf469ae374bcab05008f594ec09bd.r2.dev/tools/auto-typer.exe
  - label: 下载纯脚本备选包 (.zip · 含 ps1 与 vbs)
    href: /downloads/auto-typer-scripts.zip
preview: {}
---

写作业或填表时经常会碰到「禁止粘贴」的网页输入框，自己手敲几千字既费时间又容易出错。于是顺手做了一款北杉风格的 Windows 桌面小工具「打字台」，底层直接调用 Win32 原生 `SendInput` 注入 Unicode 字符事件，不走剪贴板粘贴，也不受中英文输入法状态干扰。

## 桌面版（推荐 · 独立 exe）

直接下载下方的 **桌面版（`模拟打字台.exe`，约 17.1 MB）**，无需安装 Python 环境，双击即可运行（依赖 Windows 10/11 系统自带的 WebView2）：

- **四种打字节奏**：内置「自然打字（28ms）」「极速录入（8ms）」「拟真思考（55ms）」与「自定义参数」，支持开启随机微抖动与标点/换行微停顿，模拟真实敲击节奏。
- **窗口置顶与剪贴板一键导入**：点右上角「置顶」可让窗口悬浮在目标网页或编辑器旁边，方便随时盯着进度条与字数统计。
- **全局 `Esc` 急停 + 断点续打**：录入中途随时按键盘 `Esc`（或点「停止」）立刻暂停；切好焦点后点绿色 **「继续打字」** 按钮，就能无缝从刚刚停下的下一个字接着往下敲，无需重头再来（想重打点「重新开始」即可）。

### 使用步骤

1. 把要录入的文章粘贴进右侧文本框（或点「剪贴板导入」）。
2. 在左侧选好节奏预设，按需调整倒计时秒数（默认 3 秒）。
3. 点击右下角 **「开始模拟打字」**，在倒计时结束前用鼠标点一下目标网页的输入框，等待自动逐字录入完成即可。
4. 中途如需暂停，直接按 **`Esc`**；准备继续时点 **「继续打字」**，在倒计时内重新点回目标输入框光标位置即可接着打。

## 纯脚本备选包（零编译 · ps1 + vbs）

如果所在电脑不方便运行 `.exe`（例如杀软拦截或学校机房限制），可以下载下方的 **纯脚本备选包（`auto-typer-scripts.zip`）**，解压后包含两个纯文本脚本，完全基于 Windows 系统自带的 PowerShell 与 WinForms 运行：

- `启动模拟打字.vbs`：双击即可无黑框启动图形界面，最省事。
- `AutoTyper.ps1`：脚本本体，支持倒计时、字间隔调节、置顶与停止；若系统禁止双击 `.vbs`，也可以右键该 `.ps1` 选择「使用 PowerShell 运行」。

> 提示：纯脚本版底层走 `SendKeys`，开始录入前建议把输入法切到英文状态；中英文混排或长文场景更推荐使用桌面 `.exe` 版。
