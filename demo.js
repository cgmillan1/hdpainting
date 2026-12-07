/* Demo mode: the whole app runs in the browser with sample data and no Supabase.
   Open admin.html?demo (as admin), ?demo=manager, ?demo=contractor, or proyecto.html?demo for the client view.
   Data lives in sessionStorage, so each visitor gets a fresh copy. It mirrors the real permissions:
   a contractor sees only assigned projects and never money. Used to sell the app and to test the UI. */
(function () {
  const q = new URLSearchParams(location.search);
  if (!q.has('demo')) return;
  const asRole = ['admin', 'manager', 'contractor'].includes(q.get('demo')) ? q.get('demo') : 'admin';
  const KEY = 'app-demo-db-v4', MONEY = ['items', 'payments', 'milestones', 'change_orders', 'budget', 'expenses', 'documents'];
  const CHILD = ['items', 'materials', 'steps', 'updates', 'payments', 'milestones', 'change_orders', 'budget', 'expenses', 'comments', 'documents', 'photos', 'checklists', 'checklist_items', 'tasks', 'daily_logs'];
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const day = n => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
  const now = () => new Date().toISOString();
  const B = window.BRAND || { name: 'Demo Co', short: 'Demo' };

  function seed() {
    const U = { admin: 'u-admin', manager: 'u-manager', contractor: 'u-carlos' };
    const p1 = 'demo-p1', p2 = 'demo-p2', p3 = 'demo-p3';   // fixed ids so walkthrough videos can open them
    const svc = (B.services && B.services[0] && B.services[0].id) || 'remodel';
    const db = {
      settings: [{ owner: U.admin, company: B.name, contact_name: 'Ana Pérez', phone: '(801) 555-0134', whatsapp: '(801) 555-0135', email: 'hola@example.com', legal_name: B.name, license_no: '12345-5501', address: 'Lehi, UT', warranty: '1 año en mano de obra', extra_terms: '', share_pct: 0 }],
      team: [
        { user_id: U.admin, name: 'Ana Pérez', email: 'ana@example.com', role: 'admin', active: true, created_at: now() },
        { user_id: U.manager, name: 'Mario López', email: 'mario@example.com', role: 'manager', active: true, created_at: now() },
        { user_id: U.contractor, name: 'Carlos Ruiz', email: 'carlos@example.com', role: 'contractor', active: true, created_at: now() }],
      projects: [
        { id: p1, owner: U.admin, assigned_to: U.contractor, crew: [], client_token: 'demo-token-1', client_name: 'Familia Rivera (ejemplo)', client_phone: '8015550199', client_email: 'rivera@example.com', title: 'Pintura interior completa', service: svc, details: 'Paredes, techos y molduras en 6 cuartos.', address: '1450 N Valley View Dr, Lehi, UT', start_date: day(-18), end_date: day(28), status: 'progress', tax_rate: 7.25, review_status: 'approved', contract_amount: 0, created_at: now() },
        { id: p2, owner: U.admin, assigned_to: null, crew: [], client_token: 'demo-token-2', client_name: 'John Smith (example)', client_phone: '8015550142', client_email: '', title: 'Exterior y molduras', service: svc, details: '', address: 'American Fork, UT', start_date: day(10), end_date: day(24), status: 'estimate_sent', tax_rate: 7.25, review_status: 'approved', contract_amount: 0, created_at: now() },
        { id: p3, owner: U.admin, assigned_to: U.contractor, crew: [], client_token: 'demo-token-3', client_name: 'Sra. Gómez (ejemplo)', client_phone: '', client_email: '', title: 'Gabinetes de cocina', service: svc, details: '', address: 'Saratoga Springs, UT', start_date: day(-60), end_date: day(-20), status: 'done', tax_rate: 7.25, review_status: 'approved', contract_amount: 0, created_at: now() }],
      leads: [
        { id: uid(), owner: U.admin, name: 'Laura Méndez', phone: '8015550111', email: '', city: 'Orem', service: svc, message: '¿Pueden cotizar pintar 3 recámaras y el pasillo?', lang: 'es', status: 'new', photos: [], sms_consent_at: now(), notes: '', created_at: now() },
        { id: uid(), owner: U.admin, name: 'Mike Turner', phone: '8015550142', email: 'mike.t@example.com', city: 'Lehi', service: svc, message: 'Looking to repaint the exterior of a two-story house.', lang: 'en', status: 'contacted', photos: [], notes: 'Called Monday. Wants a visit after 5 pm.', next_follow_up: new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10), last_contact_at: new Date(Date.now() - 4 * 864e5).toISOString(), created_at: new Date(Date.now() - 6 * 864e5).toISOString() },
        { id: uid(), owner: U.admin, name: 'Ana Rodríguez', phone: '3855550177', email: '', city: 'American Fork', service: svc, message: 'Quiero pintar los gabinetes de la cocina de blanco.', lang: 'es', status: 'quoted', quote_amount: 2400, photos: [], notes: 'Le mandé el estimado por correo.', next_follow_up: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10), created_at: new Date(Date.now() - 9 * 864e5).toISOString() },
        { id: uid(), owner: U.admin, name: 'Greg Hall', phone: '8015550190', email: '', city: 'Provo', service: svc, message: 'Fence staining quote.', lang: 'en', status: 'lost', lost_reason: 'Eligió a otro por precio', photos: [], notes: '', created_at: new Date(Date.now() - 20 * 864e5).toISOString() }
      ],
      templates: []
    };
    CHILD.forEach(t => db[t] = []);
    const add = (t, r) => db[t].push({ id: uid(), created_at: now(), ...r });
    [['mat', 'Pintura premium para interiores (galones)', 28, 52], ['mat', 'Primer y masilla', 1, 380], ['lab', 'Preparación y pintura, 6 cuartos', 1, 4800]].forEach(([kind, description, qty, price], i) => add('items', { project_id: p1, kind, description, qty, price, sort: i }));
    [['mat', 'Pintura exterior (galones)', 20, 58], ['lab', 'Lavado, preparación y pintura', 1, 3900]].forEach(([kind, description, qty, price], i) => add('items', { project_id: p2, kind, description, qty, price, sort: i }));
    [['Proteger pisos y muebles', true, day(-15)], ['Resanar y lijar', true, day(-8)], ['Primer en paredes reparadas', false, day(5)], ['Dos manos de pintura', false, day(15)], ['Retoques y limpieza final', false, day(27)]].forEach(([title, done, due_date], i) => add('steps', { project_id: p1, title, done, due_date, sort: i }));
    [['Pintura para paredes', 28, 'galones', true], ['Pintura para molduras', 6, 'galones', false], ['Cinta y plástico', 1, 'caja', true]].forEach(([name, qty, unit, purchased], i) => add('materials', { project_id: p1, name, qty, unit, purchased, purchased_on: purchased ? day(-10) : null, sort: i }));
    add('payments', { project_id: p3, paid_on: day(-20), note: 'Pago final', amount: 3200 });
    add('change_orders', { project_id: p1, title: 'Pintar el techo de la sala', details: 'Una mano de blanco mate en el techo de la sala.', kind: 'lab', amount: 450, status: 'pending' });
    [['Anticipo', 2000], ['Al terminar las paredes', 2500], ['Al terminar', 2269]].forEach(([label, amount], i) => add('milestones', { project_id: p1, label, amount, sort: i }));
    { const ms = db.milestones.filter(m => m.project_id === p1);
      add('payments', { project_id: p1, milestone_id: ms[0].id, paid_on: day(-18), note: 'Anticipo', amount: 2000, method: 'Zelle', material_amount: 900, labor_amount: 1100 });
      add('payments', { project_id: p1, milestone_id: ms[1].id, paid_on: day(-3), note: '', amount: 1000, method: 'Cheque', material_amount: 0, labor_amount: 1000 }); }
    add('budget', { project_id: p1, category: 'Materiales', amount: 2000, sort: 0 });
    add('expenses', { project_id: p1, spent_on: day(-10), description: 'Pintura y primer', category: 'Materiales', vendor: 'Sherwin-Williams', amount: 1290, tax_cat: 'materials' });
    add('updates', { project_id: p1, body: 'Terminamos de resanar y lijar. Mañana empezamos con el primer.', photos: [] });
    add('comments', { project_id: p1, author: 'client', name: 'Sra. Rivera', body: '¡Se ve muy bien! ¿Qué día pintan la sala?', seen: false });
    add('comments', { project_id: p1, author: 'contractor', name: 'Ana', body: 'El jueves. El color ya está listo.', seen: true });
    add('tasks', { project_id: p1, title: 'Confirmar color de molduras con la clienta', assigned_to: U.contractor, due_date: day(3), done: false });
    /* English sample data when the app is in English (the video and pitches in English) */
    try {
      if ((localStorage.getItem((B.key || 'app') + '-lang') || '') === 'en') {
        const EN = {"Pintura interior completa": "Full interior repaint", "Paredes, techos y molduras en 6 cuartos.": "Walls, ceilings and trim in 6 rooms.", "Exterior y molduras": "Exterior and trim", "Gabinetes de cocina": "Kitchen cabinets", "Familia Rivera (ejemplo)": "Rivera Family (example)", "Sra. Gómez (ejemplo)": "Mrs. Gomez (example)", "Sra. Rivera": "Mrs. Rivera", "¿Pueden cotizar pintar 3 recámaras y el pasillo?": "Can you quote painting 3 bedrooms and the hallway?", "Quiero pintar los gabinetes de la cocina de blanco.": "I want my kitchen cabinets painted white.", "Le mandé el estimado por correo.": "Sent the estimate by email.", "Eligió a otro por precio": "Went with someone cheaper", "Pintura premium para interiores (galones)": "Premium interior paint (gallons)", "Primer y masilla": "Primer and patching compound", "Preparación y pintura, 6 cuartos": "Prep and painting, 6 rooms", "Pintura exterior (galones)": "Exterior paint (gallons)", "Lavado, preparación y pintura": "Wash, prep and paint", "Proteger pisos y muebles": "Protect floors and furniture", "Resanar y lijar": "Patch and sand", "Primer en paredes reparadas": "Prime repaired walls", "Dos manos de pintura": "Two coats of paint", "Retoques y limpieza final": "Touch-ups and final clean", "Pintura para paredes": "Wall paint", "Pintura para molduras": "Trim paint", "Cinta y plástico": "Tape and plastic", "galones": "gallons", "caja": "box", "Anticipo": "Deposit", "Pago final": "Final payment", "Pintar el techo de la sala": "Paint the living room ceiling", "Una mano de blanco mate en el techo de la sala.": "One coat of flat white on the living room ceiling.", "Al terminar las paredes": "When walls are done", "Al terminar": "At completion", "Materiales": "Materials", "Pintura y primer": "Paint and primer", "Terminamos de resanar y lijar. Mañana empezamos con el primer.": "Patching and sanding are done. Primer starts tomorrow.", "¡Se ve muy bien! ¿Qué día pintan la sala?": "Looks great! What day are you painting the living room?", "El jueves. El color ya está listo.": "Thursday. The color is ready.", "Confirmar color de molduras con la clienta": "Confirm trim color with the client", "1 año en mano de obra": "1 year on labor"};
        const walk = o => { for (const k in o) { const v = o[k]; if (typeof v === 'string' && EN[v]) o[k] = EN[v]; else if (v && typeof v === 'object') walk(v); } };
        walk(db);
      }
    } catch (_) {}
    return { db, U };
  }

  let state; try { state = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) {}
  if (!state || !state.db) state = seed();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} };
  const db = state.db, me = state.U[asRole];
  const isStaff = asRole !== 'contractor';
  const mine = p => isStaff || p.assigned_to === me || (p.crew || []).includes(me);
  const visible = t => (MONEY.includes(t) && !isStaff) ? [] : (db[t] || []).filter(r => !r.project_id || mine(db.projects.find(p => p.id === r.project_id) || {}));
  const clone = x => JSON.parse(JSON.stringify(x));
  const pixel = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#c9c3ba"/></svg>');
  const deny = () => { throw new Error(location.search.includes('lang=en') ? 'Not allowed in this role' : 'No permitido para este rol'); };

  window.APP_MOCK = {
    ready: true, demo: true, CHILD,
    track() {}, async feedback() {},
    async session() { return { user: { id: me, email: (db.team.find(t => t.user_id === me) || {}).email } }; },
    onAuth() {}, async signIn() {}, async signInGoogle() {}, async signOut() { sessionStorage.removeItem(KEY); location.href = location.pathname + '?demo=' + asRole; },
    async getSettings() {   // same as the real app: contractors only get the company contact
      const s = clone(db.settings[0]);
      return isStaff ? s : { company: s.company, contact_name: s.contact_name, phone: s.phone, email: s.email };
    },
    async saveSettings(p) { if (asRole !== 'admin') deny(); Object.assign(db.settings[0], p); save(); return clone(db.settings[0]); },
    async loadAll() {
      return db.projects.filter(mine).sort((a, b) => b.created_at < a.created_at ? -1 : 1)
        .map(p => Object.assign({ project: isStaff ? clone(p) : Object.assign(clone(p), { client_token: null, contract_amount: null, budget_file: null }) }, Object.fromEntries(CHILD.map(t => [t, clone(visible(t).filter(r => r.project_id === p.id))]))));
    },
    async expensesYear(y) { return isStaff ? clone(db.expenses.filter(e => String(e.spent_on || '').startsWith(String(y)))) : []; },
    async templates() { return clone(db.templates); },
    async insert(t, row) {
      if (!isStaff && (MONEY.includes(t) || t === 'projects' || t === 'leads')) deny();
      const r = { id: uid(), created_at: now(), ...row }; if (t === 'projects') Object.assign(r, { owner: state.U.admin, client_token: 'demo-' + uid().slice(0, 8), crew: r.crew || [], review_status: r.review_status || 'approved' });
      (db[t] = db[t] || []).push(r); save(); return clone(r);
    },
    async insertMany(t, rows) { const out = []; for (const r of rows) out.push(await this.insert(t, r)); return out; },
    async update(t, id, patch) {
      if (!isStaff && (MONEY.includes(t) || ['projects', 'settings', 'team', 'leads'].includes(t))) deny();
      const r = (db[t] || []).find(x => x.id === id || x.user_id === id); if (!r) throw new Error('not found');
      if (t === 'leads') { patch = { ...patch, updated_at: now() }; delete patch.sms_consent_at; }
      Object.assign(r, patch); save(); return clone(r);
    },
    async remove(t, id) { if (!isStaff && (MONEY.includes(t) || t === 'projects')) deny(); db[t] = (db[t] || []).filter(x => x.id !== id); save(); },
    async markSeen(pid) { db.comments.forEach(c => { if (c.project_id === pid && c.author === 'client') c.seen = true; }); save(); },
    async upload(_b, path) { return path; }, async removeFiles() {}, async listFolder() { return []; },
    docUrl() { return pixel; }, photoUrl() { return pixel; }, async signUrl() { return pixel; }, async receiptUrl() { return pixel; }, async receiptUrls(ps) { return Object.fromEntries(ps.map(p => [p, pixel])); },
    async receiptAI() { throw new Error('Demo: la lectura de facturas funciona con la app real.'); },
    async me() { return clone(db.team.find(t => t.user_id === me)); },
    async team() { return clone(db.team); },
    async setRole(u, role) { if (asRole !== 'admin') deny(); db.team.find(t => t.user_id === u).role = role; save(); },
    async teamFn(action, b = {}) {
      if (asRole !== 'admin') deny();
      if (action === 'create') { const r = { user_id: uid(), name: b.name, email: b.email, role: b.role, active: true, created_at: now() }; db.team.push(r); save(); return { ok: true, user_id: r.user_id }; }
      if (action === 'remove') { db.team = db.team.filter(t => t.user_id !== b.user_id); save(); }
      return { ok: true };
    },
    async changePassword() {},
    async pushKey() { return null; }, async pushTest() {}, async savePush() {}, async pushLang() {}, async removePush() {},
    async listLeads() { return isStaff ? clone(db.leads) : []; },
    async submitLead(f) { const { sms, pics, ...rest } = f; db.leads.unshift({ id: uid(), owner: state.U.admin, ...rest, status: 'new', photos: pics || [], sms_consent_at: sms && f.phone ? now() : null, created_at: now() }); save(); },
    async uploadLeadPhoto(_b, folder, n) { return `new/${folder}/${n}.jpg`; }, async leadPhotoUrls(ps) { return Object.fromEntries(ps.map(p => [p, pixel])); },
    async clientProject(tok) {
      const p = db.projects.find(x => x.client_token === tok) || db.projects[0]; if (!p) return null;
      const of = t => clone((db[t] || []).filter(r => r.project_id === p.id));
      const s = db.settings[0];
      return { project: clone(p), contact: { company: s.company, name: s.contact_name, phone: s.phone, whatsapp: s.whatsapp, email: s.email, legal_name: s.legal_name, license_no: s.license_no, address: s.address },
        items: of('items'), materials: of('materials'), steps: of('steps'), updates: of('updates'), payments: of('payments'), milestones: of('milestones'),
        change_orders: of('change_orders').filter(c => c.status !== 'draft'), comments: of('comments'), documents: of('documents').filter(d => ['sent', 'signed'].includes(d.status)) };
    },
    async clientComment(tok, who, msg) { const p = db.projects.find(x => x.client_token === tok) || db.projects[0]; db.comments.push({ id: uid(), project_id: p.id, author: 'client', name: who, body: msg, seen: false, created_at: now() }); save(); },
    async clientDecide(tok, co, approve, who) { const c = db.change_orders.find(x => x.id === co); if (c) Object.assign(c, { status: approve ? 'approved' : 'declined', decided_by: who, decided_at: now() }); save(); }
  };

  // a small ribbon so nobody mistakes the demo for the real app
  addEventListener('DOMContentLoaded', () => {
    const r = document.createElement('div'); r.id = 'demo-ribbon';
    r.textContent = 'DEMO · ' + (/proyecto/.test(location.pathname) ? 'Client / Cliente' : { admin: 'Admin', manager: 'Manager', contractor: 'Contractor' }[asRole]);
    r.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));z-index:99999;background:#111;color:#fff;font:600 12px system-ui;padding:6px 12px;border-radius:99px;opacity:.85;pointer-events:none';
    document.body.appendChild(r);
  });
})();
