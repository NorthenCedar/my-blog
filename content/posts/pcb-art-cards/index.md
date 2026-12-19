---
title: 用嘉立创免费沉金券，把喜欢的角色画成 PCB 收藏卡
date: 2026-12-18
summary: 开源三款 90×60mm 白油沉金二次元 PCB 收藏卡（多萝西、大河、薇尔莉特），支持正反面切换与放大预览，附工程与 Gerber 下载。
tags: [项目, 工具, 教程]
draft: false
cover: ./cover.png
coverAlt: 《明日方舟》多萝西 90×60mm 白色阻焊黑色丝印局部沉金 PCB 收藏卡正面效果
---

最初是想趁着嘉立创的沉金打样券，把喜欢的角色画成一套实体 PCB 收藏卡——尺寸统一做成 **90 × 60 mm、板厚 1.6 mm、R2 圆角**，用白色阻焊做纸底、黑色丝印刻画线条，再用阻焊开窗露铜沉金点出金色字母、光环、火漆与纹样。

> **打样费用与用券规则提醒**：嘉立创现在的 **2～6 层沉金板限每月免费打样 1 次**（沉金露铜面积需 **≤ 整板面积的 20%**；上月实付 ≥ 20 元且已发货可领「通用券」，否则仅限嘉立创 EDA 原生工程用的「EDA 专用券」）。同时官方规则明确**开源文件、克隆工程不适用免费打样券**——如果你直接下载本仓库的 Gerber 或工程下单，实际费用请以嘉立创下单页计价为准。

