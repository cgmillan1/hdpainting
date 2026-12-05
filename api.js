/* data layer: every read and write goes through window.API. */
(function () {
  if (window.APP_MOCK) { window.API = window.APP_MOCK; return; }
  const cfg = window.APP_CONFIG || {};
  const ready = !!(cfg.url && cfg.key && !/\{\{/.test(cfg.url + cfg.key) && window.supabase);
  const sb = ready ? window.supabase.createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce' } }) : null;
  const ok = ({ data, error }) => { if (error) throw new Error(error.message || String(error)); return data; };
  /* ---------- private photos and documents: signed links that expire (6 h), cached in memory ---------- */
  const SIGN = 'sb-sign:', TTL = 6 * 3600, signed = {}; let clientTok = null, lastClientSign = 0;
  const signedNow = (b, p) => { const x = signed[b + '/' + p]; return x && x.until > Date.now() ? x.url : null; };
  const keep = (b, p, url) => { if (url) signed[b + '/' + p] = { url, until: Date.now() + (TTL - 600) * 1000 }; };
  async function clientFiles() {
    if (!sb || !clientTok) return;
    try {
      const { data, error } = await sb.functions.invoke('client-files', { body: { tok: clientTok } });
      if (error || !data) return;
      ['photos', 'docs'].forEach(b => Object.entries(data[b] || {}).forEach(([p, u]) => keep(b, p, u)));
    } catch (_) {}
  }
  async function signMany(bucket, paths) {
    const need = [...new Set(paths)].filter(p => p && !signedNow(bucket, p));
    if (!sb || !need.length) return;
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session) {
        for (let i = 0; i < need.length; i += 100) {
          const { data } = await sb.storage.from(bucket).createSignedUrls(need.slice(i, i + 100), TTL);
          (data || []).forEach(x => keep(bucket, x.path, x.signedUrl));
        }
      } else if (clientTok && Date.now() - lastClientSign > 60000) { lastClientSign = Date.now(); await clientFiles(); }
    } catch (_) {}
  }
  /* swap placeholders in src, href, poster and data-photo for signed links whenever the page changes */
  const ATTRS = ['src', 'href', 'poster', 'data-photo'];
  let hydrating = false, again = false;
  async function hydrate() {
    if (hydrating) { again = true; return; } hydrating = true;
    try {
      do {
        again = false;
        const els = document.querySelectorAll(ATTRS.map(a => `[${a}^="${SIGN}"]`).join(','));
        if (!els.length) break;
        const want = { photos: [], docs: [] };
        els.forEach(el => ATTRS.forEach(a => { const v = el.getAttribute(a); if (v && v.startsWith(SIGN)) { const [b, ...rest] = v.slice(SIGN.length).split('/'); const p = rest.join('/').split(/[#?]/)[0]; if (want[b]) want[b].push(p); } }));
        await Promise.all(Object.entries(want).map(([b, ps]) => signMany(b, ps)));
        els.forEach(el => ATTRS.forEach(a => {
          const v = el.getAttribute(a); if (!v || !v.startsWith(SIGN)) return;
          const [b, ...rest] = v.slice(SIGN.length).split('/'); const full = rest.join('/'); const p = full.split(/[#?]/)[0]; const tail = full.slice(p.length);
          const u = signedNow(b, p); if (u) el.setAttribute(a, tail.startsWith('?') ? u + '&' + tail.slice(1) : u + tail);
        }));
      } while (again);
    } finally { hydrating = false; }
  }
  let hTimer = 0;
  const kick = () => { clearTimeout(hTimer); hTimer = setTimeout(hydrate, 20); };
  if (typeof MutationObserver !== 'undefined') {
    const start = () => { new MutationObserver(kick).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ATTRS }); kick(); };
    if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  const CHILD = ['items', 'materials', 'steps', 'updates', 'payments', 'milestones', 'change_orders', 'budget', 'expenses', 'comments', 'documents', 'photos', 'checklists', 'checklist_items', 'tasks', 'daily_logs'];

  let meMemo = null;
  window.API = {
    ready,
    CHILD,
    async session() { return ok(await sb.auth.getSession()).session; },
    onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => cb(s)); },
    async signIn(email, password) { meMemo = null; return ok(await sb.auth.signInWithPassword({ email, password })); },
    async signInGoogle() {
      const to = new URL('admin.html', location.href).href;
      ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: to, queryParams: { prompt: 'select_account' } } }));
    },
    async pushKey() { return ok(await sb.rpc('push_public_key')); },
    async pushTest() { ok(await sb.rpc('push_test')); },
    async savePush(sub, lang) {
      const s = ok(await sb.auth.getSession()).session;
      ok(await sb.from('push_subscriptions').upsert({ user_id: s.user.id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, lang, user_agent: navigator.userAgent.slice(0, 300) }, { onConflict: 'endpoint' }));
    },
    async pushLang(endpoint, lang) { ok(await sb.from('push_subscriptions').update({ lang }).eq('endpoint', endpoint)); },
    async removePush(endpoint) { ok(await sb.from('push_subscriptions').delete().eq('endpoint', endpoint)); },
    async signOut() { meMemo = null; await sb.auth.signOut(); },

    async getSettings() {
      const m = await this.me().catch(() => null);
      if (m && m.role !== 'admin' && m.role !== 'manager') {   // the rest of the team only gets the company contact
        const c = ok(await sb.rpc('company_contact'));
        return (c && c[0]) || {};
      }
      const rows = ok(await sb.from('settings').select('*').limit(1));
      if (rows[0]) return rows[0];
      return ok(await sb.from('settings').insert({}).select().single());
    },
    async saveSettings(patch) { return ok(await sb.from('settings').update(patch).not('owner', 'is', null).select().single()); },

    /* every project with all of its rows, for the dashboard */
    async loadAll() {
      const m = await this.me().catch(() => null);
      // contractors get their projects without the client link or the contract amount
      const projects = m && m.role === 'contractor' ? ok(await sb.rpc('crew_projects'))
        : ok(await sb.from('projects').select('*').order('created_at', { ascending: false }));
      const out = {};
      projects.forEach(p => { out[p.id] = { project: p }; CHILD.forEach(t => out[p.id][t] = []); });
      await Promise.all(CHILD.map(async t => {
        const rows = ok(await sb.from(t).select('*'));
        rows.forEach(r => out[r.project_id] && out[r.project_id][t].push(r));
      }));
      return projects.map(p => out[p.id]);
    },
    /* gastos de un año, de proyectos y generales de la empresa, para taxes */
    async expensesYear(y) { return ok(await sb.from('expenses').select('*').gte('spent_on', y + '-01-01').lte('spent_on', y + '-12-31').order('spent_on', { ascending: false })); },
    async templates() { return ok(await sb.from('templates').select('*').order('created_at')); },
    async receiptUrls(paths) { if (!paths.length) return {}; const r = ok(await sb.storage.from('receipts').createSignedUrls(paths, 3600)); return Object.fromEntries(r.filter(x => x.signedUrl).map(x => [x.path, x.signedUrl])); },
    async receiptAI(image, media) {
      const { data, error } = await sb.functions.invoke('receipt', { body: { image, media } });
      if (error) { let m = error.message; try { const j = await error.context.json(); m = j.error || m; } catch (_) {} throw new Error(m); }
      return data;
    },
    async insert(table, row) { return ok(await sb.from(table).insert(row).select().single()); },
    async insertMany(table, rows) { return rows.length ? ok(await sb.from(table).insert(rows).select()) : []; },
    async update(table, id, patch) { return ok(await sb.from(table).update(patch).eq('id', id).select().single()); },
    async remove(table, id) { ok(await sb.from(table).delete().eq('id', id)); },
    async markSeen(projectId) { ok(await sb.from('comments').update({ seen: true }).eq('project_id', projectId).eq('author', 'client').eq('seen', false)); },

    async upload(bucket, path, blob) { ok(await sb.storage.from(bucket).upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false })); return path; },
    async removeFiles(bucket, paths) { if (paths && paths.length) ok(await sb.storage.from(bucket).remove(paths)); },
    async listFolder(bucket, folder) { return (ok(await sb.storage.from(bucket).list(folder, { limit: 1000 })) || []).map(f => folder + '/' + f.name); },
    /* photos and docs are private: placeholders are swapped for signed links by the watcher above */
    docUrl(path) { return signedNow('docs', path) || SIGN + 'docs/' + path; },
    photoUrl(path) { return signedNow('photos', path) || SIGN + 'photos/' + path; },
    async signUrl(bucket, path) { await signMany(bucket, [path]); return signedNow(bucket, path) || ''; },
    async receiptUrl(path) { return ok(await sb.storage.from('receipts').createSignedUrl(path, 600)).signedUrl; },

    /* team and roles */
    forgetMe() { meMemo = null; },
    // one lookup per user per page load: loadAll, getSettings and loadAllNet all ask who I am
    async me() {
      const s = ok(await sb.auth.getSession()).session; if (!s) return null;
      if (meMemo && meMemo.uid === s.user.id) return meMemo.p;
      const p = (async () => ok(await sb.from('team').select('*').eq('user_id', s.user.id).maybeSingle()))();
      meMemo = { uid: s.user.id, p }; p.catch(() => { meMemo = null; }); return p;
    },
    async team() { return ok(await sb.from('team').select('*').order('created_at')); },
    async setRole(uid, role) { return ok(await sb.from('team').update({ role }).eq('user_id', uid).select().single()); },
    async teamFn(action, body = {}) {
      const { data, error } = await sb.functions.invoke('team', { body: { action, ...body } });
      if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (_) {} throw new Error(m); }
      return data;
    },
    async changePassword(password) { ok(await sb.auth.updateUser({ password })); },
    async listLeads() { return ok(await sb.from('leads').select('*').order('created_at', { ascending: false }).limit(200)); },
    async submitLead(f) { ok(await sb.rpc('submit_lead', { who: f.name, tel: f.phone, mail: f.email, town: f.city, svc: f.service, msg: f.message, lng: f.lang, pics: f.pics || [], sms: !!f.sms })); },
    async uploadLeadPhoto(blob, folder, n) { const path = `new/${folder}/${n}.jpg`; ok(await sb.storage.from('lead_photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false })); return path; },
    async leadPhotoUrls(paths) { if (!paths.length) return {}; const r = ok(await sb.storage.from('lead_photos').createSignedUrls(paths, 3600)); return Object.fromEntries(r.filter(x => x.signedUrl).map(x => [x.path, x.signedUrl])); },
    /* client side: no login, only the private token */
    async clientProject(tok) { clientTok = tok; const r = ok(await sb.rpc('client_project', { tok })); if (r) { lastClientSign = Date.now(); await clientFiles(); } return r; },
    async clientComment(tok, who, msg) { ok(await sb.rpc('client_comment', { tok, who, msg })); },
    async clientDecide(tok, co, approve, who) { ok(await sb.rpc('client_decide', { tok, co, approve, who })); },
    /* usage insights: which buttons and screens are used (no personal data) and the Suggestions box */
    track(rows) { if (sb && rows && rows.length) sb.from('events').insert(rows).then(() => {}, () => {}); },
    async feedback(row) { ok(await sb.from('feedback').insert(row)); }
  };
})();
