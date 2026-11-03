#!/usr/bin/env node
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

function createFetchMock(initialRecords = []) {
    const state = {
        records: structuredClone(initialRecords),
        meta: new Map(),
        calls: []
    };
    const response = (status, payload) => ({
        ok: status >= 200 && status < 300,
        status,
        async json() { return structuredClone(payload); }
    });
    const fetch = async (url, options = {}) => {
        const method = String(options.method || 'GET').toUpperCase();
        const parsed = new URL(url, 'http://127.0.0.1:18081/');
        const body = options.body ? JSON.parse(options.body) : {};
        state.calls.push({ method, path: parsed.pathname, body });
        if (parsed.pathname === '/api/sqlite/status') {
            return response(200, { ok: true, backend: 'sqlite', recordCount: state.records.length });
        }
        if (parsed.pathname === '/api/sqlite/practice-records' && method === 'GET') {
            return response(200, { ok: true, records: state.records });
        }
        if (parsed.pathname === '/api/sqlite/practice-records' && method === 'POST') {
            const index = state.records.findIndex((item) => String(item.id) === String(body.record.id));
            if (index >= 0) state.records[index] = structuredClone(body.record);
            else state.records.unshift(structuredClone(body.record));
            return response(200, { ok: true, record: body.record });
        }
        if (parsed.pathname === '/api/sqlite/practice-records/replace' && method === 'POST') {
            state.records = structuredClone(body.records || []);
            return response(200, { ok: true, records: state.records });
        }
        if (parsed.pathname === '/api/sqlite/practice-records/full-wrong-export' && method === 'POST') {
            return response(200, { ok: true, export: {
                schemaVersion: 'PracticeFullWrongExportV1', ids: body.ids || [], records: []
            } });
        }
        if (parsed.pathname.startsWith('/api/sqlite/practice-records/') && method === 'GET') {
            const id = decodeURIComponent(parsed.pathname.split('/').pop());
            const record = state.records.find((item) => String(item.id) === id);
            return record ? response(200, { ok: true, record }) : response(404, { ok: false, error: 'not found' });
        }
        if (parsed.pathname.startsWith('/api/sqlite/meta/')) {
            const key = decodeURIComponent(parsed.pathname.split('/').pop());
            if (method === 'PUT') {
                state.meta.set(key, structuredClone(body.value));
                return response(200, { ok: true, value: body.value });
            }
            return response(200, { ok: true, value: state.meta.has(key) ? state.meta.get(key) : null });
        }
        return response(404, { ok: false, error: 'not found' });
    };
    return { fetch, state };
}

function loadBackend(fetch, port = '18081') {
    const window = {
        console,
        fetch,
        location: { protocol: 'http:', port, href: `http://127.0.0.1:${port}/` }
    };
    const context = vm.createContext({
        window, globalThis: window, console, fetch, location: window.location,
        setTimeout, clearTimeout, Date, Math, JSON, URL
    });
    const source = fs.readFileSync(path.join(repoRoot, 'js/core/sqlitePracticeBackend.js'), 'utf8');
    vm.runInContext(source, context, { filename: 'js/core/sqlitePracticeBackend.js' });
    const syncSource = fs.readFileSync(path.join(repoRoot, 'js/core/sqlitePracticeSync.js'), 'utf8');
    vm.runInContext(syncSource, context, { filename: 'js/core/sqlitePracticeSync.js' });
    return { backend: window.SqlitePracticeBackend, sync: window.SqlitePracticeSync };
}

async function main() {
    const existing = { id: 'record-1', examId: 'p1-high-01', type: 'reading' };
    const mock = createFetchMock([existing]);
    const { backend, sync } = loadBackend(mock.fetch);

    assert.strictEqual((await backend.list())[0].id, 'record-1');
    const saved = await backend.saveRecord({ id: 'record-2', examId: 'p2-high-09', type: 'reading' });
    assert.strictEqual(saved.id, 'record-2');
    assert.strictEqual((await backend.getById('record-2')).examId, 'p2-high-09');
    assert.strictEqual((await backend.replace([existing])).length, 1);

    const exported = await backend.exportFullWrongRecords(['record-1'], { wrongOnly: true });
    assert.strictEqual(exported.schemaVersion, 'PracticeFullWrongExportV1');
    assert.deepStrictEqual(exported.ids, ['record-1']);

    const vocab = { schemaVersion: 'VocabStateV1', lists: { default: { words: [] } } };
    await backend.writeVocabState(vocab);
    assert.strictEqual((await backend.readVocabState(null)).schemaVersion, 'VocabStateV1');

    const merged = sync.mergeRecords(
        [{ id: 'merge-1', updatedAt: '2026-11-01T00:00:00Z', wrongReasonUpdatedAt: '2026-11-03T00:00:00Z', source: 'app' }],
        [{ id: 'merge-1', updatedAt: '2026-11-02T00:00:00Z', source: 'sqlite' }]
    );
    assert.strictEqual(merged[0].source, 'app', 'newer wrong-reason annotations must win startup merge');

    let formalPortFetchCalled = false;
    const { backend: formalBackend } = loadBackend(async () => { formalPortFetchCalled = true; }, '8081');
    assert.strictEqual(await formalBackend.isAvailable(), false, 'integration backend must stay disabled on formal port 8081');
    assert.strictEqual(formalPortFetchCalled, false);

    console.log(JSON.stringify({
        status: 'pass',
        detail: 'SQLite backend list/save/get/replace/export/meta, annotation merge and 8081 isolation covered',
        passed: 7,
        total: 7
    }, null, 2));
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
