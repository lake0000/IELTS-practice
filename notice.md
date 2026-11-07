# 整合决策与注意事项

## 2026-11-03

- fetch 后发现 `origin/opensource` 已推进到 `53951732`；PR HEAD `252b5559` 是它的祖先。新分支仍按要求从 PR HEAD 创建，然后 fast-forward 到最新 opensource。
- practice 工作树包含大量生成文章文件的换行/频次变化，以及旧 bundles。快照完整保留这些差异，但迁移阶段不会复制旧 bundles。
- practice 从分叉点到 HEAD 的已提交差异包含个人导出记录。该内容只存在本地取证 patch 中，不作为功能或内容迁入整合分支。
- 本地 snapshot patch 与归档被忽略；只提交说明和校验清单。
- 8081 与正式数据库为禁用目标。任何服务测试必须显式使用新的端口和整合目录内数据库。
- 本地服务默认端口改为 `18081`，并硬拒绝 `8081`；阅读页在 `8081` 也默认禁用 SQLite backend。
- 新版已经删除旧 `PracticeRecordAPI`/`BackupAPI` 全局层。初步移植后静态守卫证实它们会重新引入 v1 数据入口，因此最终不保留；记录读写使用 `AppData.practice`，磁盘镜像使用 `SqlitePracticeBackend` + `SqlitePracticeSync`，备份恢复继续使用新版 `AppData.backups`/`ExternalBackupService`。
- SQLite 启动同步按记录 ID 合并 AppData 与 SQLite，较新的 `updatedAt`/`wrongReasonUpdatedAt` 胜出；之后监听 AppData 提交并镜像到 SQLite。正式 8081 不启用该同步。
- 错因保存进入 AppData v2 annotation 层，支持多分类、备注、更新时间；做题结果页、回放、历史详情、Markdown/CSV 与完整错题 JSON 都读取同一字段。
- 未覆盖新版的冲突较大的旧页面文件（`main.js`、`legacyViewBundle.js`、`examSessionMixin.js`、整页 unified reading）没有整体覆盖，只迁入可验证的源级功能。
- 词表、二次高亮、频次筛选、随机高频组卷在新版已有更新实现，保持新版；仅补入独有的 CSV/错题导出和剑十固定套题入口。
- CSV 导出最初沿用了 practice 的 `exam_index/window.examIndex` 兼容读取；最终复查时已改为新版 `resolveActiveLibraryIndex()`，本次迁入源码不再触发 v2 唯一入口守卫。

## 内容去重

- 实际新增：`c10-test1-p2`、`c10-test1-p3`、`c10-test2-p2`、`c10-test3-p1`、`c10-test3-p3`、`c10-test4-p1`、`c10-test4-p2`、`p1-high-249`。
- 剑十重复文章改用新版 ID：`p1-low-11`、`p1-high-01`、`p3-medium-154`、`p2-low-64`、`p3-low-59`。
- 未迁入重复/近重复：`p2-medium-246`（与新版 `p2-medium-245` 相同）、`p3-high-250`（与新版 `p3-medium-248` 高度相同）。
- 每篇新增内容带 `zyzPassageId`；同 ID 已存在时 manifest 不覆盖新版条目。

## 已知环境限制

- Node Playwright 1.62.1 已按要求全局安装到 `E:\Tools\npm-global`，npm 缓存、临时目录和浏览器运行目录也都在 E 盘；已用系统 Edge 跑通 IndexedDB 与阅读复盘真实浏览器测试。Python Playwright 尚未安装，应用内浏览器仍被桌面信任策略拒绝。
- 全库 explanation quality 脚本仍报告新版基线已有的非 PDF 来源、缺失解析和答案不一致；本次没有批量修改这些上游存量问题。新增内容由独立 manifest/注册测试覆盖。
- 全库 v2 唯一入口守卫仍命中新版基线的 8 处源码：`bookshelfView.js` 2 处、`appData.js` 5 处、`readingViewCache.js` 1 处；本次新增的旧 v1 API 文件已全部清退，整合源码没有新增命中。

