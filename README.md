# 小程插件中心（plugins.xiaochengxu.dev）

XShell 的可选本地服务目录。插件不是应用的一部分：由用户下载、校验、运行；壳只负责开关与转发。

## 目录

```
index.html                       插件列表
plugins/xdrive-server/index.html XDrive Server 详情/下载
plugins.json                     机器可读目录（版本、平台、SHA256、下载地址）
assets/                          css / js / 图标
```

## 新增插件

1. 在 `plugins/<id>/index.html` 加详情页；
2. 在 `plugins.json` 加一条（下载地址优先 GitHub Release，避免占香港带宽）；
3. 在 `index.html` 加卡片；
4. push main，CI 发布到香港。

## 约定

- 二进制放 GitHub Release / 对象存储，不放本仓；
- 每个下载必须有 `sha256` 与 `size`；
- 许可证统一 MIT；
- 插件版本与 Shell/应用兼容性在详情页写清楚。
