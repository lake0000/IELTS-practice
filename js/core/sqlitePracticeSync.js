(function initSqlitePracticeSync(global) {
    'use strict';

    if (global.SqlitePracticeSync && global.SqlitePracticeSync.__stable === true) return;

    const SYNC_DELAY_MS = 400;
    let runningPromise = null;
    let pending = false;
    let timer = null;
    let unsubscribe = null;

    function clone(value) {
        if (value == null || typeof value !== 'object') return value ?? null;
        return JSON.parse(JSON.stringify(value));
    }

    function recordId(record) {
        return String(record && (record.id || record.recordId || record.sessionId) || '').trim();
    }

    function recordTimestamp(record) {
        return Math.max(0, ...[
            record && record.updatedAt,
            record && record.completedAt,
            record && record.endTime,
            record && record.wrongReasonUpdatedAt,
            record && record.metadata && record.metadata.wrongReasonUpdatedAt,
            record && record.date,
            record && record.timestamp,
            record && record.createdAt
        ].map((value) => {
            const timestamp = Date.parse(value || '');
            return Number.isFinite(timestamp) ? timestamp : 0;
        }));
    }

    function mergeRecords(appRecords, sqliteRecords) {
        const merged = new Map();
        const add = (record, source) => {
            const id = recordId(record);
            if (!id) return;
            const existing = merged.get(id);
            if (!existing || recordTimestamp(record) > recordTimestamp(existing.record)
                || (recordTimestamp(record) === recordTimestamp(existing.record) && source === 'app')) {
                merged.set(id, { source, record: clone(record) });
            }
        };
        (Array.isArray(sqliteRecords) ? sqliteRecords : []).forEach((record) => add(record, 'sqlite'));
        (Array.isArray(appRecords) ? appRecords : []).forEach((record) => add(record, 'app'));
        return Array.from(merged.values()).map((entry) => entry.record);
    }

    async function availableBackend() {
        const backend = global.SqlitePracticeBackend;
        if (!backend || typeof backend.isAvailable !== 'function') return null;
        return await backend.isAvailable({ force: true }) ? backend : null;
    }

    async function replaceAppData(records) {
        const appData = global.AppData;
        if (!appData || !appData.backups) return false;
        const preview = await appData.backups.previewImport({
            practice_records: Array.isArray(records) ? records : []
        }, { practiceMode: 'replace' });
        await appData.backups.commitImport(preview.id, {
            practiceMode: 'replace',
            operationId: `sqlite-bootstrap-${Date.now()}`
        });
        return true;
    }

    async function performSync(options = {}) {
        const appData = global.AppData;
        if (!appData || !appData.practice) return { available: false, reason: 'app-data-unavailable' };
        if (appData.ready) await appData.ready;
        const backend = await availableBackend();
        if (!backend) return { available: false, reason: 'sqlite-unavailable' };

        const appRecords = await appData.practice.list({ projection: 'full' });
        if (options.fromAppOnly === true) {
            await backend.replace(appRecords);
            if (typeof appData.practice.getStats === 'function') {
                await backend.writeMeta('practice_stats_v2', await appData.practice.getStats());
            }
            return { available: true, direction: 'app-to-sqlite', count: appRecords.length };
        }

        const sqliteRecords = await backend.list() || [];
        const merged = mergeRecords(appRecords, sqliteRecords);
        const appSignature = JSON.stringify(appRecords);
        const mergedSignature = JSON.stringify(merged);
        if (appSignature !== mergedSignature) await replaceAppData(merged);
        await backend.replace(merged);
        if (typeof appData.practice.getStats === 'function') {
            await backend.writeMeta('practice_stats_v2', await appData.practice.getStats());
        }
        return {
            available: true,
            direction: appRecords.length && sqliteRecords.length ? 'merge' : (sqliteRecords.length ? 'sqlite-to-app' : 'app-to-sqlite'),
            appCount: appRecords.length,
            sqliteCount: sqliteRecords.length,
            count: merged.length
        };
    }

    async function syncNow(options = {}) {
        if (runningPromise) {
            pending = true;
            return runningPromise;
        }
        runningPromise = performSync(options).catch((error) => {
            if (global.console && console.warn) console.warn('[SqlitePracticeSync] sync skipped:', error);
            return { available: false, reason: 'sync-failed', error: error && error.message };
        }).finally(() => {
            runningPromise = null;
            if (pending) {
                pending = false;
                schedule({ fromAppOnly: true });
            }
        });
        return runningPromise;
    }

    function schedule(options = { fromAppOnly: true }) {
        if (timer) global.clearTimeout(timer);
        timer = global.setTimeout(() => {
            timer = null;
            syncNow(options);
        }, SYNC_DELAY_MS);
    }

    async function init() {
        const appData = global.AppData;
        if (!appData || !appData.practice || !appData.backups) return false;
        if (appData.ready) await appData.ready;
        const result = await syncNow();
        if (typeof appData.backups.onDataCommitted === 'function' && !unsubscribe) {
            unsubscribe = appData.backups.onDataCommitted(() => schedule({ fromAppOnly: true }));
        }
        return result.available === true;
    }

    global.SqlitePracticeSync = Object.freeze({
        __stable: true,
        init,
        syncNow,
        mergeRecords
    });

    const start = () => init().catch((error) => {
        if (global.console && console.warn) console.warn('[SqlitePracticeSync] initialization skipped:', error);
    });
    if (global.document && global.document.readyState === 'loading') {
        global.document.addEventListener('DOMContentLoaded', start, { once: true });
    } else if (typeof global.setTimeout === 'function') {
        global.setTimeout(start, 0);
    }
})(typeof window !== 'undefined' ? window : globalThis);