这次先整理并开源三款作品：**《明日方舟》多萝西（Dorothy）**、**《龙与虎》逢坂大河（Taiga）** 和 **《紫罗兰永恒花园》薇尔莉特（Violet）**。全部源工程（嘉立创 EDA 专业版 `.epro2`）、双面 `Gerber` 制板文件、高清预览图与本地分层预览页已经同步整理到 GitHub 开源仓库：[NorthenCedar/pcb-art-cards](https://github.com/NorthenCedar/pcb-art-cards)，本文下方也直接提供了站内文件下载和正反面交互预览。

## 一、多萝西实物先到了：白油 + 局部沉金到底长什么样？

目前三款里只有**多萝西（Fine 精细版）**先从嘉立创打样到货，先放两张键盘上随手拍的实物图（点击图片可以放大看细线与沉金反光）：

<div class="pcb-photo-grid">
<figure class="pcb-photo">

![多萝西白油局部沉金 PCB 收藏卡正反面实物实拍，上方为背面 Crime and Punishment，下方为正面 DOROTHY](./dorothy-real-pair.jpg)

<figcaption>正反面同框实拍：白油底色干净不发黄，细发丝与小号衬线字的黑丝印解析度相当扎实</figcaption>
</figure>
<figure class="pcb-photo">

![多萝西 PCB 收藏卡叠放倾斜视角实拍，展示白色阻焊与金色字母及星芒局部沉金镜面反光效果](./dorothy-real-stack.jpg)

<figcaption>斜着迎光叠放：局部沉金开窗区域带出镜面金属光泽，1.6 mm FR-4 拿在手里很有份量</figcaption>
</figure>
</div>

实际拿到手的感觉比电脑上的纯色模拟图还要惊艳一点：正面大字 `DOROTHY` 里的金色 `O` 与 `Y`、头顶无限光环、星芒细线，还有背面圣像轮廓与 `and` 字样，在转动角度时会反射出非常柔和细腻的淡金色光泽，配合哑润白油和纯黑丝印，摆在桌角或者夹在书页里当书签都很耐看。

## 二、三款作品正反面预览与文件下载

下面三张卡片都保留了真实板子的 **3 : 2 比例（90 × 60 mm）**，支持直接点按钮**切换正反面**，点击图片或「放大查看」可以弹出磨砂高清灯箱细看丝印与沉金细节（灯箱里也可以点击图片或按左右方向键直接翻面）。

### 1. 《明日方舟》多萝西 · Dorothy（Fine 精细版）

正面是长耳回眸、头顶无限光环与 `Rhine Lab / OPERATOR / DOROTHY FRANKS` 排版，背面是蒙面金色圣像、双鸽、百合与 `Crime and Punishment` 主题构图。预览图为 Gerber 回读生成的模拟沉金效果，实物已经打样验证通过。

<figure class="pcb-card">

![《明日方舟》多萝西 Fine 精细版 PCB 收藏卡正面模拟沉金效果](./dorothy-front.png)
![《明日方舟》多萝西 Fine 精细版 PCB 收藏卡背面模拟沉金效果](./dorothy-back.png)

<figcaption>《明日方舟》多萝西 · Fine 精细版（90 × 60 mm · 1.6 mm · R2 圆角 · 白色阻焊 / 黑色丝印 / 局部沉金）</figcaption>
</figure>

- **嘉立创 EDA 专业版源工程**：<a href="/downloads/pcb-cards/Dorothy-01-Fine.epro2" download>下载 Dorothy-01-Fine.epro2（719 KB）</a>
- **直接下单制板文件**：<a href="/downloads/pcb-cards/Dorothy-01-Fine-Gerber.zip" download>下载 Dorothy-01-Fine-Gerber.zip（666 KB，含双面图层无需镜像）</a>
- **GitHub 仓库目录**（含 SVG 矢量预览与本地 `Preview.html`）：[Dorothy/](https://github.com/NorthenCedar/pcb-art-cards/tree/main/Dorothy)

### 2. 《龙与虎》逢坂大河 · Taiga（Clean 清简版）

正面是大河怀抱金色掌中虎的坐姿构图，点缀虎尾、金色猫爪印与 `Palmtop Tiger / AISAKA TAIGA`；背面是头顶掌中虎回眸的 `TIGER` 与 `Tiny Tiger · Big Heart`。这款目前实物还没到，但源工程和双面 Gerber 已经全部导出完毕，想先打的朋友可以直接下载下单。

<figure class="pcb-card">

![《龙与虎》逢坂大河 Clean 清简版 PCB 收藏卡正面模拟沉金效果](./taiga-front.png)
![《龙与虎》逢坂大河 Clean 清简版 PCB 收藏卡背面模拟沉金效果](./taiga-back.png)

<figcaption>《龙与虎》逢坂大河 · Clean 清简版（90 × 60 mm · 1.6 mm · R2 圆角 · 白色阻焊 / 黑色丝印 / 局部沉金）</figcaption>
</figure>

- **嘉立创 EDA 专业版源工程**：<a href="/downloads/pcb-cards/Taiga-01-Clean.epro2" download>下载 Taiga-01-Clean.epro2（614 KB）</a>
- **直接下单制板文件**：<a href="/downloads/pcb-cards/Taiga-01-Clean-Gerber.zip" download>下载 Taiga-01-Clean-Gerber.zip（587 KB，含双面图层无需镜像）</a>
- **GitHub 仓库目录**（含 SVG 矢量预览与本地 `Preview.html`）：[Taiga/](https://github.com/NorthenCedar/pcb-art-cards/tree/main/Taiga)

### 3. 《紫罗兰永恒花园》薇尔莉特 · Violet（Fine 精细版 / Guard 开窗保护版）

正面是 `C.H. POSTAL COMPANY` 邮戳、机械义手捧着金色火漆信件的 `VIOLET Evergarden`，背面采用白西装侧颜、发间花饰与大写斜体 `DEAREST / Yours, always` 版本。这一款的 PCB 工程和双面 Gerber 也已经全部画好并导出，预览图为 Gerber 回读的模拟沉金效果，同时准备了两个独立版本按需选用：

- **Fine 精细版**：完整保留正反面四只眼睛的金色点缀，实测丝印到开窗最短距离约 `0.03 mm`（下单前记得核对生产稿是否裁切瞳孔与细线）；
- **Guard 开窗保护版**：黑色丝印完全一致，将开窗与丝印间距收窄保护到 `≥ 0.155 mm`（正面虹膜金色略收小、背面眼睛取消露金），防止工厂削切丝印更省心。

> **关于薇尔莉特眼睛的配色**：白油黑字沉金方案只有黑、白、金三种色阶，所以默认版把瞳孔做成了沉金点缀；**如果你想还原薇尔莉特标志性的蓝色眼睛，可以下载 `.epro2` 源工程后自行改成彩色丝印工艺！**

<figure class="pcb-card">

![《紫罗兰永恒花园》薇尔莉特 Fine 精细版 PCB 收藏卡正面模拟沉金效果](./violet-front.png)
![《紫罗兰永恒花园》薇尔莉特 Fine 精细版 PCB 收藏卡背面模拟沉金效果](./violet-back.png)

<figcaption>《紫罗兰永恒花园》薇尔莉特 · Fine 精细版（90 × 60 mm · 1.6 mm · R2 圆角 · 白色阻焊 / 黑色丝印 / 局部沉金）</figcaption>
</figure>

- **Fine 精细版源工程**：<a href="/downloads/pcb-cards/Violet-01-Fine.epro2" download>下载 Violet-01-Fine.epro2（570 KB）</a>
- **Fine 精细版制板文件**：<a href="/downloads/pcb-cards/Violet-01-Fine-Gerber.zip" download>下载 Violet-01-Fine-Gerber.zip（529 KB，含双面图层无需镜像）</a>
- **Guard 开窗保护版源工程**：<a href="/downloads/pcb-cards/Violet-01-Guard.epro2" download>下载 Violet-01-Guard.epro2（569 KB）</a>
- **Guard 开窗保护版制板文件**：<a href="/downloads/pcb-cards/Violet-01-Guard-Gerber.zip" download>下载 Violet-01-Guard-Gerber.zip（528 KB，含双面图层无需镜像）</a>
- **GitHub 仓库目录**（含 SVG、`Preview.html` 及原稿与两版对照 `Compare.html`）：[Violet/](https://github.com/NorthenCedar/pcb-art-cards/tree/main/Violet)

## 三、嘉立创沉金打样参数参考

拿到 `Gerber.zip` 后，在嘉立创下单助手里直接上传压缩包即可（每份 Gerber 都已经包含完整正反面图层，**不需要自己手动镜像背面**）。核心工艺选项照着下表勾就行：

| 下单参数 | 推荐选项 | 备注 |
| :--- | :--- | :--- |
| 板子层数 | **2 层** | 双面字符 + 双面阻焊开窗沉金 |
| 外形尺寸 | **90 × 60 mm（R2 圆角）** | Gerber 自带板框，在 100 × 100 mm 常见打样规格内 |
| 板材与厚度 | **FR-4 · 1.6 mm** | 手感最接近实体收藏卡 |
| 阻焊颜色 | **白色** | 干净白底，配黑丝印与金色开窗对比度最高 |
| 字符颜色 | **黑色** | 白色阻焊默认配黑字 |
| 表面处理 | **沉金（ENIG）** | 开源文件不适用免费打样券（2～6 层沉金每月限免 1 次且需沉金面积 ≤ 20%），实际费用以下单页计价为准 |
| 客编位置 | **建议选「不加客编」或「指定位置」** | 避免工厂订单号印到人物正面（多萝西背面左下角留了小块空白） |

> **打样前的小提醒**：多萝西精细版与薇尔莉特精细版都有部分细丝印离沉金开窗比较近，三款板子也都包含不少精细线条，提交审核前记得在嘉立创的下单预览图里再核对一遍生产稿（薇尔莉特若担心裁切可直接选用开窗保护版）；模拟图里的金色只用来示意开窗位置，实际金属反光和色温以工厂沉金实物为准。

## 四、开源地址与版权说明

- **GitHub 开源仓库**：[https://github.com/NorthenCedar/pcb-art-cards](https://github.com/NorthenCedar/pcb-art-cards)
- **本站造物台入口**：[二次元白油局部沉金 PCB 收藏卡](/forge/)

最后照例做好出处标注与声明：多萝西（Dorothy Franks）出自《明日方舟》（鹰角网络），逢坂大河（Aisaka Taiga）出自《龙与虎》（竹宫悠由子・J.C.STAFF），薇尔莉特（Violet Evergarden）出自《紫罗兰永恒花园》（晓佳奈・京都动画），相关角色与原作版权均归原作者与版权方所有。这里公开的 PCB 工程与 Gerber 文件**仅供个人学习排版工艺、交流与自用打样，请勿用于任何形式的商业贩售**。
