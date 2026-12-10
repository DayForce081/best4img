# Google Search Console 操作说明（需要 Dylan 本人完成）

机器人无法登录你的 Google 账号，所以验证与提交必须你来点。

## 1. 用域名验证（推荐，走 Cloudflare DNS）

1. 打开 https://search.google.com/search-console
2. 选择「添加资源」→「网域」→ 输入 `best4img.com`
3. Google 会给你一条 TXT 记录，形如 `google-site-verification=....`
4. 打开 Cloudflare 控制台 → 选中 best4img.com → DNS → 添加记录：
   - 类型：TXT
   - 名称：`@`（或 best4img.com）
   - 内容：Google 给的整串验证值
5. 回到 Search Console 点「验证」

（仓库 `index.html` 里留了 HTML 标签验证的注释占位；更推荐 DNS TXT，不用改代码再发版。）

## 2. 提交 sitemap

验证通过后：

1. Search Console → 左侧「站点地图」
2. 输入 `sitemap.xml`（完整地址是 https://best4img.com/sitemap.xml）
3. 提交

## 3. 发版后建议再检查

- 「网页索引」里看主要工具页是否被收录
- 用「网址检查」抽查 `/en/convert-heic`、`/en/convert/webp-to-jpg` 等，确认 Google 看到的 HTML 里已有正确 title（不是空的 SPA 壳）
