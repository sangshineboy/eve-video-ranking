# 主持角色立绘替换指南

本目录存放「新伊甸视频榜」页面 Hero 放映室与公众号封面、榜单长图使用的主持形象（对应 `weekly-production` 的 `character` 素材包）。

## 如何一键替换为自己的角色立绘

1. 将你的透明背景立绘 PNG（建议高度 ≥ 900px，带透明通道）复制到本目录，例如：`public/assets/host/manuel.png`。
2. 打开根目录的 [`data/site-config.json`](../../../data/site-config.json)，将 `host.image` 修改为：
   ```json
   "image": "./assets/host/manuel.png"
   ```
3. 运行 `pnpm run data:build`（或直接启动 `pnpm dev` / `pnpm build`），网站首页、榜单长图和公众号 2538×1080 双裁切封面会自动使用新立绘！
4. 你也可以先在网站的 **「封面工坊」** 页面直接上传本地透明 PNG 实时预览裁切效果，满意后再保存到本目录。