## 2026-11-04 数据导入验证

- 原 `practice` 的 `8081` 服务全程只调用 GET 接口；没有向它发送 POST、PUT、PATCH 或 DELETE。
- `8081` 当前 SQLite 有 132 条记录，但 `/api/external-backup/latest` 对应的最新备份只有 16 条，说明外部备份落后于实时数据库。
- 16 条外部备份已导入独立新库，记录 ID 和规范化内容 SHA-256 与备份完全一致；新库临时 CRUD 后恢复为 16 条。
- 又通过 `GET /api/sqlite/practice-records` 对 132 条实时记录制作只读副本，并导入第二个新库；导入前后 ID 集合和内容 SHA-256 完全一致。
- Playwright 打开 `18081` 后，AppData 和 SQLite 均读到 132 条，SQLite backend 可用。上游可选听力 manifest 仍返回 404，不影响本次阅读记录导入。
- 验证结束后，原数据库 SHA-256 和原备份 SHA-256 均与验证前一致；两个测试服务均已停止，原 `8081` 服务仍在运行。
- 已把验证通过的 132 条只读导出副本放入默认 `.test-data\local-backup`，因此无参数执行 `python .\scripts\local_backup_server.py` 会在 `18081` 启动并直接使用这 132 条数据；原 `8081` 仍不参与写入。

## 2026-11-04 练习档案错题 UI

- 练习历史卡片恢复 practice 版本的信息密度：显示频次/篇章、错题数、错因覆盖，并提供“导出本篇”或“导出本套”；工具栏同时提供 CSV 和全部错题 JSON 导出。
- 列表仍读取轻量投影，只增加 `wrongReasonSummary`（错题数、已标数、待标数和分类计数），不会把答案、笔记或原始错因正文塞入列表。
- 历史详情原来使用 `detail` 投影，会省略 annotation 层，因此恢复后的套题错因看似丢失。详情与弹窗现改用 `full` 投影；验证套题 `07月29日套题练习1` 能显示子篇错因“同义替换没看出…”。
- 冷启动发现 SQLite 已有 132 条而第一次练习页渲染仍为空的竞态；练习视图现先等待 `SqlitePracticeSync.init()` 再读取列表。此改动只访问当前页面同源的 18081 隔离后端，8081 防护不变。
- 顶部错题账本的数字按当前筛选结果汇总。恢复测试库当前显示错因 442 / 错题 923；批量错题导出包含 128 条有错题记录。

## 2026-11-05 套题中文名与 11 月标签核对

- 套题历史卡使用 `suiteEntrySummaries`，在原卡片右上空白区依次显示 P1/P2/P3 中文名；标题末尾中文提取兼容普通文章、括号标题和“剑十 … 中文名”格式。
- Playwright 对当前可见 8 张套题卡逐张检查：桌面与 700px 窄屏下套题/单篇卡高度均为 139px，三篇名称均在卡片边界内，与标题、统计行及彼此均无重叠；未使用省略号截断。
- `11月高频表格.xlsx` 的“十一月高频中频文章”共有 140 条：74 条高频、66 条中频（含 `中频（NEW）`）；IELTS Atlas 列全部标记为已收录。
- 运行 manifest 可对应 139 条。对应记录的 P1/P2/P3 和高频/中频标签全部吻合，没有发现频次错标。
- 表格第 68 行 `P2 / Muscle Loss / 肌肉流失 / 中频` 标记为已收录，但运行 manifest 和生成题目中缺失；仓库仅在交叉索引审查 fixture/文档中留有路径信息，不能据此虚构题目内容。
- 另有标题别名/中文写法差异，不属于频次错误：`Song of Ourselves` 在题库名为 `Music Language We All Speak 音乐语言`；Rubber、Tunnelling under the Thames、Triumph of the City、Robert Louis Stevenson、Risk taking 的中文显示名与表格写法不完全相同。

## 2026-11-06 阅读页错因与排版

