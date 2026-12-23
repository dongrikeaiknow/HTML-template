/* 运行：node test-kit.js（需要 Node 18+，零依赖） */
'use strict';
const assert = require('node:assert/strict');
const kit = require('./cute-page-kit.js');

const meta = {
  schema: 1,
  pageId: 'sample:P2-botanical',
  kind: 'sample',
  title: '花朵植物系 · 考研周报 第 01 期',
  issueId: '考研周报 第 01 期（9.1–9.7）',
  version: '1.2',
  updated: '2026-12-23',
  stem: 'A',
  stemName: '奶油云朵',
  packages: ['P2 花园'],
  sections: [{ id: 'overview', name: '周报概览' }],
  file: {
    name: '可爱风可视化-全样本册.html',
    location: '全样本册 · 衍生包 P2（花园）',
    repo: null,
    path: null,
    commit: null,
    sha256: 'a'.repeat(64)
  },
  page: { sha256: 'b'.repeat(64) },
  feedback: {
    repo: null,
    fallbackRepo: 'dongrikeaiknow/issues',
    shareRepos: ['dongrikeaiknow/dongrikeaiknow.github.io']
  }
};
const FALLBACK = 'dongrikeaiknow/issues';
const SHARE = 'dongrikeaiknow/dongrikeaiknow.github.io';

/* 1. 路由 ---------------------------------------------------------------- */
assert.deepEqual(kit.resolveTarget(meta), { repo: FALLBACK, source: 'fallback', reason: 'none' });
assert.deepEqual(
  kit.resolveTarget({ ...meta, file: { ...meta.file, repo: SHARE } }),
  { repo: FALLBACK, source: 'fallback', reason: 'share' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, feedback: { ...meta.feedback, repo: SHARE } }),
  { repo: FALLBACK, source: 'fallback', reason: 'share' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, file: { ...meta.file, repo: 'dongrikeaiknow/Winter-Star-Atlas' } }),
  { repo: 'dongrikeaiknow/Winter-Star-Atlas', source: 'file', reason: 'repo' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, file: { ...meta.file, repo: SHARE }, feedback: { ...meta.feedback, repo: 'dongrikeaiknow/Winter-Star-Atlas' } }),
  { repo: 'dongrikeaiknow/Winter-Star-Atlas', source: 'file', reason: 'repo' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, file: { ...meta.file, repo: 'dongrikeaiknow/its-not-a-repo' } }),
  { repo: 'dongrikeaiknow/its-not-a-repo', source: 'file', reason: 'repo' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, file: { ...meta.file, repo: 'not a repo' } }),
  { repo: FALLBACK, source: 'fallback', reason: 'invalid' }
);
assert.deepEqual(
  kit.resolveTarget({ ...meta, feedback: { ...meta.feedback, repo: FALLBACK } }),
  { repo: FALLBACK, source: 'fallback', reason: 'explicit-fallback' }
);
assert.deepEqual(kit.resolveTarget({}), { repo: FALLBACK, source: 'fallback', reason: 'none' });

/* 2. 反馈文案 ------------------------------------------------------------ */
const when = new Date(2026, 11, 23, 20, 5, 0);
const input = { type: '没看懂', section: '学习笔记', sectionId: 'notes', text: '第 3 张卡片里的「掌握度」是怎么算的？', url: '本地文件（未上传）' };
const target = kit.resolveTarget(meta);
const body = kit.composeIssue(meta, target, input, when);

for (const needle of [
  '### 反馈内容',
  input.text,
  '- 反馈类型：没看懂',
  '- 反馈位置：学习笔记',
  '- 文件：可爱风可视化-全样本册.html（全样本册 · 衍生包 P2（花园））',
  '- 所属期：考研周报 第 01 期（9.1–9.7）',
  '- 页面：花朵植物系 · 考研周报 第 01 期',
  '- 页面 ID：`sample:P2-botanical`',
  '- 版本：v1.2（2026-12-23 更新）',
  '- 主干 / 包：奶油云朵 / P2 花园',
  '- 所属仓库：未登记',
  '- 原文件 SHA-256：`' + 'a'.repeat(64) + '`',
  '- 页面片段 SHA-256：`' + 'b'.repeat(64) + '`',
  '- 反馈去向：`dongrikeaiknow/issues`',
  '- 去向规则：文件尚未登记专属仓库，按约定投到统一反馈库',
  '- 提交时间：2026-12-23 20:05（UTC',
  '- 页面地址：本地文件（未上传）',
  '这条反馈由页面内的「反馈」表单整理'
]) assert.ok(body.includes(needle), '反馈正文缺少：' + needle);

assert.ok(!body.includes('Commit SHA'), '没登记 commit 时不应出现 Commit 行');
assert.ok(!body.includes('文件在仓库中的位置'), '没登记 path 时不应出现位置行');

const withRepo = {
  ...meta,
  packages: [],
  file: { ...meta.file, repo: 'dongrikeaiknow/Winter-Star-Atlas', path: 'pages/sample.html', commit: '0123456789abcdef0123456789abcdef01234567' }
};
const body2 = kit.composeIssue(withRepo, kit.resolveTarget(withRepo), input, when);
assert.ok(body2.includes('- 主干 / 包：奶油云朵 / 不加包'));
assert.ok(body2.includes('- 所属仓库：`dongrikeaiknow/Winter-Star-Atlas`'));
assert.ok(body2.includes('- 文件在仓库中的位置：`pages/sample.html`'));
assert.ok(body2.includes('- Commit SHA：`0123456789abcdef0123456789abcdef01234567`'));
assert.ok(body2.includes('- 反馈去向：`dongrikeaiknow/Winter-Star-Atlas`'));
assert.ok(body2.includes('- 去向规则：文件已登记专属仓库，反馈投到该仓库的 Issues'));

