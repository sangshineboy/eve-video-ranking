# EVE 视频榜（EVE Video Ranking）

玩家独立维护的 **EVE Online（端游及手游《无烬星河》）B 站历史热门视频榜**，参考 [lmy414/weekly-production](https://github.com/lmy414/weekly-production) 的计分体系，提供公开公式计分和多格式数据导出。

友情链接：[EVE 工具箱](https://tools.xn--eve-0i3e503eduh.top/) · [EVE 梗指南](https://xn--eve-0i3e503eduh.top/)

## 核心特性

1. **严格透明的综合计分引擎（`aigirl-weekly-score-v1`）**
   - 完整实现周刊哔哩哔哩排行榜 #852 主榜公式：`S = (V × P × A + R × B × 50 + K × C × 20 + F × C) × D`。
   - 严格采用十进制 `ROUND_HALF_UP`（`P/D` 三位、`B/C` 两位、`A` 保留原精度、`S` 取整），同分按区分大小写的 BV 号字典升序排列；点赞与分享单列展示。
2. **EVE 历史热门视频榜**
   - 基于关键词检索和人工复核收录 B 站 EVE 端游及手游视频。榜单注明当期收录数量和快照时间，得分反映样本中的互动热度。
   - 本期收录累计播放量达到 10 万的视频。公开简介为 50–150 字的观前导览，介绍题材和观看切入点，并引导读者观看原片。
   - 一键输出 **网页数据源 JSON**、**多工作表 Excel (`.xlsx`)**、**Markdown 摘要 (`.md`)**，以及兼容 `weekly-production/episode-v1` 的 **`episode.json`**。
3. **EVE 深空战术终端 HUD 排行榜网站**
   - 默认采用晨曦浅色模式，支持一键切换 **深空暗色模式**（星门青蓝 / 琥珀金 HUD 视觉）。
   - 主榜支持端游与手游筛选、6 种排序和 `/` 快捷检索，可查看 P/A/B/C/D 系数及贡献拆解。计分规则页提供交互式试算器。
4. **视频封面与分享图**
   - 榜单默认直连 B 站 CDN 封面（仅采用符合规则的 B 站 HTTPS 图片地址），用于识别原片并导流；加载失败时自动显示站内自制占位图。分享图始终使用自制占位图。权利人可通过 `hide_cover` 隐藏对应封面。详见[封面维护说明](public/assets/covers/README.md)。

## 素材、反馈与访问统计

- 本站为玩家独立维护的非官方项目。项目代码采用 [GNU General Public License v3.0](LICENSE)。第三方封面、截图、视频、商标和游戏素材的权利归各自权利人，使用范围依其授权或适用条款确定。使用 EVE 官方素材前，查阅 [EVE Online 内容创作条款](https://support.eveonline.com/hc/en-us/articles/8563917741084-EVE-Online-Content-Creation-Terms-of-Use)。
- 若需更正数据、简介或分类，或希望网站替换、隐藏封面或条目，请附上 BV 号或原片链接。反馈视频发布后可优先在 B 站评论区留言，目前可加入 [QQ 群 684345223](https://qm.qq.com/q/EPRc1bJbCU)，也可在 [GitHub Issues](https://github.com/sangshineboy/eve-video-ranking/issues/new) 留言。公开反馈请隐去私人信息。网站展示、已发布的构建与 Git 历史需要分别处理。
- 反馈视频发布后，将核验过的 B 站视频地址填入 `data/site-config.json` 的 `feedback.video_url`，再重新构建部署。
- 维护者可在 `data/editorial.json` 中更正文案，将视频 BV 号加入 `excluded_bvids` 以从当前榜单隐藏整条记录，或为对应 BV 号设置 `hide_cover: true` 隐藏封面（改用占位图）。变更会在重新构建和部署后生效。
- 页脚的「隐私与 Cookie」面板介绍主题、显示偏好及站点说明确认所用的浏览器存储。访客统计默认关闭，配置统计服务后由访客自行选择是否启用。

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
├── public/assets/covers/             # 封面维护说明，站点构建跳过此目录
├── cover-archive/                    # 可选的本机归档，Git 和站点构建均忽略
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

## 开发时间线

- **2026-12-06 · 从计分工具到完整站点**。先把计分、规则说明和分享图工坊接起来，让读者能理解榜单分数。
- **2026-12-06 · 让网站更容易打开**。加入 Windows 双击启动器，并调整手机端布局，让本地预览和移动浏览都能用。
- **2026-12-06 · 明确代码如何分享**。加入 GPLv3 许可。
- **2026-12-06 · 确立历史主榜**。把早期页面收敛为历史主榜，独立展示友情链接，并确立默认浅色布局。
- **2026-12-07 · 把主榜做成可长期浏览的页面**。拆开独立页面，打通主题偏好，加入单排、双排和桌面三排。
- **2026-12-07 · 改进手机端使用**。优化榜单筛选和移动浏览，并把友情链接改成弹窗入口。
- **2026-12-07 · 把榜单做成选片导览**。加入原创观前导览和站点说明，优化去 B 站原片的路径。
- **2026-12-07 · 补齐启动器故障提示**。为 Windows 预览补上环境检查和更清楚的报错。
- **2026-12-08 · 分别处理网页封面与导出素材**。加入封面授权和隐藏配置，完善自制占位图与浏览体验。
- **2026-12-09 · 加入榜单观察**。用年份、题材和创作者构成解释榜单样本，加上独立页头入口与隐私设置。
- **2026-12-09 · 统一样式与站点名称**。统一为 EVE 视频榜，继续调整卡片封面和响应式布局。

这条分支按原顺序整理，保留原提交日期。可从前端、布局、导览和计分实现回看每个阶段。