- 结果表原来的多选 `<select>` 改为真实复选框；题目与其单题讲解之间也出现同一套复选框、可取消选择和补充备注。两处编辑器会同步选项、备注与保存状态。
- 仅判错题目的单题讲解改为红色边框、浅红背景与红色标题；正确题讲解保持原有蓝色。
- 保存错因后，不再依赖页面重绘来恢复显示：保存成功会将已有判题结果重新应用到题目区域，并以同一份 `answerComparison` 重建题号状态。因此红/绿题号、题号点击定位和选项对错标记保持可用。
- 生成题库混用 `p/li/div/h4/h5` 的默认浏览器字号，造成视觉层级不稳定。阅读运行时现只在题目容器中统一正文、输入控件、列表与标题的字号/行距；文章与讲解卡不受影响。
- `node scripts/build-bundles.mjs` 仍显示 8 条上游存量符号冲突告警，但生成与 `--check` 均成功；本次未新增该类冲突。
- 补充修正：复盘页原有的答题只读锁定会扫描题目区域的所有输入控件，因而错误地禁用了新增的题目旁错因复选框和备注框。错因编辑器现在显式作为 annotation 控件保留可编辑；答题输入仍锁定。

## 2026-11-06 套题子篇频次标签

- 套题历史卡每一行现在按“P1/P2/P3 · 频次 · 中文篇名”显示，频次使用现有 `formatFrequencyLabel` 标准化为高频、次高频、中频、低频等短标签，不改变卡片固定高度。
- 历史列表使用轻量投影；此前 `lightSuiteEntry` 会丢弃子篇的 `category` 与 `frequency`。投影现保留其根字段和 metadata 字段，因此同步后新旧记录只要原始子篇有频次即可显示；无频次旧记录不伪造标签。
- 2026-11-06 核对“11月06日套题练习1”发现：其三个已保存子篇（`p1-medium-249`、`p2-low-122`、`p3-high-15`）在历史摘要中频次均为 `null`，这解释了刷新后仍没有标签。历史展示层现用已加载题库的稳定 `examId` 补齐该类旧摘要的频次，不写回、不改变 SQLite 中的历史内容。

## 2026-11-06 复盘错因回显与套题保存

- 历史回放之前没有将记录的 `wrongReasons` 投影到阅读页 entry，导致复选框和备注输入框为空；现在单篇和套题子篇都会按当前题号预填已保存的分类和备注。
- 套题父记录使用 `examId::qN` 保存完整错因映射。保存某一子篇时现在以这份完整映射为基础只更新当前题，因而不会把其他两篇的错因或同号题错因覆盖掉。
- 该修复只在浏览器内读写当前回放关联的练习记录；不迁移、不重写历史数据库内容。
- 连续浏览套题时，父页原先保留的是打开回放时的 entry 快照；现由子页保存成功后同步最新完整映射到该会话的全部 entry，避免“P1 已改、切到 P2 再保存时用旧映射覆盖 P1”的窗口。
- 内嵌错因卡片原本只读取 `answerComparison[questionId].wrongReason`。对于某些历史投影，该显示字段可能尚未带入而完整错因映射已经存在；现在它会按当前篇的稳定 `examId::questionId` 回退读取映射，因此图中“题目与讲解之间”的位置也会预填分类和备注。

## 2026-11-07 历史卡错题统计口径

- “错题”固定表示判错题号数：优先取逐题判分的 `isCorrect: false` 去重数量，或可靠的 `totalQuestions - correctAnswers`。它不再受一个题勾选几个错因影响。
- 套题保存后的完整 `examId::qN` 错因映射可能出现在子篇 annotation 中；轻量统计现只消费当前子篇前缀的键，防止 P1/P2/P3 把同一整套映射重复相加。
- 已标错因和分类仍保留多选信息，用于“错因”数与分类标签，但不参与“错题”数字。已核对 `11月06日套题练习2`：`31 / 40` 应显示错题 `9`，不再显示 `16`。
