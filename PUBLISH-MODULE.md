# 发布版增强模块 · 页面档案 / 改版日志 / 反馈

> 配合 `PROMPT.md` v4.2 使用。核心提示词只管「把页面做好看、好读」；这份是给**要发布、分享、长期维护的页面**加装的发布模块。文件指纹的两枚 SHA-256 是什么、怎么算、何时会变，已直接写在 `PROMPT.md` §5.1。
>
> **一句话规则：草稿可以不做、只留接入位；发布版在 v1.0 就一次带齐，不要等 v1.1 再补日志和反馈。**

---

## 0. 什么时候装、v1.0 怎么写

| 版本 | 要不要显示页面档案 / 日志 / 反馈 | 做法 |
|---|---|---|
| 草稿 / 自己看的一次性页面 | 不必 | 不生成空按钮、空日志；只留接入位：语义清楚的 `<nav>`、主题按钮 `#themeBtn`、移动菜单 `#navLinks` 或 `#mobileMenu`、移动端菜单按钮 `#burger`、稳定锚点 `#top / #overview / #data / #notes / #words`。以后要发布时，再按本文接入。 |
| 发布版（上传 GitHub / 分享给他人 / 放进作品集） | **要，并且在 v1.0 就有** | v1.0 同时带页面档案、改版日志、反馈入口、`cpk-meta` 与正确路由。不要初版光秃秃，v1.1 才突然多出反馈。 |

- **v1.0 日志写什么**：写这一版主要做了什么，1–3 句/条目即可（内容、风格、数据、交互里最值得记的）。不需要为了显得有历史而编造更早版本；以后有真实改版再加 v1.1、v1.2。
- **可以暂时不写吗**：草稿只留接入位，不用写；发布版的初版日志不能空，但可以很短。
- **反馈不能是死按钮**：有专属 GitHub 仓库且启用 Issues → 去专属仓库；没有或属于分享库 `dongrikeaiknow/dongrikeaiknow.github.io` → 去统一库 `dongrikeaiknow/issues`；任何可达目标都没有时，只保留「复制反馈文案」。页面不自动提交，读者仍需在 GitHub 手动点 Create issue。

---

## 1. 页面元数据（`cpk-meta`）

发布版页面在 `</body>` 前、工具包脚本之前放一段不显示的 JSON：

```html
<script id="cpk-meta" type="application/json">
{
  "schema": 1,
  "kind": "stem",
  "pageId": "cute:sample:A-soft-cream",
  "title": "页面标题",
  "stem": "A",
  "stemName": "奶油云朵",
  "packages": [],
  "summary": "一句话说明这一页的风格和内容。",
  "version": "1.0.0",
  "updated": "2026-12-24",
  "sections": [{"id": "overview", "name": "本周概览"}],
  "changelog": [
    {"version": "1.0.0", "date": "2026-12-24", "title": "首次发布：……", "items": ["v1.0 主要做了什么，读者会看到什么。"]}
  ],
  "file": {"name": "A-soft-cream.html", "sha256": "页面核心（去掉页面档案块后的 HTML）的 SHA-256", "location": "仓库 · 页面位置", "repo": "GitHub 仓库（owner/repo）或 null", "path": "仓库内路径", "commit": null},
  "page": {"sha256": "再去掉脚本与样式后的正文 SHA-256，可选"},
  "feedback": {"repo": "本页专属反馈仓库 owner/repo 或 null", "fallbackRepo": "dongrikeaiknow/issues", "shareRepos": ["dongrikeaiknow/dongrikeaiknow.github.io"]}
}
</script>
```

- `kind` 可用 `stem`（主干样张）/ `package`（衍生包样张）/ `page`（普通页面）/ `collection`（合集外壳）；普通独立页面不要都写成「主干样张」。
- `changelog` 按新到旧排列；每次真正的改版加一条，写清读者能看到的变化，不要写「优化体验」这类空话。
- `file.sha256` 是页面核心（去掉页面档案块后的 HTML）的 SHA-256；`page.sha256` 是再去掉脚本、样式与 HTML 注释后的正文 SHA-256；定义与边界见 `PROMPT.md` §5.1。构建后用脚本计算并写回，不要留占位符。完整校验口径、重算时机和工具用法见仓库根目录 `RULES.md`，可直接运行 `python tools/fingerprint.py --write` 写回、`python tools/fingerprint.py` 核对。
- `pageId` 用稳定的小写命名空间 ID（如 `cute:sample:A-soft-cream`、`cute:repo:Winter-Star-Atlas`）；它是反馈检索的锚点，发布后不要随意改。

---

## 2. 反馈入口与路由

