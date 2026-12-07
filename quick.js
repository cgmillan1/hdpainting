/* Quick actions y "Dime que quieres hacer".
   - 6 botones grandes en el inicio. Cada uno pregunta el proyecto (o lo salta si hay uno solo)
     y lleva directo a la pantalla y al campo correcto.
   - Microfono: reconoce la frase en el telefono (no sale del navegador ni cuesta nada) y la
     convierte en un destino con palabras clave en espanol e ingles y los nombres de los clientes.
   Se conecta con admin.js por window.AppQuick.go(dest) y AppQuick.ctx (lista de proyectos). */
(function () {
  const S = APP, t = k => S.t(k);
  S.addText({ qaT: '¿Qué vas a hacer?', qaMic: 'Dime qué quieres hacer', qa_photo: 'Subir foto o avance', qa_expense: 'Anotar gasto o recibo', qa_done: 'Marcar trabajo terminado', qa_change: 'Agregar un cambio', qa_pay: 'Anotar un pago', qa_mats: 'Ver materiales', qaWhich: '¿De qué proyecto?', qaListen: 'Te escucho…', qaSay: 'Por ejemplo: "ver los materiales de Rivera" o "anotar un gasto"', qaType: 'O escríbelo aquí', qaGo: 'Ir', qaNo: 'No te entendí. ¿Es alguno de estos?', qaNoMic: 'Este teléfono no deja usar el micrófono aquí. Escríbelo o toca el micrófono del teclado.', qaMicOff: 'Permite el micrófono en los ajustes del teléfono, o escríbelo aquí.', qaCancel: 'Cancelar', qaNoProj: 'Primero crea un proyecto.' }, { qaT: 'What do you need to do?', qaMic: 'Tell me what you need', qa_photo: 'Post a photo or update', qa_expense: 'Log an expense or receipt', qa_done: 'Mark work as done', qa_change: 'Add a change', qa_pay: 'Log a payment', qa_mats: 'See materials', qaWhich: 'Which project?', qaListen: 'Listening…', qaSay: 'For example: "see Rivera\'s materials" or "log an expense"', qaType: 'Or type it here', qaGo: 'Go', qaNo: 'I did not get that. Is it one of these?', qaNoMic: 'This phone does not allow the microphone here. Type it or tap the keyboard microphone.', qaMicOff: 'Allow the microphone in the phone settings, or type it here.', qaCancel: 'Cancel', qaNoProj: 'Create a project first.' });

  const I = {
    photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    expense: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    done: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    change: '<path d="M12 5v14M5 12h14"/>',
    pay: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    mats: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4M3 17l9 4 9-4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'
  };
  // destino: pestana del proyecto y el campo o bloque que se resalta al llegar
  const A = {
    photo: { tab: 'progress', sel: '#nu', w: ['foto', 'fotos', 'imagen', 'avance', 'avances', 'actualiz', 'photo', 'picture', 'pic', 'update', 'progress'] },
    expense: { tab: 'money', sel: '#xe-desc', w: ['gasto', 'gastos', 'gaste', 'recibo', 'recibos', 'factura', 'compre', 'expense', 'receipt', 'spent', 'bought'] },
    done: { tab: 'progress', sel: '.ckrow.cur', w: ['termin', 'listo', 'lista', 'complet', 'paso', 'pasos', 'etapa', 'acab', 'finish', 'done', 'complete', 'step'] },
    change: { tab: 'changes', sel: '[data-add=change_orders]', w: ['cambio', 'cambios', 'extra', 'adicional', 'change', 'changes'] },
    pay: { tab: 'pays', sel: '.mscard.st-partial [data-paysheet], .mscard.st-next [data-paysheet]', w: ['pago', 'pagos', 'pago', 'cobr', 'abono', 'anticipo', 'deposit', 'payment', 'paid', 'pay', 'collect'] },
    mats: { tab: 'materials', sel: '.r-mat2', w: ['material', 'materiales', 'materials', 'shopping', 'comprar'] },
    msgs: { tab: 'messages', sel: 'textarea', w: ['mensaje', 'mensajes', 'chat', 'escrib', 'message', 'messages', 'text'] },
    docs: { tab: 'docs', sel: '', w: ['contrato', 'document', 'firma', 'firmar', 'docusign', 'contract', 'sign'] },
    est: { tab: 'estimate', sel: '', w: ['estimado', 'presupuesto', 'cotiz', 'precio', 'precios', 'estimate', 'quote', 'price'] },
    client: { tab: 'project', sel: '', w: ['cliente', 'telefono', 'direccion', 'correo', 'client', 'phone', 'address', 'email'] },
    dash: { tab: 'dash', sel: '', w: ['resumen', 'overview', 'abrir', 'open'] },
    // sin proyecto
    leads: { nav: 'leads', w: ['prospecto', 'prospectos', 'lead', 'leads', 'nuevos clientes', 'solicitud', 'cotizaciones nuevas'] },
    biz: { nav: 'biz', w: ['negocio', 'impuesto', 'impuestos', 'ganancia', 'ganancias', 'taxes', 'business', 'profit'] },
    settings: { nav: 'settings', w: ['ajuste', 'ajustes', 'configur', 'stripe', 'settings'] },
    home: { nav: 'home', w: ['inicio', 'proyectos', 'home', 'projects'] }
  };
  const TILES = ['photo', 'expense', 'done', 'change', 'pay', 'mats'];
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set(['para', 'proyecto', 'project', 'casa', 'home', 'pintura', 'painting', 'repaint', 'exterior', 'cocina', 'kitchen', 'gabinetes', 'cabinets', 'completa', 'full', 'renovacion', 'remodelacion', 'cliente', 'nuevo', 'familia', 'interior', 'vivienda', 'movil', 'with', 'from', 'with']);
  const esc = S.esc || (s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]));

  // Lee la frase: accion = la palabra clave que aparece primero; proyecto = el que mas palabras comparte
  function parse(text, projects) {
    const n = ' ' + norm(text) + ' ';
    let best = null;
    for (const [k, a] of Object.entries(A)) for (const w of a.w) { const i = n.indexOf(' ' + w); if (i >= 0 && (!best || i < best.i)) best = { k, i }; }
    let proj = null, ps = 0;
    for (const b of projects) {
      const toks = norm([b.project.client_name, b.project.title, b.project.address].join(' ')).split(' ').filter(x => x.length >= 4 && !STOP.has(x) && !/^\d+$/.test(x));
      const sc = new Set(toks.filter(x => n.includes(' ' + x))).size;
      if (sc > ps) { ps = sc; proj = b; }
    }
    // paso por nombre ("marcar la demolicion terminada")
    let step = null;
    if (proj && best && best.k === 'done') step = proj.steps.find(s => !s.done && norm(s.title).split(' ').some(x => x.length >= 5 && n.includes(' ' + x)));
    return { action: best && best.k, proj, step };
  }

  const active = () => (AppQuick.ctx() || []).filter(b => b.project.status !== 'done');
  function closeSheet() { const s = document.querySelector('.qsheet'); if (s) { s.classList.add('out'); setTimeout(() => s.remove(), 180); } stopRec(); }
  function sheet(html, label) {
    closeSheet();
    const el = document.createElement('div'); el.className = 'qsheet insheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label);
    el.innerHTML = `<div class="in-box">${html}</div>`;
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-qclose]')) closeSheet(); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
    document.body.appendChild(el); return el;
  }

  // Ir al destino (con proyecto si hace falta)
  function run(action, proj, step) {
    const a = A[action]; if (!a) return;
    if (a.nav) { closeSheet(); return AppQuick.go({ nav: a.nav }); }
    const list = active().length ? active() : (AppQuick.ctx() || []);
    if (!proj) {
      if (!list.length) { closeSheet(); return S.toast && S.toast(t('qaNoProj')); }
      if (list.length === 1) proj = list[0];
      else return pick(action, list);
    }
    closeSheet();
    AppQuick.go({ project: proj.project.id, tab: a.tab, sel: step ? `[data-id="${step.id}"]` : a.sel });
  }
  function pick(action, list) {
    const last = (() => { try { return localStorage.getItem(BRAND.key + '-qa-last'); } catch (_) { return null; } })();
    list = list.slice().sort((x, y) => (y.project.id === last) - (x.project.id === last));
    const el = sheet(`<h2>${t('qaWhich')}</h2><p>${esc(t('qa_' + action) || '')}</p><div class="qpick">${list.map(b => `<button data-qp="${b.project.id}"><b>${esc(b.project.client_name || b.project.title)}</b><small>${esc(b.project.title)}</small></button>`).join('')}</div><div class="in-acts"><button class="btn2" data-qclose>${t('qaCancel')}</button></div>`, t('qaWhich'));
    el.addEventListener('click', e => { const b = e.target.closest('[data-qp]'); if (!b) return; try { localStorage.setItem(BRAND.key + '-qa-last', b.dataset.qp); } catch (_) {} run(action, list.find(x => x.project.id === b.dataset.qp)); });
    const f = el.querySelector('[data-qp]'); f && f.focus();
  }

  // ---- voz
  let rec = null;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function stopRec() { if (rec) { try { rec.abort(); } catch (_) {} rec = null; } }
  function voice() {
    const el = sheet(`<div class="qmic" aria-hidden="true"><svg viewBox="0 0 24 24">${I.mic}</svg></div><h2 id="qv-h">${SR ? t('qaListen') : t('qaMic')}</h2><p id="qv-said" class="qsaid" aria-live="polite">${t('qaSay')}</p>
      <form id="qv-f" class="qtype"><label class="sr" for="qv-in">${t('qaType')}</label><input id="qv-in" type="text" enterkeyhint="go" autocomplete="off" placeholder="${t('qaType')}"><button class="primary" type="submit">${t('qaGo')}</button></form>
      <div id="qv-sug"></div><div class="in-acts"><button class="btn2" data-qclose>${t('qaCancel')}</button></div>`, t('qaMic'));
    const said = el.querySelector('#qv-said'), inp = el.querySelector('#qv-in');
    const handle = text => {
      const r = parse(text, AppQuick.ctx() || []);
      if (r.action) return run(r.action, r.proj, r.step);
      if (r.proj) { closeSheet(); return AppQuick.go({ project: r.proj.project.id, tab: 'dash', sel: '' }); }
      el.querySelector('#qv-h').textContent = t('qaNo');
      el.querySelector('#qv-sug').innerHTML = `<div class="qa-grid qa-sm">${TILES.slice(0, 4).map(k => `<button data-qa="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg><span>${t('qa_' + k)}</span></button>`).join('')}</div>`;
    };
    el.querySelector('#qv-f').addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim()) handle(inp.value); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-qa]'); if (b) run(b.dataset.qa); });
    if (!SR) { said.textContent = t('qaNoMic'); inp.focus(); return; }
    try {
      rec = new SR(); rec.lang = S.L === 'en' ? 'en-US' : 'es-US'; rec.interimResults = true; rec.maxAlternatives = 1;
      let final = '';
      rec.onresult = ev => { let txt = ''; for (const r of ev.results) { txt += r[0].transcript; if (r.isFinal) final = txt; } said.textContent = '"' + txt + '"'; };
      rec.onerror = ev => { said.textContent = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? t('qaMicOff') : t('qaNoMic'); el.querySelector('.qmic').classList.remove('on'); inp.focus(); };
      rec.onend = () => { el.querySelector('.qmic') && el.querySelector('.qmic').classList.remove('on'); if (final && document.body.contains(el)) handle(final); rec = null; };
      rec.start(); el.querySelector('.qmic').classList.add('on');
    } catch (_) { said.textContent = t('qaNoMic'); inp.focus(); }
  }

  window.AppQuick = {
    ctx: () => [], go: () => {}, parse,
    home() {
      return `<section class="card qa"><h2>${t('qaT')}</h2>
      <div class="qa-grid">${TILES.map(k => `<button data-qa="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg><span>${t('qa_' + k)}</span></button>`).join('')}</div>
      <button class="micbtn" data-qvoice><svg viewBox="0 0 24 24" aria-hidden="true">${I.mic}</svg><span>${t('qaMic')}</span></button></section>`;
    },
    click(e) {
      const b = e.target.closest('[data-qa],[data-qvoice]'); if (!b || b.closest('.qsheet')) return false;
      if ('qvoice' in b.dataset) voice(); else run(b.dataset.qa);
      return true;
    },
    // resaltar el destino despues de llegar
    focus(sel) {
      if (!sel) return;
      setTimeout(() => {
        let el = document.querySelector(sel); if (!el) return;
        if (sel === '.r-step') el = [...document.querySelectorAll('.r-step')].find(r => !(r.querySelector('input[type=checkbox]') || {}).checked) || el;
        if (sel === '.r-mat2') el = el.closest('.card') || el;
        if (sel.startsWith('[data-id=')) el = el.closest('.row') || el;
        el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        const box = el.closest('.mscard,.row,.card') || el; box.classList.remove('qhit'); void box.offsetWidth; box.classList.add('qhit');
        if (/^(INPUT|TEXTAREA)$/.test(el.tagName)) el.focus({ preventScroll: true });
      }, 120);
    }
  };
})();
