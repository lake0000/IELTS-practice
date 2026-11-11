#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.resolve(here, '..', '..', '..', 'js', 'main.js'), 'utf8');
const start = source.indexOf('async function performSearch(');
const end = source.indexOf('\nasync function toggleBulkDelete()', start);
assert.notEqual(start, -1, 'performSearch must exist');
assert.notEqual(end, -1, 'performSearch end boundary must exist');

const cards = [
    { id: 'p3-flora', title: 'Flora', category: 'P3', type: 'reading' },
    { id: 'p3-other', title: 'Other', category: 'P3', type: 'reading' }
];
const draft = {
    status: 'selecting',
    categories: ['P1', 'P2', 'P3'],
    stageIndex: 2,
    pickedByCategory: { P1: { examId: 'p1' }, P2: { examId: 'p2' } }
};
let renderedOptions = null;
let refreshed = 0;
const windowStub = {
    getCustomSuiteDraftState() { return draft; },
    CustomSuiteSelection: { refresh() { refreshed += 1; } },
    ExamActions: {
        displayExams(results, options) {
            renderedOptions = { results, options };
            return true;
        }
    }
};
const sandbox = {
    window: windowStub,
    console: { log() {} },
    beginBrowseResultsRequest() { return 1; },
    isBrowseResultsRequestCurrent() { return true; },
    async resolveActiveExamIndex() { return cards; },
    async setupBrowseControls() { return true; },
    getBrowseFilteredExamBase(exams) { return exams; },
    loadExamList() { throw new Error('non-empty query should not reload the ordinary list'); }
};
vm.createContext(sandbox);
vm.runInContext(source.slice(start, end), sandbox, { filename: 'js/main.js#performSearch' });

const result = await sandbox.performSearch('flora');
assert.deepEqual(JSON.parse(JSON.stringify(result)), [cards[0]]);
assert.equal(renderedOptions.options.selectionMode, 'custom-suite');
assert.equal(renderedOptions.options.customSuiteDraft, draft);
assert.equal(refreshed, 1, 'the selection side panel must remain synchronized after search rendering');

process.stdout.write(JSON.stringify({
    status: 'pass',
    detail: 'search preserves the in-progress custom-suite card selection mode and panel'
}));
