# 本地视频封面目录

确认可以使用封面后，将图片放入本目录，按 **BV 号命名**。构建脚本会自动识别本地封面。

- 支持格式：`.jpg`、`.jpeg`、`.webp`、`.png`
- 命名示例：
  - `BV1rx41147vd.jpg`
  - `BV1yAdYYLEwh.png`

放入图片后运行一次构建即可生效：

```powershell
pnpm.cmd run build
```

没有可用图片时，卡片会显示站内占位图。需要隐藏某条视频在榜单上的封面时，在 `data/editorial.json` 对应 BV 条目中设置 `hide_cover` 为 `true` 并重新构建部署。这个设置只控制榜单的封面展示。
