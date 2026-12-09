# 保险库样式同步验收

- 日期：2026-12-09
- 验收对象：`main` 工作区（未提交）
- 参照来源：`~/Documents/ObsidianVaults/Main/site`（2026-08-15 从本仓分出）
- 预览方式：本地生产构建 `dist/`，无头 Chrome（CDP 设备模拟）
- 桌面视口：1280 × 900；移动视口：390 × 844（DPR 2）

## 结论

视觉验收通过。行内公式与文字基线对齐，单独成段公式居中，暗色主题打印为白纸深字，目录列数随宽度单调变化，中文小标签统一为 12px 无衬线。

## 验收记录

| 项目 | 测量 | 结果 |
| --- | --- | --- |
| 行内公式基线 | 4 篇、桌面与移动：修复前每个公式低 3.4–3.8px；修复后中位数 0.1–0.3px，最大 1.06px | 通过 |
| 行内公式裁切 | 容器改为贴合 SVG 后，193 个公式中 7 个笔画超出容器 ≤0.77px，4 倍截图看不出缺损 | 通过 |
| 单独成段公式 | limits 10 个：修复前全部靠左（偏离中线 74–291px），修复后偏差 0 | 通过 |
| 首页目录列数 | 920 视口链接宽 155px → 317px（同一位置），800–1280 两列，761 以下单列，无反转 | 通过 |
| 词条编号 | 12px 等宽下「11.10」原超出 34px 列 2.1px，列宽改 38px 后余 1.9px | 通过 |
| 主题跟随系统 | 无存值时浅色偏好→白色、深色偏好→黑色；手选后不再跟随 | 通过 |
| 暗色主题打印 | 白纸深字，插图不反色，大纲与跳转链接不出现 | 通过 |
| 插图反色 | 375 张在用 SVG 只含灰度十六进制色与 white/none，无 rgb()/hsl()，正文无位图 | 通过 |

## 自动化检查

- `npm run test:unit`：196 通过
- `npm run build -- --force`（管线改动后）与普通 `npm run build`：通过，含渲染内容门禁
- `npm run check:public-release`：通过
- `DEV_SMOKE_BASES=/algebrica-zh/ npm run test:smoke`：通过

## 截图

- [词条首屏（桌面）](screenshots/style-sync-article-desktop.png)
- [词条底部：图谱、署名、章节导航、页脚（桌面）](screenshots/style-sync-article-bottom-desktop.png)
- [旁注（桌面）](screenshots/style-sync-sidenote-desktop.png)
- [首页目录 920 宽](screenshots/style-sync-home-920.png)
- [分类页（桌面）](screenshots/style-sync-category-desktop.png)
- [词条首屏（手机）](screenshots/style-sync-article-mobile.png)
- [词条首屏（手机，暗色）](screenshots/style-sync-article-mobile-dark.png)
- [单独成段公式（手机）](screenshots/style-sync-standalone-mobile.png)
- [菜单展开（手机）](screenshots/style-sync-menu-mobile.png)
- [分类页（手机）](screenshots/style-sync-category-mobile.png)
- [暗色主题打印](screenshots/style-sync-print-dark.png)

## 补充：原暂缓的三项（同日）

| 项目 | 测量 | 结果 |
| --- | --- | --- |
| 粗体内行内公式 | 现有内容 0 处；在页面里把公式移入 strong 测：inline-block，基线偏差 ≤0.51px；人为放宽到 80ex 后在 390 宽下可横向滚动，右缘对齐正文列，页面无溢出 | 通过 |
| 导语成节 | 首个二级标题前的内容单独成节，MathJax 样式块不再打断分节；现有 300 篇产物无导语，分节结构不变；新增单测 | 通过 |
| 菜单面板限高 | 390 × 844 竖屏面板底边 384，不滚动；844 × 390 横屏底边 372，面板内滚动（内容 317 / 可视 300） | 通过 |

- `npm run test:unit` 197 通过；`npm run build -- --force` 通过
- [菜单横屏](screenshots/style-sync-menu-landscape.png)

## 未覆盖边界

- 未在真机与 Safari 上验证；移动端为 Chrome 设备模拟。
- 未验证 GitHub Pages 线上部署。
- 旁注在分节末尾时其下方留白较大，属原有浮动布局，本次未改。
