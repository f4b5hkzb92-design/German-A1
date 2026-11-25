(function (global) {
  'use strict';

  const IDB_NAME = 'DeutschA1CloudDB';
  const IDB_STORE = 'snapshots';
  const CLOUD_ACCOUNT_KEY = 'deutsch_a1_cloud_account_v1';
  const STORAGE_KEY = 'deutsch_a1_pro_v3';
  const RESET_SENTINEL = 'deutsch_a1_reset_marker_v3';

  function loadAccount() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(CLOUD_ACCOUNT_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return { email: '', syncEndpoint: '', lastSyncedAt: null, syncId: '' };
  }

  function saveAccount(acc) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(CLOUD_ACCOUNT_KEY, JSON.stringify(acc));
      }
    } catch (e) {}
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const req = global.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function mirrorToIndexedDB(userDataObj) {
    try {
      const db = await openIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({
          updatedAt: Date.now(),
          payload: userDataObj
        }, 'primary_profile');
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      // Silent fallback in environments without IndexedDB
    }
  }

  async function recoverFromIndexedDBIfNeeded(onRecovered) {
    try {
      if (!global.localStorage) return false;
      if (global.localStorage.getItem(RESET_SENTINEL)) return false;
      const existing = global.localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing);
        if (parsed && (parsed.xp > 0 || (parsed.masteredWords && parsed.masteredWords.length > 0))) {
          return false;
        }
      }

      const db = await openIdb();
      const record = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get('primary_profile');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      if (record && record.payload && record.payload.xp > 0) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(record.payload));
        if (typeof onRecovered === 'function') onRecovered(record.payload);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function encodeSyncCode(payloadObj) {
    const json = JSON.stringify({
      v: 1,
      ts: Date.now(),
      data: payloadObj
    });
    const utf8Bytes = encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    );
    return 'DA1-' + global.btoa(utf8Bytes);
  }

  function decodeSyncCode(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed.startsWith('DA1-')) {
      throw new Error('არასწორი სინქრონიზაციის კოდი (უნდა იწყებოდეს DA1-ით)');
    }
    const b64 = trimmed.slice(4);
    const bin = global.atob(b64);
    const pct = Array.prototype.map.call(bin, (c) =>
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join('');
    const parsed = JSON.parse(decodeURIComponent(pct));
    if (!parsed || typeof parsed.data !== 'object' || parsed.data === null) {
      throw new Error('დაზიანებული მონაცემები');
    }
    return parsed.data;
  }

  async function pushToCloudEndpoint(userDataObj) {
    const acc = loadAccount();
    if (!acc.syncEndpoint || !acc.email || typeof global.fetch !== 'function') {
      return { synced: false, reason: 'no-endpoint' };
    }
    try {
      const res = await global.fetch(acc.syncEndpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: acc.email,
          updatedAt: new Date().toISOString(),
          profile: userDataObj
        })
      });
      if (res.ok) {
        acc.lastSyncedAt = new Date().toLocaleString('ka-GE');
        saveAccount(acc);
        return { synced: true };
      }
    } catch (e) {}
    return { synced: false, reason: 'network' };
  }

  global.DeutschCloudSync = {
    loadAccount,
    saveAccount,
    mirrorToIndexedDB,
    recoverFromIndexedDBIfNeeded,
    encodeSyncCode,
    decodeSyncCode,
    pushToCloudEndpoint
  };
})(typeof window !== 'undefined' ? window : globalThis);
