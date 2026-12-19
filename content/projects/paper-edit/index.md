---
title: 纸上 · PDF 编辑器（PaperEdit）
summary: 因为找不到顺手的 PDF 调整工具而自研的 Windows 本地离线编辑器：原位改字与段落排版、RapidOCR + 本地 LaMa AI 修复改图中文字、规则表格编辑、全文查找替换与异常自动恢复，解压即用零联网。
tagline: 想改一页 PDF，不该先交会员费再把文件传上云。
category: TOOL
status: 已完成
order: 9
tags:
  - Windows
  - PDF编辑
  - 离线工具
  - 桌面端
visual: image
effect: lift
images:
  - src: ./cover.jpg
    alt: 纸上 PDF 编辑器桌面端主界面：左侧深色亚克力工具栏与页面缩略图，中间暖纸色工作区选中插画中的「湖畔漫步」文字，右侧同步显示识别与修复面板
links:
  - label: 看看实现过程与细节
    href: /posts/paper-edit/
  - label: 查看 GitHub 仓库
    href: https://github.com/NorthenCedar/paper-edit
  - label: 下载免安装版 (.zip · 375 MB)
    href: https://github.com/NorthenCedar/paper-edit/releases/latest/download/PaperEdit-v0.8.0-win64.zip
  - label: 查看发布页 (v0.8.0)
    href: https://github.com/NorthenCedar/paper-edit/releases/tag/v0.8.0
preview: {}
---

想改份 PDF 里的几个字、调个表格行高，或者把扫描件和图片里的文字换掉，要么得把隐私文档传上在线网站面对付费墙和水印，要么装上臃肿的商业套件还容易揉乱字体。于是干脆自己用 **Python 3.12 + PySide6 + PyMuPDF + RapidOCR + 本地 LaMa ONNX** 做了这款北杉风、零联网的 Windows 桌面 PDF 编辑器 **「纸上（PaperEdit）」**。

- **原位改字与段落排版**：优先复用同页横排字形，缺字与 OCR 文字按轮廓估计匹配系统字体；支持段内跨行拖选、局部加粗/字色、智能排版与自动续页。
- **扫描件 / 图中文字 / 转曲字**：内置离线 RapidOCR 与本地 LaMa 修复模型（`lama_fp32.onnx`），提供「智能修复 / AI 精细 / AI 笔画 / AI 整框」等模式与「按住看原稿」对比。
- **全文查找替换（v0.8）**：`Ctrl+F` / `Ctrl+H` 同时搜普通文字、扫描件、嵌入图片与转曲字，替换前弹出前后对照预览，确认后在副本上整批提交为一次撤销。
- **表格、对象与页面管理**：单击改表格单元格、拖动内部分隔线、增删行列；支持拖动文本块与独立图片、缩略图拖拽排序/插页/合并与透明底插图。
- **安全离线、解压即用**：`Ctrl+S` 始终另存副本并带本地异常自动恢复；GitHub Release 免安装压缩包已内置全部环境与修复模型，解压双击 `PaperEdit.exe` 即可上手（内置两页练习册，可直接点击体验）。
