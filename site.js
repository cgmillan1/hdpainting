/* HD Painting website behaviour. Business info comes from site-config.js (window.HD). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = window.LANG || 'en', T = window.T || {}, HD = window.HD || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tbc = `<span class="tbc">${esc(T.tbc)}</span>`;
  document.documentElement.classList.add('js');
  const M = {
    sending: { en: 'Sending...', es: 'Enviando...' }, uploading: { en: 'Uploading photos...', es: 'Subiendo fotos...' },
    errName: { en: 'Please enter your name.', es: 'Escriba su nombre.' },
    errContact: { en: 'Add a phone number or an email so we can reach you.', es: 'Agregue un teléfono o un correo para poder contactarlo.' },
    errEmail: { en: 'That email does not look right.', es: 'Ese correo no parece correcto.' },
    errSend: { en: 'We could not send your request. Please try again.', es: 'No pudimos enviar su solicitud. Intente de nuevo.' },
    errMany: { en: 'Too many requests right now. Please try again later.', es: 'Demasiadas solicitudes por ahora. Intente más tarde.' },
    errPics: { en: 'The photos could not be uploaded. Remove them or try again.', es: 'No se pudieron subir las fotos. Quítelas o intente de nuevo.' },
    okH: { en: 'Thank you!', es: '¡Gracias!' },
    okP: { en: 'We received your request and will contact you soon to schedule your free estimate.', es: 'Recibimos su solicitud y lo contactaremos pronto para agendar su presupuesto gratis.' },
    demo: { en: 'Preview mode: this request was not sent because the database is not connected yet.', es: 'Modo de vista previa: esta solicitud no se envió porque la base de datos aún no está conectada.' },
    remove: { en: 'Remove photo', es: 'Quitar foto' }
  };
  const t = k => (M[k] || {})[L] || k;

  /* ---------- nav ---------- */
  const burger = $('.burger'), links = $('#navLinks');
  burger.addEventListener('click', () => { const o = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', o); links.classList.toggle('open', o); });
  links.addEventListener('click', e => { if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { burger.click(); burger.focus(); } });

  /* ---------- logo intro, then the room transforms behind the copy ----------
     Timeline (t = intro lifting, or page ready): copy wave 0-230ms, wipe to cabinets 1100ms, wipe to finished 2900ms, done ~3.9s.
     Background drift is one slow, steady push-in (no bob). Replay cancels everything in flight before starting again. */
  const hero = $('.hero'), drift = $('#heroDrift'), roller = $('#roller'), s2 = $('.s2'), s3 = $('.s3');
  const chips = $$('#stages li'), replay = $('#replay');
  let running = [], timers = [];
  const ease = 'cubic-bezier(.65,0,.35,1)';
  const stopAll = () => { running.forEach(an => an.cancel()); running = []; timers.forEach(clearTimeout); timers = []; };
  const light = n => chips.forEach((c, i) => c.classList.toggle('on', i <= n));
  const wipe = (layer, at, dur, n) => {
    running.push(layer.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: dur, delay: at, easing: ease, fill: 'both' }));
    running.push(roller.animate([{ transform: 'translateX(0)', opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .9 }, { transform: `translateX(${hero.clientWidth}px)`, opacity: 0 }], { duration: dur, delay: at, easing: ease, fill: 'both' }));
    timers.push(setTimeout(() => light(n), at + dur * .6));
  };
  const playBg = () => {
    stopAll(); hero.classList.remove('done'); light(0);
    if (reduce) { hero.classList.add('done'); light(2); return; }
    replay.disabled = true;
    running.push(drift.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 6500, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' }));
    wipe(s2, 1100, 950, 1);
    wipe(s3, 2900, 1050, 2);
    timers.push(setTimeout(() => { replay.disabled = false; }, 4000));
  };
  const start = () => { document.documentElement.classList.add('go'); playBg(); };
  replay.addEventListener('click', playBg);
  const intro = $('#intro');
  if (document.documentElement.classList.contains('noIntro') || reduce) start();
  else {
    let left = false;
    const leave = () => { if (left) return; left = true; intro.classList.add('out'); start(); setTimeout(() => intro.remove(), 650); };
    intro.addEventListener('click', leave);
    setTimeout(leave, 1500);
  }
  if (!HD.sampleMedia) $('#artNote').remove();

  /* ---------- nav: clear over the hero, solid once the page scrolls ---------- */
  const nav = $('.nav');
  const setNav = () => nav.classList.toggle('clear', scrollY < 40 && !links.classList.contains('open'));
  addEventListener('scroll', setNav, { passive: true }); setNav();
  burger.addEventListener('click', setNav);

  /* ---------- before / after slider ---------- */
  const ba = $('#ba'), range = $('#baRange');
  if (HD.beforeAfter && HD.beforeAfter.length) {
    const p = HD.beforeAfter[0];
    $('#baB').innerHTML = `<img src="${esc(p.before)}" alt="${esc(T.baBefore)}" loading="lazy">`;
    $('#baA').innerHTML = `<img src="${esc(p.after)}" alt="${esc(T.baAfter)}" loading="lazy">`;
    $('#baNote').textContent = (p[L] || p.en || '') + (HD.sampleMedia ? ' · ' + T.heroNote : '');
  }
  const setX = v => ba.style.setProperty('--x', v + '%');
  range.addEventListener('input', () => setX(range.value));
  if (!reduce && 'IntersectionObserver' in window) {   /* one gentle hint sweep the first time it is seen */
    const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect();
      const t0 = performance.now(); const tick = n => { const k = Math.min(1, (n - t0) / 1600); const v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); if (document.activeElement !== range) { setX(v); range.value = v; } if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    }, { threshold: .6 }); o.observe(ba);
  }

  /* ---------- featured project(s): mosaic + CTA tile + photo viewer ---------- */
  const projs = (HD.projects || []).filter(p => p.photos && p.photos.length);
  const box = $('#projectsList');
  const zoomI = '<span class="zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></span>';
  if (!projs.length) $('#projects').hidden = true;
  box.innerHTML = projs.map((p, pi) => {
    const t = p[L] || p.en, tags = (p.tags && (p.tags[L] || p.tags.en)) || [];
    const tiles = p.photos.map((ph, i) => { const room = ph.room ? (ph.room[L] || ph.room.en) : ''; return `<button type="button" class="tile${ph.wide ? ' wide' : ''}" data-p="${pi}" data-i="${i}" aria-label="${esc(room || t.title)}, ${i + 1} / ${p.photos.length}" style="--d:${Math.round(i * 60 * (1 - i * .06))}ms"><img src="${esc(ph.src)}" alt="${esc(room)}" loading="lazy" decoding="async"><span class="room">${esc(room)}</span>${zoomI}</button>`; }).join('');
    const cta = pi === 0 ? `<a class="ctaTile" href="#estimate" style="--d:${p.photos.length * 45}ms"><b>${esc(T.ctaTileH)}</b><span>${esc(T.ctaTileP)}</span><em>${esc(T.nCta)} &rarr;</em></a>` : '';
    return `<article class="proj"><div class="projHead rv"><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>${tags.length ? `<ul class="tags">${tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <button type="button" class="btn line" data-p="${pi}" data-i="0">${esc(T.viewAll)} · ${p.photos.length} ${esc(T.photos)}</button></div>
      <div class="bento">${tiles}${cta}</div></article>`;
  }).join('');
  if ('IntersectionObserver' in window && !reduce) {
    const bo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); bo.unobserve(e.target); } }), { threshold: .15 });
    $$('.bento').forEach(n => bo.observe(n));
  } else $$('.bento').forEach(n => n.classList.add('in'));

  /* viewer: arrows, swipe, Esc (native dialog), focus returns to the tile that opened it */
  const lb = $('#lb'), lbImg = $('#lbImg');
  let cur = { p: 0, i: 0 }, opener = null;
  const show = (dir = 0) => {
    const p = projs[cur.p], ph = p.photos[cur.i];
    lbImg.src = ph.src; lbImg.alt = ph.room ? (ph.room[L] || ph.room.en) : '';
    $('#lbRoom').textContent = lbImg.alt; $('#lbCount').textContent = `${cur.i + 1} / ${p.photos.length}`;
    if (dir && !reduce) { lbImg.style.setProperty('--dx', dir * 14 + 'px'); lbImg.classList.remove('swap'); void lbImg.offsetWidth; lbImg.classList.add('swap'); }
  };
  const step = d => { const n = projs[cur.p].photos.length; cur.i = (cur.i + d + n) % n; show(d); };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || !lb.showModal) return;
    opener = b; cur = { p: +b.dataset.p, i: +b.dataset.i }; show(); lb.showModal();
  });
  lb.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]');
    if (b) { b.dataset.lb === 'close' ? lb.close() : step(b.dataset.lb === 'next' ? 1 : -1); }
    else if (e.target === lb) lb.close();
  });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  lb.addEventListener('close', () => opener && opener.focus());
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); sx = null; });

  /* ---------- reviews (real ones only) ---------- */
  const rv = $('#reviews'), revs = HD.reviews || [];
  rv.innerHTML = revs.length ? revs.map(r => `<blockquote class="review" style="margin:0"><div class="stars" aria-label="${r.stars || 5} / 5">${'★'.repeat(r.stars || 5)}</div><p>${esc(r.text)}</p><footer>${esc(r.name)}${r.source ? ` <span>· ${esc(r.source)}</span>` : ''}</footer></blockquote>`).join('')
    : `<p class="revEmpty">${esc(T.revEmpty)}</p>`;
  if (HD.reviewLink) { const a = $('#revWrite'); a.href = HD.reviewLink; a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; }

  /* ---------- contact details (placeholders until confirmed) ---------- */
  const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const phoneI = ic('<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z"/>');
  const mailI = ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
  const tel = HD.phone ? `<a href="tel:${esc(HD.phone.replace(/[^\d+]/g, ''))}">${esc(HD.phone)}</a>` : tbc;
  const mail = HD.email ? `<a href="mailto:${esc(HD.email)}">${esc(HD.email)}</a>` : tbc;
  $('#contact').innerHTML = `<li>${phoneI}<span>${tel}</span></li><li>${mailI}<span>${mail}</span></li>`;
  $('#footContact').innerHTML = `<li>${tel}</li><li>${mail}</li>`;
  $('#footAreas').innerHTML = HD.areas && HD.areas.length ? HD.areas.map(a => `<li>${esc(a)}</li>`).join('') : `<li>Utah ${tbc}</li>`;
  const soc = Object.entries(HD.social || {}).filter(([, u]) => u);
  $('#footSoc').innerHTML = soc.length ? soc.map(([k, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(k[0].toUpperCase() + k.slice(1))}</a></li>`).join('') : `<li>${tbc}</li>`;
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- reveal on scroll, process line ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach((n, i) => { n.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(n); });
    const so = new IntersectionObserver(es => { if (es[0].isIntersecting) { $('.steps').style.setProperty('--sp', 1); so.disconnect(); } }, { threshold: .3 }); so.observe($('.steps'));
  } else { $$('.rv').forEach(n => n.classList.add('in')); $('.steps').style.setProperty('--sp', 1); }

  /* ---------- sticky mobile button hides while the form is on screen ---------- */
  const sticky = $('#sticky');
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const so2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sticky.classList.toggle('hide', seen.size > 0); }, { threshold: .05 });
    so2.observe($('.ctas')); so2.observe($('#estimate'));
  }

  /* ---------- "Request this service" preselects the form ---------- */
  $$('[data-svc]').forEach(a => a.addEventListener('click', () => { $('#fsvc').value = a.dataset.svc; }));

  /* ---------- photos ---------- */
  let pics = [];
  const picList = $('#picList'), fpics = $('#fpics');
  const shrink = file => new Promise(res => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob(b => res(b), 'image/jpeg', .82); };
    img.onerror = () => { URL.revokeObjectURL(url); res(null); };
    img.src = url;
  });
  const drawPics = () => { picList.innerHTML = pics.map((p, i) => `<li><img src="${p.url}" alt=""><button type="button" data-rm="${i}" aria-label="${t('remove')}">×</button></li>`).join(''); };
  fpics.addEventListener('change', () => { [...fpics.files].filter(f => /^image\//.test(f.type)).forEach(f => { if (pics.length < 5) pics.push({ file: f, url: URL.createObjectURL(f) }); }); fpics.value = ''; drawPics(); });
  picList.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [p] = pics.splice(+b.dataset.rm, 1); URL.revokeObjectURL(p.url); drawPics(); fpics.focus(); });

  /* ---------- estimate form: goes to the Leads tab in the HD Painting app ---------- */
  const f = $('#estf'), err = $('#ferr'), ok = $('#fok'), btn = f.querySelector('[type=submit]'), label = btn.textContent;
  const done = demo => {
    [...f.children].forEach(x => { if (x !== ok) x.hidden = true; });
    ok.innerHTML = `<b>${t('okH')}</b>${esc(t('okP'))}${demo ? `<small>${esc(t('demo'))}</small>` : ''}`;
    ok.hidden = false; ok.tabIndex = -1; ok.focus();
  };
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const v = Object.fromEntries(new FormData(f)); Object.keys(v).forEach(k => v[k] = String(v[k] || '').trim());
    if (v.website) return; delete v.website;  /* bots fill the hidden field */
    $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    const bad = (n, m) => { err.textContent = t(m); f.elements[n].setAttribute('aria-invalid', 'true'); f.elements[n].focus(); };
    if (!v.name) return bad('name', 'errName');
    if (!v.phone && !v.email) return bad('phone', 'errContact');
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return bad('email', 'errEmail');
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = t('sending');
    if (!window.API || !API.ready) { setTimeout(() => done(true), 500); return; }
    try {
      const paths = [];
      if (pics.length) {
        btn.textContent = t('uploading');
        const folder = crypto.randomUUID ? crypto.randomUUID() : Date.now() + '' + Math.random().toString(16).slice(2);
        try { for (let i = 0; i < pics.length; i++) { const b = await shrink(pics[i].file); if (b) paths.push(await API.uploadLeadPhoto(b, folder, i + 1)); } }
        catch (x) { console.error(x); err.textContent = t('errPics'); btn.disabled = false; btn.textContent = label; return; }
      }
      await API.submitLead({ ...v, lang: L, pics: paths });
      done(false);
    } catch (x) {
      console.error(x); err.textContent = t(/too many/i.test(x.message || '') ? 'errMany' : 'errSend');
      btn.disabled = false; btn.textContent = label;
    }
  });
})();
