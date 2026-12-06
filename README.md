# 新伊甸视频榜（New Eden Video Ranking）

参考 [lmy414/weekly-production](https://github.com/lmy414/weekly-production) 计分体系构建的 **EVE Online（端游 + 手游《无烬星河》）B 站历史热门视频排行榜**，集 **公开公式计分、多格式数据导出、深空战术终端 HUD 榜单站与作品分享图导出** 于一体。

友情链接：[EVE 工具箱](https://tools.xn--eve-0i3e503eduh.top/) · [EVE 梗指南](https://xn--eve-0i3e503eduh.top/)

## 核心特性

1. **严格透明的综合计分引擎（`aigirl-weekly-score-v1`）**
   - 完整实现周刊哔哩哔哩排行榜 #852 主榜公式：`S = (V × P × A + R × B × 50 + K × C × 20 + F × C) × D`。
   - 严格采用十进制 `ROUND_HALF_UP`（`P/D` 三位、`B/C` 两位、`A` 保留原精度、`S` 取整），同分按区分大小写的 BV 号字典升序排列；点赞与分享单列展示。
2. **全历史热门视频完整主榜（69 条）**
   - 内置 2026-11-25 实测采集的 B 站高热 EVE 视频快照（端游 49 条 + 手游 20 条，自动剔除 15 条非 EVE 噪音），并为头部名场面整理了公开导语、内容类型与关联梗标签。
   - 一键输出 **网页数据源 JSON**、**多工作表 Excel (`.xlsx`)**、**Markdown 摘要 (`.md`)**，以及兼容 `weekly-production/episode-v1` 的 **`episode.json`**。
3. **EVE 深空战术终端 HUD 排行榜网站**
   - 默认采用晨曦浅色模式，支持一键切换 **深空暗色模式**（星门青蓝 / 琥珀金 HUD 视觉）。
   - 聚焦 **历史视频完整主榜**（端游/手游、6 大内容板块、6 种排序、`/` 快捷检索）、**可展开的 P/A/B/C/D 系数与四项贡献占比面板**、**交互式综合得分试算器** 与 **榜单长图/单条作品分享卡导出**。
4. **本地封面自动识别**
   - 将截取或保存的 B 站视频封面按 `<BV号>.jpg` / `.jpeg` / `.webp` / `.png` 放入 `public/assets/covers/`，执行构建后自动显示到主榜与分享图中；未放置封面的条目自动渲染 EVE 战术雷达占位图，零破图。

## 快速开始

- **Windows 一键本地预览**：直接双击项目根目录的 `启动新伊甸视频榜.bat`（自动检测 `dist/index.html`，缺失时自动构建；固定绑定本地端口 `127.0.0.1:4179`，已运行时自动复用并重新打开浏览器，保护 `localStorage` 本地偏好不丢失；关闭命令行窗口即停止服务）。
- **Windows PowerShell 提示**：若默认执行策略拦截 `pnpm`，将下方命令中的 `pnpm` 替换为 `pnpm.cmd` 即可。

```bash
# 1. 安装依赖
pnpm install

# 2. 运行计分与分类单元测试
pnpm test

# 3. 从示例数据生成网站数据、Excel、Markdown 与 episode.json
pnpm run data:build

# 4. 启动本地开发服务器
pnpm dev

# 5. 构建可部署的纯静态站点（输出至 dist/）
pnpm build
```

## 目录结构

```text
eve-video-ranking/
├── data/
│   ├── site-config.json              # 站点名称、友情链接与分享二维码配置
│   ├── editorial.json                # 人工公开导语、内容板块、平台复核与关联梗标签
│   ├── issues/
│   │   └── eve-alltime-001.json      # 历史总榜配置
│   └── examples/
├── public/assets/covers/             # 本地视频封面目录（按 <BV号>.jpg/.png 命名即自动加载）
├── scripts/
│   ├── score.mjs                     # #852 计分、去噪与分类引擎
│   ├── xlsx-writer.mjs               # 零依赖 .xlsx 生成器
│   ├── build-data.mjs                # 统一构建脚本（生成站点 JSON + xlsx + md + episode.json）
│   ├── serve-dist.mjs                # 固定端口轻量静态服务脚本
│   └── score.test.mjs                # 单元测试
├── exports/                          # 自动导出的 Excel / Markdown / episode.json
└── src/                              # React 19 + TypeScript + Vite 6 + Tailwind v4 前端源码
```

## 部署

`pnpm build` 产物为纯静态文件（位于 `dist/`，配置了 `base: './'`），可直接部署到 **GitHub Pages**、**Cloudflare Pages**、**Vercel**、**Netlify** 或任意静态托管平台。

---

Fly Safe o7


## 开发历史整理版

这个版本保留网站的开发过程。榜单和导出使用虚构示例数据。
