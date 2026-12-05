/* HD Painting: after a project is marked done, the client portal asks once about the experience, then invites a Google review.
   Every client sees the Google button, whatever their rating: Google does not allow asking only happy customers.
   The rating and comment go to the team as a message in the project chat. Set BRAND.reviewUrl to the Google review link. */
(() => {
  'use strict';
  const L = () => (window.APP && APP.L) || 'es';
  const TX = {
    es: { h: '¡Su proyecto está terminado!', q: '¿Cómo fue su experiencia con {n}?', ph: 'Cuéntenos qué le gustó o qué podemos mejorar (opcional)', send: 'Enviar', later: 'Ahora no',
      th: '¡Gracias por su opinión!', g: '¿Nos ayuda con una reseña en Google? Toma un minuto y ayuda a otras familias a encontrar un pintor de confianza.', gb: 'Dejar reseña en Google', close: 'Cerrar',
      stars: ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'], pick: 'Elija de 1 a 5 estrellas.', msg: 'Calificación: {s}/5', client: 'Cliente' },
    en: { h: 'Your project is complete!', q: 'How was your experience with {n}?', ph: 'Tell us what you liked or what we can do better (optional)', send: 'Send', later: 'Not now',
      th: 'Thank you for your feedback!', g: 'Would you leave us a Google review? It takes a minute and helps other families find a painter they can trust.', gb: 'Leave a Google review', close: 'Close',
      stars: ['Very poor', 'Poor', 'Okay', 'Good', 'Excellent'], pick: 'Choose 1 to 5 stars.', msg: 'Rating: {s}/5', client: 'Client' }
  };
  const css = `
  .rvw{border:0;padding:0;border-radius:20px;width:min(440px,calc(100vw - 32px));background:#fff;color:#0F1C2B;box-shadow:0 30px 80px rgba(0,0,0,.4);font-family:Inter,system-ui,sans-serif}
  .rvw::backdrop{background:rgba(6,22,42,.7);backdrop-filter:blur(3px)}
  .rvw[open]{animation:rvIn .28s cubic-bezier(.2,.75,.25,1)}
  @keyframes rvIn{from{opacity:0;transform:translateY(12px) scale(.97)}}
  .rvw .top{background:linear-gradient(150deg,#081B30,#123A62);color:#fff;padding:26px 24px 22px;text-align:center}
  .rvw .top img{width:64px;height:64px;margin:0 auto 10px;display:block}
  .rvw h2{font:800 21px/1.2 Montserrat,system-ui,sans-serif;margin:0}
  .rvw .body{padding:20px 24px 24px;display:grid;gap:14px}
  .rvw p{margin:0;color:#334155;line-height:1.5}
  .rvw .st{display:flex;justify-content:center;gap:6px}
  .rvw .st button{width:46px;height:46px;border:0;background:none;cursor:pointer;padding:0;border-radius:10px}
  .rvw .st svg{width:38px;height:38px;fill:#E3E8EF;transition:fill .15s,transform .2s cubic-bezier(.2,.8,.25,1.4)}
  .rvw .st button.on svg{fill:#FFBE45}
  .rvw .st button:active svg{transform:scale(.88)}
  .rvw .st button.pop svg{transform:scale(1.18)}
  .rvw .lbl{text-align:center;font-weight:600;color:#B5520C;min-height:1.3em}
  .rvw textarea{font:16px/1.4 Inter,system-ui,sans-serif;border:1.5px solid #CDD6E1;border-radius:10px;padding:12px;min-height:84px;resize:vertical}
  .rvw textarea:focus{outline:none;border-color:#24649A;box-shadow:0 0 0 3px rgba(36,100,154,.18)}
  .rvw .row{display:flex;gap:10px}
  .rvw .b1,.rvw .b2{flex:1;min-height:48px;border-radius:10px;font:600 15px/1 Inter,system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}
  .rvw .b1{background:#F58232;color:#081B30;border:0}.rvw .b1:hover{background:#FF9447}
  .rvw .b2{background:#fff;color:#081B30;border:1.5px solid #CDD6E1}
  .rvw .b1[aria-disabled=true]{opacity:.5}
  .rvw .err{color:#B42318;font-size:14px;text-align:center;min-height:1em}
  .rvw .g{width:18px;height:18px}
  .rvw .step2{animation:rvIn .3s cubic-bezier(.2,.75,.25,1)}
  @media (prefers-reduced-motion:reduce){.rvw[open],.rvw .step2{animation:none}.rvw .st svg{transition:none}}`;
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z"/></svg>';
  const gLogo = '<svg class="g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const demo = new URLSearchParams(location.search).has('demo');
  let shown = false;

  window.HDReview = (project, contact) => {
    if (shown || !project || project.status !== 'done' || !window.HTMLDialogElement) return;
    const key = (window.BRAND && BRAND.key || 'app') + '-review-' + project.id;
    try { if (!demo && localStorage.getItem(key)) return; } catch (_) {}
    shown = true;
    /* wait until the welcome splash is gone, then give the page a moment */
    const wait = () => { const sp = document.getElementById('splash'); if (sp && sp.isConnected && getComputedStyle(sp).display !== 'none') return setTimeout(wait, 400); setTimeout(() => open(project, contact || {}, key), 1200); };
    wait();
  };

  function open(project, contact, key) {
    const x = TX[L()] || TX.es, name = contact.company || (window.BRAND && BRAND.name) || '';
    const url = window.BRAND && BRAND.reviewUrl;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const d = document.createElement('dialog'); d.className = 'rvw'; d.setAttribute('aria-labelledby', 'rvH');
    d.innerHTML = `<div class="top"><img src="${esc((window.BRAND && BRAND.logo) || 'icons/logo.png')}" alt=""><h2 id="rvH" tabindex="-1" style="outline:none">${esc(x.h)}</h2></div>
      <div class="body" id="rvB"><p style="text-align:center">${esc(x.q.replace('{n}', name))}</p>
      <div class="st" role="radiogroup" aria-label="${esc(x.q.replace('{n}', name))}">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="false" aria-label="${n} · ${esc(x.stars[n - 1])}" data-s="${n}">${star}</button>`).join('')}</div>
      <div class="lbl" id="rvL" aria-live="polite"></div>
      <textarea id="rvT" placeholder="${esc(x.ph)}" aria-label="${esc(x.ph)}"></textarea>
      <div class="err" id="rvE" role="alert"></div>
      <div class="row"><button type="button" class="b2" data-act="later">${esc(x.later)}</button><button type="button" class="b1" data-act="send" aria-disabled="true">${esc(x.send)}</button></div></div>`;
    document.body.appendChild(d);
    let s = 0;
    const paint = n => d.querySelectorAll('.st button').forEach(b => { const on = +b.dataset.s <= n; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.s === s); });
    const mark = () => { try { localStorage.setItem(key, new Date().toISOString()); } catch (_) {} };
    d.addEventListener('mouseover', e => { const b = e.target.closest('[data-s]'); if (b) paint(+b.dataset.s); });
    d.addEventListener('mouseout', e => { if (e.target.closest('.st')) paint(s); });
    d.addEventListener('keydown', e => {
      if (!e.target.closest('.st') || !/Arrow(Left|Right)/.test(e.key)) return;
      e.preventDefault(); s = Math.min(5, Math.max(1, (s || 0) + (e.key === 'ArrowRight' ? 1 : -1))); pick(s);
    });
    const pick = n => {
      s = n; paint(n); d.querySelector('#rvL').textContent = x.stars[n - 1]; d.querySelector('[data-act=send]').setAttribute('aria-disabled', 'false');
      const b = d.querySelector(`[data-s="${n}"]`); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); b.focus();
      setTimeout(() => b.classList.remove('pop'), 220);
    };
    d.addEventListener('click', async e => {
      const b = e.target.closest('button,a'); if (!b) { if (e.target === d) { mark(); d.close(); } return; }
      if (b.dataset.s) return pick(+b.dataset.s);
      const act = b.dataset.act;
      if (act === 'later' || act === 'close') { mark(); d.close(); return; }
      if (act === 'send') {
        if (!s) { d.querySelector('#rvE').textContent = x.pick; return; }
        b.setAttribute('aria-disabled', 'true');
        const note = d.querySelector('#rvT').value.trim();
        let who = x.client; try { who = localStorage.getItem((BRAND.key || 'app') + '-name') || x.client; } catch (_) {}
        const tok = new URLSearchParams(location.search).get('p') || '';
        try { if (window.API && API.clientComment) await API.clientComment(tok, who, '★'.repeat(s) + ' ' + x.msg.replace('{s}', s) + (note ? '\n' + note : '')); } catch (er) { console.error(er); }
        mark();
        const showBtn = url || demo;
        d.querySelector('#rvB').outerHTML = `<div class="body step2"><p style="text-align:center"><b>${esc(x.th)}</b></p><p style="text-align:center">${esc(x.g)}</p>
          <div style="display:grid;gap:10px">${showBtn ? `<a class="b1" data-act="close" href="${esc(url || '#')}" target="_blank" rel="noopener">${gLogo}${esc(x.gb)}</a>` : ''}<button type="button" class="b2" data-act="close">${esc(x.close)}</button></div></div>`;
        d.querySelector('.b1, .b2').focus();
      }
    });
    d.addEventListener('cancel', mark);
    d.addEventListener('close', () => d.remove());
    d.showModal(); d.querySelector('#rvH').focus();
  }
})();
