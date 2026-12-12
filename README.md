# EVE 视频榜（EVE Video Ranking）

玩家独立维护的 **EVE Online（端游及手游《无烬星河》）B 站历史热门视频榜**，参考 [lmy414/weekly-production](https://github.com/lmy414/weekly-production) 的计分体系，提供公开公式计分和多格式数据导出。

友情链接：[EVE 工具箱](https://tools.xn--eve-0i3e503eduh.top/) · [EVE 梗指南](https://xn--eve-0i3e503eduh.top/)

## 开发历程

从最初的计分管线和分享图工坊，到历史主榜、移动端适配、观前导览和榜单观察，这个网站是按这些阶段逐步做起来的。

[查看完整提交历史](https://github.com/sangshineboy/eve-video-ranking/commits/main)，按原开发阶段顺序保留从最初架构到当前版本的逐步提交。

## 核心特性

1. **严格透明的综合计分引擎（`aigirl-weekly-score-v1`）**
   - 完整实现周刊哔哩哔哩排行榜 #852 主榜公式：`S = (V × P × A + R × B × 50 + K × C × 20 + F × C) × D`。
   - 严格采用十进制 `ROUND_HALF_UP`（`P/D` 三位、`B/C` 两位、`A` 保留原精度、`S` 取整），同分按区分大小写的 BV 号字典升序排列；点赞与分享单列展示。
2. **EVE 历史热门视频榜**
   - 经人工复核收录 B 站 EVE 端游及手游视频。榜单注明当期收录数量和快照时间，得分反映样本中的互动热度。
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
- 页脚展示今日访问量、总访问量和总访问人数（今日按北京时间 UTC+8 划分，缺失值显示为「—」）。正式站点优先使用配置的 `VITE_VISITOR_API_URL`；未配置时通过 Vercount 统计正式域名数据——仅在页面前台可见且满足首次访问、跨北京时间零点或距上次成功上报满 30 分钟时发送一次 `POST` 计数上报（使用 `localStorage` 本地去重，请求不携带 Cookie/Referer），冷却期内或上报失败时自动降级为只读 `GET` 查询。本地预览优先读取本机统计服务，不可用时仅通过只读 `GET` 预览正式站点汇总，不上报访问。

## 快速开始

- **Windows 一键本地预览**：直接双击项目根目录的 `启动新伊甸视频榜.bat`（自动检测 `dist/index.html`，缺失时自动构建；固定绑定本地端口 `127.0.0.1:4179`，已运行时自动复用并重新打开浏览器，保护 `localStorage` 本地偏好不丢失；关闭命令行窗口即停止服务）。
- **Windows PowerShell 提示**：若默认执行策略拦截 `pnpm`，将下方命令中的 `pnpm` 替换为 `pnpm.cmd` 即可。

```bash
# 1. 安装依赖
pnpm install

# 2. 运行计分与分类单元测试
pnpm test

# 3. 从 data/ 生成网站数据、Excel、Markdown 与 episode.json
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
│   └── snapshots/
│       └── 2026-11-25-alltime.json   # B 站实测指标快照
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

## 玩家精选与网站版本

首页默认展示 `data/picks.json` 中按 BV 号登记的作品，值为站长短评。常规精选要求播放量超过 2 万，特选作品可在 `data/editorial.json` 中单独设置 `pick_exception: true`。精选与热门总榜使用同一计分公式。达到 10 万播放的作品保留总榜名次，其余仅显示「精选」。使用 `?scope=all` 打开热门总榜。隐藏 UP 主按作者显示名匹配，保存在当前浏览器，仅影响首页两个视图。榜单观察、顶部统计和导出仅使用热门总榜数据。

网站版本取自 `package.json`。从 v2.0.0 开始，第一位表示首页定位或结构变化，第二位表示新增功能，第三位表示修复。发布前手动更新版本号。每次构建另生成 `dist/version.json`，部署时随整个 dist 一起更新。页脚在加载及窗口重新聚焦时比对当前站点的构建标识，不查询 Git 仓库。

- v2.0.0 默认展示玩家精选，支持切换完整榜、隐藏作者及检查部署版本。
- v1.0.0 以历史热门视频全榜作为首页。
