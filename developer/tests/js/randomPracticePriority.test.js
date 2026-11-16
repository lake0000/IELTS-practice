#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.resolve(here, '..', '..', '..', 'js', 'presentation', 'app-actions.js'), 'utf8');
const start = source.indexOf('    function normalizeRandomPracticeFrequency(');
const end = source.indexOf('\n    async function startRandomPractice(', start);
assert.notEqual(start, -1, 'random priority helpers must exist');
assert.notEqual(end, -1, 'random priority helper boundary must exist');

const sandbox = { Set, String, Array, Math: Object.create(Math), console: { warn() {} } };
sandbox.Math.random = () => 0;
vm.createContext(sandbox);
vm.runInContext(source.slice(start, end), sandbox, { filename: 'app-actions.js#random-priority' });

const catalog = [
    { id: 'high-new', frequency: '高频' },
    { id: 'secondary-new', frequency: '次高频' },
    { id: 'high-done', frequency: 'high' },
    { id: 'low-new', frequency: '低频' }
];
const practiced = sandbox.collectRandomPracticeExamIds([
    { examId: 'high-done' },
    { suiteEntrySummaries: [{ examId: 'secondary-done' }] }
]);
assert.equal(sandbox.getRandomPracticePriority(catalog[0], practiced), 0);
assert.equal(sandbox.getRandomPracticePriority(catalog[1], practiced), 1);
assert.equal(sandbox.getRandomPracticePriority(catalog[2], practiced), 2);
assert.equal(sandbox.pickPriorityRandomExam(catalog, practiced).id, 'high-new');
assert.equal(sandbox.pickPriorityRandomExam(catalog.slice(1), practiced).id, 'secondary-new');
assert.equal(sandbox.pickPriorityRandomExam([catalog[2], catalog[3]], practiced).id, 'high-done');

const renamedCatalog = [{ id: 'new-id', type: 'reading', title: 'Same passage' }];
sandbox.global = {
    BrowseLearningState: {
        completionIdentity(exam) { return 'key:' + exam.id; },
        buildIndex(records) {
            assert.equal(records[0].title, 'Same passage');
            return new Map([['key:new-id', { percentage: 80 }]]);
        }
    }
};
const reconciled = sandbox.collectRandomPracticeExamIds([
    { examId: 'old-id', title: 'Same passage' }
], renamedCatalog);
assert.equal(reconciled.has('new-id'), true, 'alias-aware history must treat a renamed catalog ID as practiced');

sandbox.global = {};
const titleReconciled = sandbox.collectRandomPracticeExamIds([
    { examId: 'legacy-carbon-id', title: 'Carbon footprints' }
], [{ id: 'current-carbon-id', type: 'reading', title: 'Carbon footprints' }]);
assert.equal(titleReconciled.has('current-carbon-id'), true,
    'unique historical titles must reconcile even when the old ID is absent from the current catalog');

process.stdout.write(JSON.stringify({
    status: 'pass',
    detail: 'random practice prioritizes new high, then new secondary-high, then attempted high; suite entries count as practiced'
}));