- **入口**：顶部导航的「反馈」按钮（桌面端在主题按钮左侧；移动端放进汉堡菜单；没有主题按钮的页面放在合适的最后一个主链接旁）。右下角「页面档案」中也有「本页已有反馈」入口。
- **点击后**打开一个跟当前页面主题一致的弹窗/抽屉：
  1. 一行说明：这里是给这一页提反馈，提交会在 GitHub Issues 里生成一条记录；
  2. 反馈类型 chips：内容 / 数据 / 样式 / 功能 / 建议（可单选，非必填）；
  3. 标题输入框（预填 `[反馈] 文件名 · 页面标题`，可修改）与正文输入框（占位提示：哪里不对、你期待怎样、用什么设备/浏览器看到）；
  4. 可展开的「将自动附带的信息」：页面标题、`pageId`、版本、文件名、路径、所属仓库、整份文件与正文的 SHA-256，以及页面地址（如有）、浏览器/系统/视口等简短环境信息（可选，不采集隐私）；
  5. 按钮：「复制反馈全文」与「打开 GitHub 新建 Issue」。
- **路由规则（重要）**：
  - 有专属 GitHub 仓库且启用 Issues → 去**该仓库**的 Issues；本仓库画廊页面 → `dongrikeaiknow/HTML-template`。
  - 没有专属仓库、`feedback.repo` 为空，或页面属于分享库 `dongrikeaiknow/dongrikeaiknow.github.io`（只负责分享，不支持 Issues）→ 去统一库 `https://github.com/dongrikeaiknow/issues`。
  - 新建 Issue 链接优先带 `title`、`body`；`labels` 只有在确认目标仓库存在该标签时才加。禁止使用 token、后端或自动提交接口。
  - 文案明确告诉读者：点击后打开 GitHub 新建 Issue 页面，**还需要登录 GitHub 并手动点 Create issue 才算发布成功**。
- **反馈正文必须带齐定位信息**：文件名、页面标题、`pageId`、版本、仓库/路径、两种 SHA-256（有就都带）、反馈类型、反馈正文。多条反馈混在一起时也能一眼看出是哪一页、哪个版本。
- 提交按钮不能因为 `feedback.repo` 为空而失效——自动回退 `fallbackRepo`；任何情况下都应能复制反馈全文。

---

## 3. 页面档案入口

- 页面右下角固定一个小型「页面档案」按钮；点击打开侧边抽屉或小资料卡，四块：
  1. **页面名片**：页面标题、主干与包、版本、更新日期、一句话 summary；
  2. **文件指纹**：文件名、仓库内路径、页面核心 SHA-256（可复制）、正文 SHA-256（可选）、页面 ID，以及「复制引用」按钮（复制页面名、版本、路径、SHA-256 的定位文本）；
  3. **改版日志**：当前版本在最上面，逐条列出日期、版本、标题、要点；默认显示最近几条，可展开全部；v1.0 也有一条简短记录；
  4. **本页已有反馈**：按 `pageId`（或标题 + 页面名）拼 GitHub Issues 搜索链接，在新标签页打开；没有反馈时给温和的空状态说明。
- 视觉跟随当前页面主题：背景/边框/文字/强调色一律取宿主 CSS 变量；深色模式保持可读，不要给组件单独维护一套暗色皮肤，也不要写只对深色生效的专属皮肤。
- 只用内联 SVG 图标；不引外部资源；不改写宿主正文和原始交互；新 ID/class 统一加前缀（如 `cpk-`）。
- 可访问性：按钮有明确文字或 `aria-label`；弹窗 `role="dialog"`、`aria-modal="true"`、标题关联；Esc 可关、点遮罩可关、关闭后焦点回到触发按钮；打开时锁背景滚动，关闭时恢复。
- 页面档案、改版日志和反馈入口是发布版的常驻功能；做成可复用的组件/脚本（例如本仓库的 `cute-visual-gallery/kit/cute-page-kit.js`），不要每页各写一套逻辑。

---

## 4. 给现有页面接入的最短步骤

1. 在页面 `<nav>` 里预留主题按钮 `#themeBtn` 与移动菜单容器（`#navLinks` 或 `#mobileMenu`）；页面锚点用 `#top / #overview / #data / #notes / #words` 这类稳定 id。
2. 在 `</body>` 前放 `cpk-meta` JSON，再紧接内联工具包脚本（源码见 `cute-visual-gallery/kit/cute-page-kit.js`）。
3. 用工具包自带逻辑生成顶栏「反馈」按钮与右下角「页面档案」；组件会读 `feedback.repo` 自动决定去专属仓库还是 `dongrikeaiknow/issues`。
4. 构建产物的最终 SHA-256 写回 `file.sha256` 与 `page.sha256`（运行 `python tools/fingerprint.py --write`，规则见 `RULES.md`）；改版后在 `changelog` 最前面加一条新版本记录。
5. 检查：旧主题/新主题都能看；顶栏按钮在桌面与移动端位置正确；点击「打开 GitHub 新建 Issue」能预填标题和正文；分享库不被当成反馈仓库。
