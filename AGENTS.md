# AGENTS.md · 小程插件中心

> 打开本仓先读这一页。**公开仓库**：`git push main` = 发布到 <https://plugins.xiaochengxu.dev>
> （流水线 `webhook/projects/plugins.sh`）。插件可能是独立分发（用户下载/校验/运行），也可能随应用发布并由 XShell 托管（`xdrive-server` 就是后者）。

## 新增一个插件要同时改三处

1. `plugins/<id>/index.html` — 详情页：版本、平台、兼容性、许可、SHA256
2. `plugins.json` — 机器可读目录：`id / name / version / 下载地址 / sha256 / size`
3. `index.html` — 列表卡片

少一处，线上就是「列表有、详情没有」或者「详情页无摘要」。

## 门禁（发布流水线第 2 步）

必需文件存在 + `plugins.json` 是合法 JSON 且有 `plugins` 数组。线上自校验会 GET `/plugins.json`
与 `/plugins/xdrive-server/`。

## 约定

- **二进制不入仓**：放 GitHub Release 或对象存储。香港出向约 1.1 Mbps，别让本仓扛二进制。
- 每个下载必须有 `sha256` 与 `size`，用户靠它对账。
- 许可统一 MIT。
- **流水线第 5 步写死了 `/plugins/xdrive-server/`**：下架这个插件要同步改 `webhook/projects/plugins.sh`，
  否则每次发布都会在自校验失败。
