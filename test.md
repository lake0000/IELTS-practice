# 整合测试记录

## 必测回归

- [x] 单篇判题（单选、多选、回放及结果顺序自动测试）。
- [x] P1/P2/P3 套题切换、子篇记录、恢复状态机自动测试。
- [x] 错因多选数据、增量保存、回放回填（VM + SQLite HTTP）。
- [x] SQLite 进程重读与 AppData v2 持久化契约。
- [x] 历史记录落库、0 分/未知分处理及重复提交状态机。
- [x] 历史详情、Markdown、CSV 与完整错题 JSON 导出。
- [x] 频次筛选与随机组卷既有回归测试。
- [x] 词表与二次高亮既有回归测试。
- [x] AppData v2 备份/恢复与站点重置既有回归测试。
- [x] Playwright + 系统 Edge 真实浏览器测试（IndexedDB、复盘 UI、132 条记录启动同步）。

## 环境隔离

- 禁止端口：`8081`。
- 测试端口：`18081`。
- 测试数据库：`E:\creator\open_source\zyz\IELTS-practice-integration\.test-data\browser-regression\practice-test.sqlite3`。
- 默认数据库：`E:\creator\open_source\zyz\IELTS-practice-integration\.test-data\local-backup\ielts-atlas.sqlite`。
- 8081 只读导入数据库：`.test-data\import-from-practice-8081-20261104-run1\imported-practice.sqlite3`（16 条外部备份）与 `.test-data\import-from-practice-8081-current-20261104-run2\imported-current.sqlite3`（132 条实时只读导出）。
- 服务端和前端均有 `8081` 防护；显式尝试启动 `--port 8081` 已被拒绝。

## 已执行

