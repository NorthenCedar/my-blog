# 多光标页面搭建（备用归档）

> 归档日期：2026-12-08  
> 原用途：说说页（`/talks/`）的多光标协作搭建动画（七枚彩色光标逐字打字、整块拖拽、拉框拖图）。因风格偏向设计工具且下拉等待时间偏长，已从说说页下线并替换为「月相行波 + 滚风涟漪 + 流墨时间轨」，完整源码保留在此作为备用资源。

## 包含文件

- `talks-build.ts`：完整多光标搭建引擎（支持 `text` 逐字打字与 O(1) Caret 缓存、`carry` 整块拖拽、`rect` 拉框与缩略图落框、双向撤回与空闲低频漂移）。
- `talks-build-caret.test.ts`：原多行换行光标与 O(1) Caret 缓存回归测试。

## 复用 / 恢复方式

1. 将 `talks-build.ts` 拷回 `src/scripts/talks-build.ts`。
2. 在目标页面容器挂 `data-talks-build`，给需要参与搭建的块按类型标 `data-build="text"`、`data-build="carry"` 或 `data-build="rect"`。
3. 补上基础样式：
   - `:global(.tb-layer) { position: fixed; inset: 0; z-index: 8; pointer-events: none; }`
   - `html.build-ok [data-build] { opacity: 0; }`
   - `html.build-ok [data-build='text'] { width: fit-content; max-width: 100%; }`
   - `@media (prefers-reduced-motion: reduce) { html.build-ok [data-build] { opacity: 1; transform: none; clip-path: none; } }`
4. 在页面脚本的 `onPage` 中按需引入并调用 `initTalksBuild()`。