/* 3. 标题 ---------------------------------------------------------------- */
const title = kit.buildIssueTitle(meta, '没看懂');
assert.equal(title, '[反馈] 花朵植物系 · 考研周报 第 01 期 · 没看懂');
assert.ok(kit.buildIssueTitle({ title: '长'.repeat(400) }, '其他').length <= 150);

/* 4. URL ---------------------------------------------------------------- */
const url = kit.buildIssueUrl(FALLBACK, title, body);
assert.ok(url.startsWith('https://github.com/dongrikeaiknow/issues/issues/new?'));
const qs = new URL(url).searchParams;
assert.equal(qs.get('title'), title);
assert.equal(qs.get('body'), body);
const titleOnly = kit.buildIssueUrl(FALLBACK, title, '');
assert.ok(!titleOnly.includes('&body='));
assert.equal(new URL(titleOnly).searchParams.get('title'), title);

/* 5. 超长正文降级 -------------------------------------------------------- */
const longText = '这是一条很长的反馈。'.repeat(600); // 远超 URL 阈值
const longBody = kit.composeIssue(meta, target, { ...input, text: longText }, when);
const plan = kit.prepareSubmission(FALLBACK, title, longBody);
assert.equal(plan.bodyIncluded, false);
assert.ok(!plan.url.includes('body='));
assert.equal(new URL(plan.url).searchParams.get('title'), title);
const shortPlan = kit.prepareSubmission(FALLBACK, title, body);
assert.equal(shortPlan.bodyIncluded, true);
assert.equal(new URL(shortPlan.url).searchParams.get('body'), body);

/* 5.5 本页已有反馈的筛选链接 --------------------------------------------- */
const issuesUrl = kit.buildPageIssuesUrl(FALLBACK, meta.pageId);
assert.ok(issuesUrl.startsWith('https://github.com/dongrikeaiknow/issues/issues?q='));
assert.equal(new URL(issuesUrl).searchParams.get('q'), 'is:issue "sample:P2-botanical"');
assert.equal(kit.buildPageIssuesUrl(FALLBACK, 'bad"id'), 'https://github.com/dongrikeaiknow/issues/issues?q=' + encodeURIComponent('is:issue "badid"'));
assert.equal(kit.buildPageIssuesUrl(FALLBACK, ''), 'https://github.com/dongrikeaiknow/issues/issues');

/* 5.6 复制出去的页面引用 -------------------------------------------------- */
const cite = kit.buildCiteText(meta);
for (const needle of [
  '《花朵植物系 · 考研周报 第 01 期》',
  '风格：主干：奶油云朵 / P2 花园',
  '页面 ID：sample:P2-botanical',
  '版本：v1.2（2026-12-23 更新）',
  '文件：可爱风可视化-全样本册.html（全样本册 · 衍生包 P2（花园））',
  '文件 SHA-256：' + 'a'.repeat(64),
  '页面内容 SHA-256：' + 'b'.repeat(64)
]) assert.ok(cite.includes(needle), '复制引用缺少：' + needle);
const galleryCite = kit.buildCiteText({
  ...meta,
  kind: 'collection',
  pageId: 'cute:gallery:full-book',
  title: '可爱风可视化 · 全样本册',
  stemName: '全样本册（外壳）',
  packages: []
});
assert.ok(galleryCite.includes('风格：全样本册（外壳）'));
assert.ok(galleryCite.includes('页面 ID：cute:gallery:full-book'));

/* 5.7 独立页面（非 A–F 样张）的口径 ------------------------------------ */
const standaloneMeta = {
  ...meta,
  kind: 'page',
  pageId: 'Minecraft:index.html',
  title: '世界图谱 · Minecraft World Atlas',
  stem: 'A',
  stemName: '奶油云朵',
  packages: [],
  file: { ...meta.file, repo: 'dongrikeaiknow/Minecraft', path: 'index.html' }
};
const standaloneBody = kit.composeIssue(standaloneMeta, kit.resolveTarget(standaloneMeta), input, when);
assert.ok(standaloneBody.includes('- 页面类型：独立页面 · 风格：奶油云朵'));
assert.ok(!standaloneBody.includes('- 主干 / 包：'), '独立页面不应写成主干样张');
assert.ok(standaloneBody.includes('- 反馈去向：`dongrikeaiknow/Minecraft`'));
assert.ok(standaloneBody.includes('- 去向规则：文件已登记专属仓库，反馈投到该仓库的 Issues'));
assert.ok(kit.buildCiteText(standaloneMeta).includes('风格：独立页面 · 奶油云朵'));

/* 6. 时间格式 ------------------------------------------------------------ */
assert.match(kit.formatWhen(when), /^2026-12-23 20:05（UTC[+-]\d{2}:\d{2}）$/);

console.log('全部通过：路由 9 例、反馈定位信息 20+ 项、独立页面口径 5 项、标题 2 例、URL 3 例、超长降级 2 例、本页反馈筛选 4 例、复制引用 9 项、时间格式 1 例。');
