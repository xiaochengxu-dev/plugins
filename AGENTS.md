# AGENTS.md · 小程插件中心

> 打开本仓先读这一页。**公开仓库**：`git push main` = 发布到 <https://plugins.xiaochengxu.dev>
> （流水线 `webhook/projects/plugins.sh`）。插件分两种：**共享插件**（独立分发，多个应用可用）与
> **专有插件**（随某个应用发布、只服务它——`xdrive-server` 就是后者，由 XShell 托管）。

## 新增一个插件要同时改三处

1. `plugins/<id>/index.html` — 详情页：版本、平台、兼容性、许可、SHA256
2. `plugins.json` — 机器可读目录：`id / name / version / 下载地址 / sha256 / size`
3. `index.html` — 列表卡片

少一处，线上就是「列表有、详情没有」或者「详情页无摘要」。

## 插件目录 `catalog.json`（XShell ≥ 0.5 的应用内发现）

应用（如音匣）通过 `pkg.catalog` 拉这个文件并验签，然后「一键安装」符合 `apps` 的条目。

```
catalog.json        入仓；顶层带 keyId（签名后写回）
catalog.json.sig    detached Ed25519 签名（base64，对 catalog.json 原始字节）
catalog.pub.json    公钥（可公开；用户在自己机器上 trust import 一次）
```

条目格式（`schemaVersion: 2`）：

```jsonc
{
  "schemaVersion": 2,
  "updatedAt": "2026-12-03T00:00:00Z",
  "keyId": "xcx-catalog",
  "plugins": [{
    "id": "foo", "name": "Foo", "version": "1.0.0", "scope": "shared",
    "apps": { "any": true },     // 或 { "origins": ["https://music-player.xiaochengxu.dev"] }
    "description": "一句话",
    "package": { "url": "https://…/foo-1.0.0.xplugin", "sha256": "…", "size": 1234 }
  }]
}
```

发布步骤（在 XShell 0.5+ 的机器上）：

```powershell
# 私钥放在**本机、git 之外**的目录（路径因人而异，别写进本仓）
$K = "<本机私钥目录>"
xshell.exe plugin sign-catalog catalog.json --key "$K\xcx-catalog.key.json"
xshell.exe plugin verify-catalog catalog.json
```

**规则**：
- 包必须是签过名的 `.xplugin`（未签名包壳会拒装）；`package.sha256` 必填；
- 私钥只在发布机器上，**永不入仓**；`catalog.pub.json` 才入仓；
- 改动 `catalog.json` 后必须重新签名，否则线上应用会因验签失败而拒绝目录；
- 本机私钥的备份 / 轮换 / 吊销步骤写在那台机器的私钥目录里（不进本仓）。

## 门禁（发布流水线第 2 步）

必需文件存在 + `plugins.json` 是合法 JSON 且有 `plugins` 数组。线上自校验会 GET `/plugins.json`
与 `/plugins/xdrive-server/`。

## 约定

- **外壳（顶栏 / 页脚 / 设计 token）是 www / plugins / xshell-web 三站共用的一套，但各仓各存一份 CSS 和
  手工 HTML**——改其中任何一样要**三仓同一次一起改**；根仓 `node tools/webapp-audit.mjs` 的 WEB-05 会比对
  暗/明两套 token、`.wrap`、`.hero` 间距、页脚粘底、导航/页脚文案；抓不到 token 直接判红。
  本仓首页和 `plugins/<id>/index.html` 的页头页脚都是手写的，新增插件详情页时整段照抄，别只改一半。
- **二进制不入仓**：放 GitHub Release 或对象存储。香港出向约 1.1 Mbps，别让本仓扛二进制。
- **按钮只有四个动词，等级由语义定，不由页面定**：`安装` = primary（每屏最多一个）；`打开` / `详情` / `源码` = ghost；
  `源码` 只出现在详情页，新标签外链自动带 ↗（CSS 的 `.btn[target="_blank"]::after`，不用手写箭头）。
  插件没有独立安装入口，卡片和详情页的「安装 / 打开」是**借用云匣应用的动作**（按钮字不写对象名，
  上下文由卡片标题/描述交代），深链指向 `netdisk.xiaochengxu.dev` 的 manifest——那是
  `www/catalog.json` 里 netdisk 条目的副本，换云匣域名/入口时要和 www 同一次改。`assets/detail.js` 用事件委托处理 `[data-install]`（先复制再唤起）
  与 `[data-url]`（复制安装地址），别改回按 id 绑。
- 每个下载必须有 `sha256` 与 `size`，用户靠它对账。
- 许可统一 MIT。
- **流水线第 5 步写死了 `/plugins/xdrive-server/`**：下架这个插件要同步改 `webhook/projects/plugins.sh`，
  否则每次发布都会在自校验失败。
