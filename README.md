# HTML-template

## 可爱风可视化 · 日志反馈版

- **完整提示词（可直接整段复制）：[PROMPT.md](PROMPT.md)** — v4.3 合并版：核心只负责把页面做好；全篇统一「不放角色插画」（含像素猫、ASCII 颜文字猫）；单 HTML 是默认交付而非铁律；日志 / 反馈是发布版才加的模块；文件指纹的两枚 SHA-256 是什么、怎么算、何时会变，直接写在 §5.1。
- **发布版增强模块：[PUBLISH-MODULE.md](PUBLISH-MODULE.md)** — 什么时候加日志与反馈、v1.0 怎么写、`cpk-meta` 字段、反馈路由与档案四块；草稿可只留接入位，发布版 v1.0 就带齐。
- **页面指纹与维护规则：[RULES.md](RULES.md)** — 两枚 SHA-256 的输入边界、何时要重算、日志与反馈必须带什么（摘要也已在 `PROMPT.md` §5.1 内嵌）；配套 `tools/fingerprint.py` 可核对或写回（只用 Python 标准库）。
- 主页面：[cute-visual-gallery/index.html](cute-visual-gallery/index.html)
- 使用说明：[cute-visual-gallery/README.md](cute-visual-gallery/README.md)
- 风格模板：提示词原文底稿 [cute-visual-gallery/STYLE-GUIDE-v3.2.md](cute-visual-gallery/STYLE-GUIDE-v3.2.md) ｜ 调参地图 [cute-visual-gallery/TEMPLATE-GUIDE.md](cute-visual-gallery/TEMPLATE-GUIDE.md)
- 十二个单页（从样张 A 开始，也可在画廊里切换）：[cute-visual-gallery/pages/A-soft-cream.html](cute-visual-gallery/pages/A-soft-cream.html)

> 如果是本地打开：请直接双击 `cute-visual-gallery/index.html`，或打开根目录的 `index.html`（会跳转到前一个文件）。直接打开文件夹 `cute-visual-gallery/` 时，浏览器的 `file://` 模式只会显示目录清单，不会自动加载页面。

## 反馈去哪里

- 本仓库的 13 个画廊页面 → `dongrikeaiknow/HTML-template` 的 Issues（顶栏「反馈」或右下角「页面档案 → 本页已有反馈」）。
- 云上观测站 → `dongrikeaiknow/bilibili-dongrikeai`；Minecraft → `dongrikeaiknow/Minecraft`；冬日星图 → `dongrikeaiknow/Winter-Star-Atlas`。
- 未登记专属仓库的新页面，或分享库 `dongrikeaiknow/dongrikeaiknow.github.io` 里的页面，兜底到 `dongrikeaiknow/issues`。
