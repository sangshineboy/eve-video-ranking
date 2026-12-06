# 新伊甸视频榜（New Eden Video Ranking）

参考 [lmy414/weekly-production](https://github.com/lmy414/weekly-production) 理念与规则体系构建的 **EVE Online（端游 + 手游《无烬星河》）B 站热门视频排行榜**，集 **数据采集、公开公式计分、多格式导出、深空战术终端 HUD 榜单站、分享图与公众号双裁切封面工坊** 于一体。

出品署名：**EVE 曼努尔** · 联动项目：**EVE 梗指南**

## 核心特性

1. **严格透明的综合计分引擎（`aigirl-weekly-score-v1`）**
   - 完整实现周刊哔哩哔哩排行榜 #852 主榜公式：`S = (V × P × A + R × B × 50 + K × C × 20 + F × C) × D`。
   - 严格采用十进制 `ROUND_HALF_UP`（`P/D` 三位、`B/C` 两位、`A` 保留原精度、`S` 取整），同分按区分大小写的 BV 号字典升序排列；点赞与分享单列展示。
   - **双口径支持**：同时支持「全历史累计特辑（`cumulative`）」与「常规周榜 / 月榜净增量（`weekly_delta`）」——旧稿缺失期初快照或出现负净增量自动熔断复核，绝不静默清零或相减总分。
2. **开箱即用的真实 EVE 创刊总榜（69 条）**
   - 内置 2026-11-25 实测采集的 B 站高热 EVE 视频快照（端游 49 条 + 手游 20 条，自动剔除 15 条非 EVE 噪音），并为头部名场面整理了公开导语、内容类型与关联梗标签。
   - 一键输出 **网页数据源 JSON**、**多工作表 Excel (`.xlsx`)**、**Markdown 摘要 (`.md`)**，以及严格兼容 `weekly-production/episode-v1` 的 **`episode.json`**（方便日后直接接入视频合成管线）。
3. **EVE 深空战术终端 HUD 排行榜网站**
   - 默认采用深空暗色 + 星门青蓝 / 琥珀金 HUD 视觉，支持一键切换 **晨曦浅色模式**。
   - 包含 **Hero 放映室**、**Top 3 鎏金/钛银/熔铜荣誉领奖台**、**多维筛选主榜**（端游/手游、6 大内容板块、6 种排序、`/` 快捷检索）、**可展开的 P/A/B/C/D 系数与四项贡献占比面板**、**往期档案页** 与 **交互式综合得分试算器**。
4. **分享图与公众号双裁切封面工坊（纯前端 Canvas 2D 高清导出）**
   - **公众号单张母版封面（`2538 × 1080 JPEG`）**：严格遵循 `weekly-production v1.2.1` 规范，核心刊名、期号、标语与主持立绘锁定在正中央 `1080 × 1080` (`x = 729..1809`) 安全区，2.35:1 与 1:1 预览图均直接由编码后的同一张母版像素缩放/裁切生成。
   - **整期榜单长图（`1200px` 宽 PNG）** 与 **单条作品分享卡（`1200 × 1490 PNG`）**：支持深空/晨曦双主题、自由选 Top 10 / 15 / 25、默认关闭二维码（填入自有网址后可选开启）。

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
│   ├── site-config.json              # 品牌署名、主站外链、主持立绘路径配置
│   ├── editorial.json                # 人工公开导语、内容板块、平台复核与关联梗标签
│   ├── issues/
│   │   └── eve-alltime-001.json      # 创刊全历史累计特辑配置（支持追加多期周/月榜）
│   └── examples/
├── scripts/
│   ├── score.mjs                     # #852 计分、周期净增量、去噪与分类引擎
│   ├── xlsx-writer.mjs               # 零依赖 .xlsx 生成器
│   ├── build-data.mjs                # 统一构建脚本（生成站点 JSON + xlsx + md + episode.json）
│   ├── new-issue.mjs                 # 新建周榜 / 月榜期号配置向导
│   └── score.test.mjs                # 单元测试
├── exports/                          # 各期导出的 Excel / Markdown / episode.json
├── public/assets/host/               # 主持角色立绘目录（默认 EVE 全息舰长 SVG，可一键换 PNG）
└── src/                              # React 19 + TypeScript + Vite 6 + Tailwind v4 前端源码
```

## 日常运维：更新数据与发布新一期周榜 / 月榜

### 1. 采集新快照

- **命令行限速采集**（串行 ≥3.2 秒间隔，遇 403/412/429 立即熔断）：
  ```bash
  ```
- **浏览器控制台导出（免 412 风控，最稳）**：进入网站「计分与规则」页一键复制控制台脚本，在已登录的 B 站网页按 F12 执行，把下载的快照保存到 `data/examples/`。

### 2. 新增常规周期榜（周榜 / 月榜）

```bash
pnpm run issue:new -- --id eve-weekly-002 --number 002 --basis weekly_delta \
  --curr data/examples/2026-12-02.json \
  --begin 2026-11-25T00:00:00+08:00 --end 2026-12-02T00:00:00+08:00

pnpm run data:build
```

### 3. 一键替换主持角色立绘

将你的透明背景立绘 PNG 放入 `public/assets/host/`，然后修改 `data/site-config.json` 中的 `host.image` 路径即可；也可以先在网站「封面工坊」页上传本地 PNG 实时预览效果。

## 部署

`pnpm build` 产物为纯静态文件（位于 `dist/`，配置了 `base: './'`），可直接部署到 **GitHub Pages**、**Cloudflare Pages**、**Vercel**、**Netlify** 或任意静态托管平台。

---

Fly Safe o7


## 开发历史整理版

这个版本保留网站的开发过程。榜单和导出使用虚构示例数据。
