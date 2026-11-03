#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const addedIds = [
    'c10-test1-p2', 'c10-test1-p3', 'c10-test2-p2', 'c10-test3-p1',
    'c10-test3-p3', 'c10-test4-p1', 'c10-test4-p2', 'p1-high-249'
];

function run(relativePath, context) {
    vm.runInContext(fs.readFileSync(path.join(root, relativePath), 'utf8'), context, { filename: relativePath });
}

const window = {};
const context = vm.createContext({ window, globalThis: window, console });
run('assets/generated/reading-exams/manifest.js', context);
run('assets/generated/reading-explanations/manifest.js', context);

for (const id of addedIds) {
    const entry = window.__READING_EXAM_MANIFEST__[id];
    assert.ok(entry, `${id} must exist in the integrated exam manifest`);
    assert.equal(entry.examId, id);
    assert.ok(entry.zyzPassageId, `${id} must have a stable integration identity`);
    assert.ok(window.__READING_EXPLANATION_MANIFEST__[id], `${id} must have an explanation manifest entry`);
    assert.ok(fs.existsSync(path.join(root, 'assets/generated/reading-exams', `${id}.js`)));
    assert.ok(fs.existsSync(path.join(root, 'assets/generated/reading-explanations', `${id}.js`)));
}

assert.deepEqual(Array.from(window.__CAMBRIDGE_10_SUITES__['1']), ['p1-low-11', 'c10-test1-p2', 'c10-test1-p3']);
assert.deepEqual(Array.from(window.__CAMBRIDGE_10_SUITES__['2']), ['p1-high-01', 'c10-test2-p2', 'p3-medium-154']);
assert.deepEqual(Array.from(window.__CAMBRIDGE_10_SUITES__['3']), ['c10-test3-p1', 'p2-low-64', 'c10-test3-p3']);
assert.deepEqual(Array.from(window.__CAMBRIDGE_10_SUITES__['4']), ['c10-test4-p1', 'c10-test4-p2', 'p3-low-59']);
assert.equal(window.__READING_EXAM_MANIFEST__['p2-medium-246'], undefined, 'duplicate passage ID must not be imported');
assert.equal(window.__READING_EXAM_MANIFEST__['p3-high-250'], undefined, 'near-duplicate marketing passage must not be imported');

for (const id of addedIds) {
    let examPayload = null;
    let explanationPayload = null;
    window.__READING_EXAM_DATA__ = { register(key, payload) { if (key === id) examPayload = payload; } };
    window.__READING_EXPLANATION_DATA__ = { register(key, payload) { if (key === id) explanationPayload = payload; } };
    run(`assets/generated/reading-exams/${id}.js`, context);
    run(`assets/generated/reading-explanations/${id}.js`, context);
    assert.ok(examPayload && typeof examPayload === 'object', `${id} exam payload must register`);
    assert.ok(explanationPayload && typeof explanationPayload === 'object', `${id} explanation payload must register`);
}

console.log(JSON.stringify({ status: 'pass', detail: '8 unique passages and 4 deduplicated Cambridge suites verified' }));
