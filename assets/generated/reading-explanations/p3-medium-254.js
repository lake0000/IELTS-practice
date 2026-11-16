(function registerReadingExplanationData(global) {
  'use strict';
  if (!global.__READING_EXPLANATION_DATA__ || typeof global.__READING_EXPLANATION_DATA__.register !== 'function') {
    throw new Error('reading_explanation_registry_missing');
  }
  global.__READING_EXPLANATION_DATA__.register('p3-medium-254', {
    schemaVersion: 'ReadingExplanationV1',
    examId: 'p3-medium-254',
    meta: { examId: 'p3-medium-254', title: 'The controversy about the origins of money 货币起源之争', category: 'P3', sourceDoc: '254. P3 - The controversy about the origins of money 亚当斯密与货币起源.pdf', noteType: '逐题精析', matchedTitle: 'The controversy about the origins of money' },
    passageNotes: [
      { label: 'Paragraph 1', text: 'Mitchell-Innes 在1913年质疑经济学关于货币和信贷的既有假设，尤其反对“货币出现前存在纯粹物物交换经济”的传统说法。' },
      { label: 'Paragraphs 2-3', text: '斯密认为物物交换受“双重需求巧合”限制，因此人们采用特定商品充当货币；货币既是交换媒介，也可储存财富并鼓励生产。' },
      { label: 'Paragraph 4', text: '作者用20世纪70年代小镇赊账说明：可信买方可留下按约定单位计价的信用记录，这不是物物交换，也不需要交换媒介。' },
      { label: 'Paragraph 5', text: '尽管学界观点已转变，作者仍认为把斯密的物物交换理论当作历史事实、继续写进教材，令人难以理解。' },
      { label: 'Paragraph 6', text: 'Graeber 与 Humphrey 均否定纯粹物物交换经济存在；历史上的交换行为通常发生在熟悉货币、却暂时缺钱的人之间。' }
    ],
    questionExplanations: [
      { sectionTitle: 'Questions 27-30 单项选择', mode: 'group', questionRange: { start: 27, end: 30 }, items: [
        { questionId: 'q1', questionNumber: 27, text: '题目翻译：我们从 Mitchell-Innes 1913年的论点中得知什么？\n答案：B\n解析：原文说他认为当时被普遍接受的、关于货币和信贷的一系列假设是错误的，即与 established view 相矛盾。' },
        { questionId: 'q2', questionNumber: 28, text: '题目翻译：作者为何举20世纪70年代美国小镇生活的例子？\n答案：B\n解析：赊账、签收和约定记账单位说明斯密设想的情境不必依赖物物交换，例子用于反驳该假设。' },
        { questionId: 'q3', questionNumber: 29, text: '题目翻译：第五段中作者表达什么观点？\n答案：C\n解析：作者说学界已转变看法，却仍有教材和公众把这一 myth 当作事实，明确反对把斯密理论视为历史事实。' },
        { questionId: 'q4', questionNumber: 30, text: '题目翻译：最后一段的主要观点是什么？\n答案：D\n解析：Graeber 和 Humphrey 的论证都指向：没有纯粹物物交换经济的证据，故人类学家拒绝该类存在主张。' }
      ] },
      { sectionTitle: 'Questions 31-34 摘要填空', mode: 'group', questionRange: { start: 31, end: 34 }, items: [
        { questionId: 'q5', questionNumber: 31, text: '答案：A need\n解析：double coincidence of needs 对应 mutual need；空前有 mutual，填名词 need。' },
        { questionId: 'q6', questionNumber: 32, text: '答案：F commodity\n解析：斯密提出使用 specific commodity（如金或银）充当货币。' },
        { questionId: 'q7', questionNumber: 33, text: '答案：E surplus\n解析：肉店老板有超过自己可消费量的肉，即 a surplus of goods。' },
        { questionId: 'q8', questionNumber: 34, text: '答案：B wealth\n解析：货币除交换外还可作 means of storing wealth，保护累积的财富。' }
      ] },
      { sectionTitle: 'Questions 35-40 判断题', mode: 'group', questionRange: { start: 35, end: 40 }, items: [
        { questionId: 'q9', questionNumber: 35, text: '答案：YES\n解析：作者说这些论点“only relatively recently attracted the attention they deserve”，说明过去本应更重视。' },
        { questionId: 'q10', questionNumber: 36, text: '答案：NOT GIVEN\n解析：原文只说可用约定记账单位记录价值，没有比较货币出现前后“给商品定价是否更难”。' },
        { questionId: 'q11', questionNumber: 37, text: '答案：YES\n解析：作者用 incomprehensibly 评价这种 myth 仍延续到21世纪，直接表达难以理解。' },
        { questionId: 'q12', questionNumber: 38, text: '答案：NOT GIVEN\n解析：原文说明罗马帝国衰落后物物交换被用作货币替代方式，没有比较它与以前体系的成功程度。' },
        { questionId: 'q13', questionNumber: 39, text: '答案：NO\n解析：作者说人类学家提供 strong arguments，Humphrey 的研究是 definitive work；与“容易驳倒”相反。' },
        { questionId: 'q14', questionNumber: 40, text: '答案：NO\n解析：Graeber 认为物物交换发生在既有货币之后；Humphrey 说没有纯粹物物交换经济，两者结论一致。' }
      ] }
    ],
    audit: { source: 'Supplied Word passage and PDF visual answer/explanation pages', verifiedAt: '2026-11-16T00:00:00.000+08:00', confidence: 0.96 }
  });
})(typeof window !== 'undefined' ? window : globalThis);
