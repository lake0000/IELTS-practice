# 整合计划

## 阶段状态

- [x] 创建独立目录与 `integration/upstream-plus-practice` 分支。
- [x] fetch 并核对 `origin/main`、`origin/opensource`、PR HEAD 祖先关系。
- [x] 对 practice 已提交、工作树和未跟踪文件制作只读快照。
- [x] 阶段一：迁移 SQLite HTTP 后端、AppData 同步、错因增量更新；备份恢复沿用新版 v2 服务。
- [x] 阶段二：迁移做题页错因多选/回填、历史详情、Markdown/CSV/完整错题导出和套题子篇记录。
- [x] 阶段三：保留新版词表、二次高亮、频次筛选、随机组卷与套题状态机；补入剑十 4 套固定入口。
- [x] 阶段四：追加 8 篇 practice 独有文章和解析，5 篇剑十重复文章复用新版稳定 ID。
- [x] 从整合后的源代码统一重建 bundles，并通过 `--check`。
- [x] 使用 `18081` 与 E 盘隔离数据库执行 SQLite/HTTP/DOM VM 回归。
- [x] 使用 E 盘全局 Playwright 1.62.1 + 系统 Edge 执行真实浏览器回归；应用内浏览器连接仍被桌面信任策略拒绝，但不再阻塞测试。

## 迁移方法

1. 对每个候选模块比较新版、practice HEAD、practice 工作树三方差异。
2. 优先迁移源模块及对应测试；不以旧 bundle 或整个页面覆盖新版。
3. 每批迁移后先跑窄测试，再跑可用的 JS/Python 测试；浏览器驱动缺失单独记录，不混同代码失败。
4. 内容文件先生成稳定 ID 差异清单；同 ID 默认保留新版，只在明确缺字段时合并。
5. 所有冲突与取舍记录到 `notice.md`，测试命令与结果记录到 `test.md`。
