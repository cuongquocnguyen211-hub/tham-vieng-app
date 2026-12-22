/* Data layer: local-first storage with sync-ready records.
 * Every record has id, createdAt, updatedAt, deleted (tombstone), device.
 * Backups / team packages can be merged by updatedAt (last writer wins).
 */
(function (global) {
  'use strict';
  const NS = 'tv1:';
  const COLLECTIONS = ['people', 'visits', 'favorites', 'overrides', 'reviews'];

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function now() { return new Date().toISOString(); }
  function read(key, dflt) {
    try { const v = localStorage.getItem(NS + key); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; }
  }
  function write(key, val) { localStorage.setItem(NS + key, JSON.stringify(val)); }

  function deviceId() {
    let d = read('device', null);
    if (!d) { d = uuid(); write('device', d); }
    return d;
  }

  const Store = {
    uuid, now,
    settings() {
      return Object.assign({ visitor: '', role: 'user', fontScale: 1, adminPinHash: '', lockPinHash: '', pinSalt: '', consentNote: true, lastBackup: '' }, read('settings', {}));
    },
    saveSettings(patch) { const s = Object.assign(this.settings(), patch); write('settings', s); return s; },

    all(col, includeDeleted) {
      const arr = read(col, []);
      return includeDeleted ? arr : arr.filter(r => !r.deleted);
    },
    get(col, id) { return this.all(col).find(r => r.id === id) || null; },
    put(col, rec) {
      const arr = read(col, []);
      const t = now();
      if (!rec.id) { rec.id = uuid(); rec.createdAt = t; }
      rec.updatedAt = t; rec.device = deviceId();
      if (!rec.by) rec.by = this.settings().visitor || '';
      const i = arr.findIndex(r => r.id === rec.id);
      if (i >= 0) arr[i] = Object.assign({}, arr[i], rec); else arr.push(rec);
      write(col, arr);
      return rec;
    },
    remove(col, id) {
      const arr = read(col, []);
      const r = arr.find(x => x.id === id);
      if (r) {
        // Tombstone: keep id so the deletion syncs; wipe personal content.
        Object.keys(r).forEach(k => { if (!['id', 'createdAt'].includes(k)) delete r[k]; });
        r.deleted = true; r.updatedAt = now(); r.device = deviceId();
        write(col, arr);
      }
    },

    // Favorites keyed by "s:<id>" or "p:<id>"
    isFav(key) { return this.all('favorites').some(f => f.key === key); },
    toggleFav(key, label) {
      const f = this.all('favorites').find(x => x.key === key);
      if (f) { this.remove('favorites', f.id); return false; }
      this.put('favorites', { key, label }); return true;
    },

    // ---------- Hashing / crypto ----------
    async hash(text) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    },
    async setPin(kind, pin) {
      const s = this.settings();
      const salt = s.pinSalt || uuid();
      const h = pin ? await this.hash(salt + ':' + pin) : '';
      const patch = { pinSalt: salt }; patch[kind] = h;
      this.saveSettings(patch);
    },
    async checkPin(kind, pin) {
      const s = this.settings();
      if (!s[kind]) return true;
      return (await this.hash(s.pinSalt + ':' + pin)) === s[kind];
    },
    async _key(pass, salt) {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    },
    async encrypt(obj, pass) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await this._key(pass, salt);
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
      const b64 = u => btoa(String.fromCharCode.apply(null, new Uint8Array(u)));
      return { format: 'thamvieng-backup', v: 1, enc: true, salt: b64(salt), iv: b64(iv), data: b64(ct) };
    },
    async decrypt(pkg, pass) {
      const unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
      const key = await this._key(pass, unb(pkg.salt));
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(pkg.iv) }, key, unb(pkg.data));
      return JSON.parse(new TextDecoder().decode(pt));
    },

    // ---------- Backup / team sync package ----------
    snapshot(cols) {
      const out = { format: 'thamvieng-data', v: 1, exportedAt: now(), device: deviceId(), by: this.settings().visitor, collections: {} };
      (cols || COLLECTIONS).forEach(c => { out.collections[c] = this.all(c, true); });
      return out;
    },
    merge(pkg) {
      if (!pkg || pkg.format !== 'thamvieng-data') throw new Error('Tệp không đúng định dạng dữ liệu Thăm Viếng.');
      const stats = { added: 0, updated: 0, kept: 0 };
      Object.keys(pkg.collections || {}).forEach(col => {
        if (!COLLECTIONS.includes(col)) return;
        const local = read(col, []);
        const map = new Map(local.map(r => [r.id, r]));
        (pkg.collections[col] || []).forEach(r => {
          const l = map.get(r.id);
          if (!l) { map.set(r.id, r); stats.added++; }
          else if ((r.updatedAt || '') > (l.updatedAt || '')) { map.set(r.id, r); stats.updated++; }
          else stats.kept++;
        });
        write(col, Array.from(map.values()));
      });
      return stats;
    },
    wipeAll() {
      Object.keys(localStorage).filter(k => k.startsWith(NS)).forEach(k => localStorage.removeItem(k));
    }
  };
  global.Store = Store;
})(window);
