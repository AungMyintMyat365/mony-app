/**
 * Mony Sync Core - Pure sync logic, no DOM dependencies
 * Dependencies injected: storage, fetch, now, uuid, sleep
 */

export const API_BASE = 'https://mony.bencreator.dpdns.org/v1';

export function createSyncCore(deps) {
    const { storage, fetch, now, uuid, minInterval = 2000, sleep = (ms) => new Promise(r => setTimeout(r, ms)), onChange = () => {}, apiBase = API_BASE } = deps;

    // ─── LocalStorage keys ───
    const SYNC_KEY = 'mony.sync';
    const DATA_KEY = 'mony.v1';
    const BACKUP_KEY = 'mony.v1.backup';

    // ─── State ───
    let isSyncing = false;

    // ─── Helpers ───
    function getSyncState() {
        try { return JSON.parse(storage.getItem(SYNC_KEY)) || { token: null, cursor: 0, last: 0, rejected: [] }; }
        catch { return { token: null, cursor: 0, last: 0, rejected: [] }; }
    }

    function saveSyncState(state) {
        storage.setItem(SYNC_KEY, JSON.stringify(state));
    }

    function getData() {
        try { return JSON.parse(storage.getItem(DATA_KEY)) || { tx: [], n: 1, b: 0, lb: 0, dl: [] }; }
        catch { return { tx: [], n: 1, b: 0, lb: 0, dl: [] }; }
    }

    function saveData(data) {
        storage.setItem(DATA_KEY, JSON.stringify(data));
    }

    function normalizeData(data) {
        let changed = false;
        for (const entry of data.tx) {
            if (!entry.u) {
                entry.u = uuid();
                entry.c = entry.c || `${entry.d}T12:00:00+06:30`;
                entry.s = 0;
                entry.p = 0;
                changed = true;
            }
        }
        if (!data.dl) {
            data.dl = [];
            changed = true;
        }
        if (!data.b) { data.b = 0; changed = true; }
        if (!data.lb) { data.lb = 0; changed = true; }
        if (changed) saveData(data);
        return data;
    }

    function migrateIfNeeded() {
        const data = getData();
        let changed = false;
        for (const entry of data.tx) {
            if (!entry.u) {
                entry.u = uuid();
                entry.c = entry.c || `${entry.d}T12:00:00+06:30`;
                entry.s = 0;
                entry.p = 0;
                changed = true;
            }
        }
        if (!data.dl) {
            data.dl = [];
            changed = true;
        }
        if (data.b === undefined || data.b === null) { data.b = 0; changed = true; }
        if (data.lb === undefined || data.lb === null) { data.lb = 0; changed = true; }
        if (changed) {
            if (!storage.getItem(BACKUP_KEY)) {
                const current = storage.getItem(DATA_KEY);
                if (current) storage.setItem(BACKUP_KEY, current);
            }
            saveData(data);
        }
    }

    // ─── Link / Token ───
    async function redeemCode(code) {
        const res = await fetch(`${apiBase}/link/redeem`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
            throw new Error(err.detail);
        }
        const { token } = await res.json();
        const state = getSyncState();
        state.token = token;
        state.cursor = 'snap:0';
        state.last = 0;
        state.rejected = [];
        saveSyncState(state);
        return token;
    }

    function clearToken() {
        const state = getSyncState();
        state.token = null;
        state.cursor = 0;
        state.last = 0;
        state.rejected = [];
        saveSyncState(state);
    }

    // ─── Build push entries ───
    function buildPushEntries(data) {
        const state = getSyncState();
        const rejected = new Set(state.rejected || []);
        const pending = data.tx.filter(e => e.s === 0 && !rejected.has(e.u)).slice(0, 100);
        const entries = pending.map(e => ({
            client_id: e.u,
            kind: e.k,
            amount: e.a,
            note: e.n,
            day: e.d,
            created: e.c,
            deleted: false
        }));
        for (const cid of data.dl) {
            entries.push({ client_id: cid, deleted: true });
        }
        return entries;
    }

    // ─── Apply acks ───
    function applyAcks(data, acks) {
        let dlCleared = 0;
        for (const ack of acks) {
            if (ack.status === 'accepted') {
                const idx = data.tx.findIndex(e => e.u === ack.client_id);
                if (idx >= 0) data.tx[idx].s = 1;
            } else if (ack.status === 'deleted') {
                const idx = data.tx.findIndex(e => e.u === ack.client_id);
                if (idx >= 0) data.tx.splice(idx, 1);
                const dlIdx = data.dl.indexOf(ack.client_id);
                if (dlIdx >= 0) {
                    data.dl.splice(dlIdx, 1);
                    dlCleared++;
                }
            } else if (ack.status === 'rejected') {
                const state = getSyncState();
                if (!state.rejected.includes(ack.client_id)) {
                    state.rejected.push(ack.client_id);
                    saveSyncState(state);
                }
                // Also remove from dl if it's a rejected tombstone
                const dlIdx = data.dl.indexOf(ack.client_id);
                if (dlIdx >= 0) {
                    data.dl.splice(dlIdx, 1);
                    dlCleared++;
                }
            }
        }
        return dlCleared;
    }

    // ─── Apply changes (server -> local) ───
    function applyChanges(data, changes) {
        for (const ch of changes) {
            if (ch.op === 'delete') {
                const idx = data.tx.findIndex(e => e.u === ch.client_id);
                if (idx >= 0) data.tx.splice(idx, 1);
                const dlIdx = data.dl.indexOf(ch.client_id);
                if (dlIdx >= 0) data.dl.splice(dlIdx, 1);
            } else if (ch.op === 'insert' || ch.op === 'update') {
                // Skip if locally deleted (tombstone not yet pushed)
                if (data.dl.includes(ch.client_id)) continue;
                const existingIdx = data.tx.findIndex(e => e.u === ch.client_id);
                if (existingIdx >= 0) {
                    const e = data.tx[existingIdx];
                    e.k = ch.kind;
                    e.a = ch.amount;
                    e.n = ch.note;
                    e.d = ch.day;
                    e.s = 1;
                } else {
                    data.tx.push({
                        id: data.n++,
                        k: ch.kind,
                        a: ch.amount,
                        n: ch.note,
                        d: ch.day,
                        u: ch.client_id,
                        c: ch.created,
                        s: 1,
                        p: 0
                    });
                }
            }
        }
    }

    // ─── Rate limiting between calls ───
    let lastCallAt = 0;
    async function respectMinInterval() {
        const elapsed = now() - lastCallAt;
        if (elapsed < minInterval) {
            await sleep(minInterval - elapsed);
        }
        lastCallAt = now();
    }

    // ─── Sync core ───
    async function syncOnce(token, cursor) {
        await respectMinInterval();

        const data = getData();
        const pushEntries = buildPushEntries(data).slice(0, 100);

        let attempt = 0;
        const maxAttempts = 5;
        let res;

        while (attempt < maxAttempts) {
            attempt++;
            res = await fetch(`${apiBase}/sync`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ cursor, entries: pushEntries })
            });

            if (res.status === 429 || res.status === 503) {
                const retryAfter = parseInt(res.headers.get('Retry-After') || '2', 10);
                await sleep(retryAfter * 1000);
                continue;
            }
            break;
        }

        if (res.status === 401) {
            clearToken();
            throw new Error('LINK_REVOKED');
        }
        if (res.status === 403) {
            const err = await res.json().catch(() => ({ detail: 'Forbidden' }));
            throw new Error(err.detail);
        }
        if (res.status === 400 || res.status === 422) {
            const err = await res.json().catch(() => ({ detail: 'Bad request' }));
            throw new Error(err.detail);
        }
        if (!res.ok) {
            throw new Error(`Sync failed: HTTP ${res.status}`);
        }

        const response = await res.json();
        const data2 = getData();

        applyAcks(data2, response.acks);
        applyChanges(data2, response.changes);
        saveData(data2);

        const state = getSyncState();
        state.cursor = response.new_cursor;
        state.last = now();
        saveSyncState(state);

        return {
            hasMore: response.has_more,
            cursor: response.new_cursor,
            pushed: pushEntries.length,
            received: response.changes.length
        };
    }

    async function sync() {
        if (isSyncing) return { inFlight: true };
        isSyncing = true;

        try {
            const state = getSyncState();
            if (!state.token) throw new Error('NOT_LINKED');

            let cursor = state.cursor;
            let result;

            // Helper: check if cursor is a snapshot cursor
            const isSnapshot = (cur) => typeof cur === 'string' && cur.startsWith('snap:');
            const isFirstLink = isSnapshot(cursor);

            // First link or resumed snapshot: fetch all pages
            if (isFirstLink) {
                do {
                    result = await syncOnce(state.token, cursor);
                    cursor = result.cursor;
                } while (result.hasMore);

                // After snapshot, push any remaining pending + tombstones until done
                while (true) {
                    const data = getData();
                    const rej = new Set(getSyncState().rejected || []);
                    const pendingCount = data.tx.filter(e => e.s === 0 && !rej.has(e.u)).length;
                    const dlCount = data.dl.length;
                    if (pendingCount === 0 && dlCount === 0) break;

                    result = await syncOnce(state.token, cursor);
                    cursor = result.cursor;
                    // If no progress, stop
                    if (result.pushed === 0 && result.received === 0) break;
                }

                onChange(result);
                return { firstLink: true };
            }

            // Normal sync: push pending + tombstones, repeat while progress
            // Always make at least one call to pull server changes
            let firstCall = true;
            while (true) {
                const data = getData();
                const rej = new Set(getSyncState().rejected || []);
                    const pendingCount = data.tx.filter(e => e.s === 0 && !rej.has(e.u)).length;
                const dlCount = data.dl.length;

                if (!firstCall && pendingCount === 0 && dlCount === 0 && !(result && result.hasMore)) break;
                firstCall = false;

                result = await syncOnce(state.token, cursor);
                cursor = result.cursor;

                // No progress = stop (provably finite)
                if (result.pushed === 0 && result.received === 0) break;
            }

            onChange(result);
            return { firstLink: false };
        } catch (err) {
            onChange({ error: err.message });
            throw err;
        } finally {
            isSyncing = false;
        }
    }

    // ─── Local entry operations (called by UI) ───
    function addEntry(entry) {
        const data = getData();
        const newEntry = {
            id: data.n++,
            k: entry.k,
            a: entry.a,
            n: entry.n,
            d: entry.d,
            u: uuid(),
            c: new Date().toISOString(),
            s: 0,
            p: 0
        };
        data.tx.push(newEntry);
        saveData(data);
        return newEntry;
    }

    function updateEntry(id, updates) {
        const data = getData();
        const idx = data.tx.findIndex(e => e.id === id);
        if (idx < 0) return null;
        const entry = data.tx[idx];

        const oldClientId = entry.u;
        if (entry.s === 1) {
            data.dl.push(oldClientId);
        }

        const newEntry = {
            id: data.n++,
            k: updates.k ?? entry.k,
            a: updates.a ?? entry.a,
            n: updates.n ?? entry.n,
            d: updates.d ?? entry.d,
            u: uuid(),
            c: new Date().toISOString(),
            s: 0,
            p: updates.p ?? entry.p
        };
        data.tx[idx] = newEntry;
        saveData(data);
        return newEntry;
    }

    function deleteEntry(id) {
        const data = getData();
        const idx = data.tx.findIndex(e => e.id === id);
        if (idx < 0) return;
        const entry = data.tx[idx];
        if (entry.s === 1) {
            data.dl.push(entry.u);
        }
        data.tx.splice(idx, 1);
        saveData(data);
    }

    function restoreEntry(entry) {
        const data = getData();
        if (!entry) return;
        // If tombstone exists in dl, remove it and re-add entry unchanged (s stays 1)
        const dlIdx = data.dl.indexOf(entry.u);
        if (dlIdx >= 0) {
            data.dl.splice(dlIdx, 1);
            data.tx.push({ ...entry, id: data.n++ });
            saveData(data);
            return;
        }
        // If already synced (tombstone already pushed), re-add with new u and s=0
        if (entry.s === 1) {
            const newEntry = {
                id: data.n++,
                k: entry.k,
                a: entry.a,
                n: entry.n,
                d: entry.d,
                u: uuid(),
                c: new Date().toISOString(),
                s: 0,
                p: entry.p
            };
            data.tx.push(newEntry);
            saveData(data);
            return;
        }
        // Never synced - re-add unchanged
        data.tx.push({ ...entry, id: data.n++ });
        saveData(data);
    }

    // ─── Export / Import ───
    function exportBackup() {
        const data = getData();
        const state = getSyncState();
        return JSON.stringify({
            ...data,
            syncState: { last: state.last, rejected: state.rejected }
        }, null, 2);
    }

    function importBackup(json) {
        try {
            const parsed = JSON.parse(json);
            if (!parsed.tx || !Array.isArray(parsed.tx)) return false;
            storage.setItem(DATA_KEY, JSON.stringify(parsed));
            const state = getSyncState();
            state.last = parsed.syncState?.last || 0;
            state.rejected = parsed.syncState?.rejected || [];
            saveSyncState(state);
            // Normalize imported data (add missing fields)
            normalizeData(getData());
            return true;
        } catch {
            return false;
        }
    }

    // ─── Getters for UI ───
    function getSyncStatus() {
        const state = getSyncState();
        const data = getData();
        const rejectedSet = new Set(state.rejected || []);
        return {
            linked: !!state.token,
            lastSync: state.last,
            pending: data.tx.filter(e => e.s === 0 && !rejectedSet.has(e.u)).length,
            rejected: state.rejected.length,
            cursor: state.cursor
        };
    }

    function getRejectedIds() {
        return getSyncState().rejected;
    }

    function getPendingCount() {
        const state = getSyncState();
        const data = getData();
        const rejectedSet = new Set(state.rejected || []);
        return data.tx.filter(e => e.s === 0 && !rejectedSet.has(e.u)).length;
    }

    // ─── Debounced sync trigger ───
    let syncTimeout = null;
    function triggerSync() {
        if (syncTimeout) clearTimeout(syncTimeout);
        syncTimeout = setTimeout(() => {
            sync().then(r => { if (r && r.inFlight) triggerSync(); }).catch(e => console.warn('Background sync failed:', e.message));
        }, 3000);
    }

    // ─── Public API ───
    return {
        migrateIfNeeded,
        redeemCode,
        clearToken,
        sync,
        addEntry,
        updateEntry,
        deleteEntry,
        restoreEntry,
        exportBackup,
        importBackup,
        getSyncStatus,
        getRejectedIds,
        getPendingCount,
        triggerSync,
        getData,
        saveData
    };
}

// ─── Default deps for browser ───
export function createBrowserDeps() {
    return {
        storage: localStorage,
        fetch: window.fetch.bind(window),
        now: () => Date.now(),
        uuid: () => crypto.randomUUID(),
        sleep: (ms) => new Promise(r => setTimeout(r, ms))
    };
}