| 日期 | 命令/检查 | 结果 |
| --- | --- | --- |
| 2026-11-03 | 远程 fetch 与祖先关系检查 | 通过；main → PR，PR → 最新 opensource |
| 2026-11-03 | practice 只读快照与 SHA-256 | 通过；2 个 binary patch、43 个未跟踪文件归档 |
| 2026-11-03 | `node scripts/build-bundles.mjs` + `--check` | 通过；18 个 bundle/入口产物统一重建，8 个上游存量符号冲突仍为非阻断告警 |
| 2026-11-03 | SQLite JS backend 测试 | 通过；list/save/get/replace/export/meta、错因时间合并及 8081 隔离共 7 项 |
| 2026-11-03 | SQLite Python HTTP 测试 | 通过；状态、记录、摘要、meta、错因更新、404 与完整错题导出 |
| 2026-11-03 | 隔离服务实际 HTTP 回归 | 通过；首页、做题页及新增资源均 200；多错因保存后 GET 回填，完整错题导出 1 条 |
| 2026-11-03 | `integrationContent.test.js` | 通过；8 篇独有内容、8 份解析、4 套剑十去重映射与稳定 ID |
| 2026-11-03 | 错因/历史/导出窄测试 | 通过；annotation、answer comparison 14/14、Markdown 4/4、replay 8/8、结果顺序 3/3 |
| 2026-11-03 | 套题回归组 | 通过；flow、regression、v2 recovery、review answers、preference、storage fallback、inline fallback、submit self-close |
| 2026-11-03 | AppData/词表/筛题回归 | 通过；AppData 62 项、VocabStore 20/20、BrowseController、BrowsePreferences 10/10 |
| 2026-11-03 | reading data integrity | 通过；240 个 `p*` 文件无阻断重复、解析失败或 PDF 引用错误；剑十另由 integration content 测试覆盖 |
| 2026-11-03 | 全库 static suite | 部分失败；v1 文件清退、bundle 同步、AppData、套题、词表、数据完整性等通过；失败项为缺 Playwright，以及新版基线仍存在的 8 个源码守卫命中，详见 `notice.md` |
| 2026-11-03 | CSV 导出 v2 收敛复查 | 通过；移除 `exam_index/window.examIndex` 兼容入口，改用 `resolveActiveLibraryIndex()`；静态守卫不再命中本次迁移源码 |
| 2026-11-03 | 应用内浏览器真实点击 | 未执行；浏览器连接被桌面信任策略拒绝，非页面断言失败 |
| 2026-11-04 | E 盘全局 Playwright 1.62.1 | 通过；包、npm cache、TEMP/TMP 均在 E 盘，复用系统 Edge；DataKernel/IndexedDB 与统一阅读复盘浏览器测试通过 |
| 2026-11-04 | 无参数默认启动 | 通过；`python scripts/local_backup_server.py` 监听 `18081`，首页 200，数据库位于整合目录 `.test-data\local-backup` |
| 2026-11-04 | 8081 外部备份只读导入 | 通过；原备份 16 条完整导入新库，ID 与内容 SHA-256 一致；新库 CRUD 后恢复原计数 |
| 2026-11-04 | 8081 当前记录只读导入 | 通过；GET 导出的 132 条完整导入第二个新库，ID 集合与内容 SHA-256 一致；Playwright 中 AppData/SQLite 均为 132 条 |
| 2026-11-04 | 原数据未污染复核 | 通过；原 SQLite 与外部备份的 SHA-256 均与操作前一致，原服务仍为 132 条 |
| 2026-11-04 | 默认命令带数据启动与重启 | 通过；无参数命令首次从默认 E 盘副本导入 132 条，再次用相同命令重启仍为 132 条 |
| 2026-11-04 | 练习档案 UI 冷启动 Playwright | 通过；全新隔离上下文直接显示 132 条记录，错题账本为错因 442 / 错题 923，卡片显示篇章标签、错题/错因与单篇/单套导出 |
| 2026-11-04 | 单篇与批量错题导出 | 通过；《Marketing and mind control》按钮下载 1 条记录，顶部按钮下载 128 条含错题记录，文件名均为 `practice_wrong_questions_2026-11-04.json` |
| 2026-11-04 | 恢复记录错因详情 | 通过；单篇显示 3/4 及三条错因；套题 `07月29日套题练习1` 显示 1/17，并展示子篇错因正文 |
| 2026-11-04 | 错题 UI 相关自动回归 | 通过；AppData 62/62、轻量投影 13/13、复盘视图 18/18、详情 7/7、历史签名 4/4、Markdown 4/4、SQLite 7/7、练习调度 8/8、导航调度 10/10、统一阅读 Playwright 回归通过 |
| 2026-11-05 | 套题三篇中文名组件测试 | 通过；复盘视图契约 19/19，断言三篇中文名与“导出本套”同时存在 |
| 2026-11-05 | 套题卡 Playwright 几何回归 | 通过；桌面与 700px 下可见 8 张套题卡均为 139px，与普通卡等高；名称全部在边界内且无标题/统计/同级重叠 |
| 2026-11-05 | 11 月表格与 manifest 标签审计 | 139/140 条可对应；对应项的 P1/P2/P3 与 74 高频、65 中频标签一致；唯一缺失为表格第 68 行 `Muscle Loss / 肌肉流失 / 中频` |
| 2026-11-06 | `node --check js/runtime/unifiedReadingPage.js` | 通过；阅读页运行时代码语法有效。 |
| 2026-11-06 | `node developer/tests/js/unifiedReadingReviewRegression.test.js` | 通过；新增断言覆盖错题红色讲解、题目旁 10 个复选框、错因 annotation 保存，以及保存后题号仍为 `incorrect`。 |
| 2026-11-06 | 复盘只读状态错因编辑回归 | 通过；题目旁复选框和备注框在 `replay-review` 下均未 disabled，答题输入的锁定规则保持不变。 |
| 2026-11-06 | 套题子篇频次标签与轻量投影回归 | 通过；历史卡三行断言 P1/P2/P3 旁分别显示高频/中频/低频，AppData v2 断言子篇 `category` 与 `frequency` 在轻量投影中保留。 |
| 2026-11-06 | 旧套题频次展示补齐 | 通过；真实本地库中“11月06日套题练习1”三个子篇频次为 null，新增回归断言按 `examId` 从当前 manifest 补齐频次且不改写历史摘要。 |
| 2026-11-06 | `unifiedReadingCoreRegression`、`unifiedReadingResultOrder`、`readingInteractionRegression` | 通过；提交/计时/评分、结果题号排序及回放高亮和套题锁定均未回归。 |
| 2026-11-06 | `node scripts/build-bundles.mjs` + `--check` | 通过；18 个发布产物同步。保留 8 条新版既有符号冲突非阻断告警。 |
| 2026-11-06 | 套题错因回显与保留回归 | 通过；构造 P1/P2 同题号套题记录，回放 P1 时复选框与备注预填；保存 P1 后断言 P2 的 `examId::q1` 错因仍存在。 |
| 2026-11-07 | 套题连续回放错因缓存同步 | 通过；保存 P1 后将完整映射同步到同一 review session 的 P2 entry，断言 P2 自身回显不变且其缓存持有 P1 更新后的备注。 |
| 2026-11-07 | 内嵌错因卡片回填 | 通过；故意省略 `answerComparison.wrongReason`，保留 `wrongReasonStore`，断言题目与讲解之间的复选框和备注框仍回显“思路错误”和保存的备注。 |
| 2026-11-07 | 历史卡错题统计口径 | 通过；AppData v2 构造两篇套题子篇且各自携带完整共享错因映射，断言错题为 2（判错题号），分类可保留多选 3 项且不放大错题。`appDataV2` 62/62、历史卡契约 19/19 通过。 |
| 2026-11-11 | 阅读字号设置回归 | 通过；`node --check js/runtime/unifiedReadingPage.js` 与 `node developer/tests/js/unifiedReadingReviewRegression.test.js`。真实点击“小/大”后，题干和答题输入框的计算字号分别为 14px/18px。 |
| 2026-11-11 | 题型自选卡片交互 | 通过；`node --check js/app/examActions.js`、`node --check js/views/legacyViewBundle.js`、`node developer/tests/js/readingPdfRendering.test.js`（7/7）和 `examActionsKeyboard.test.js`。主/旧卡片均断言存在唯一的“选择此 P1”按钮，且不显示被禁用的练习/PDF 操作。 |
| 2026-11-11 | 自选套题搜索状态 | 通过；`node developer/tests/js/customSuiteSearchMode.test.js` 断言搜索重绘仍携带自选草稿、保留选择按钮并刷新侧栏；确认/取消流程等待题库恢复全部筛选。 |
| 2026-11-11 | 自选套题刷新恢复 | 通过；`node developer/tests/js/customSuiteReloadRecovery.test.js` 断言中断刷新会清除临时选题筛选并回到全部题库，且筛选状态下始终存在“返回全部题库”原子重置入口。 |
| 2026-11-16 | 随机 P3 启动 | 通过；89 篇 P3 的数据脚本均可执行注册，且正文、题目组和答案键完整；`pdfLaunchGuards.test.js` 断言随机 HTML 启动复用已选题目定义，不再延迟后二次读取题库。 |
| 2026-11-16 | 随机练习优先级 | 通过；`node developer/tests/js/randomPracticePriority.test.js` 断言未做高频 → 未做次高频 → 已做高频，套题子篇会计为已做；历史旧 ID 会先按唯一同名标题、再按题库别名识别为已做。 |
| 2026-11-16 | 新增 P3 货币起源之争 | 通过；Word 正文与 PDF 五页解析视觉核对后录入 14 题与答案键，并补入六段中文全文翻译；`node --check`（题目/解析脚本）、解析数据加载断言、`integrationContent.test.js`、`readingCatalogIdentity.test.js` 及 bundles `--check` 均通过。 |
