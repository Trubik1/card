'use strict';
(() => {
  const cfg = window.CARD_CONFIG || {};
  for (const link of document.querySelectorAll('[data-contact]')) {
    const raw = cfg[link.dataset.contact]?.url;
    if (typeof raw === 'string') {
      try {const u = new URL(raw); if (u.protocol === 'https:') link.href = u.href;} catch {}
    }
  }
  const shots = [...document.querySelectorAll('[data-shot]')].map(a => ({
    opener:a, src:a.getAttribute('href'), alt:a.querySelector('img')?.alt || '',
    title:a.closest('article, .feature')?.querySelector('h3')?.textContent || 'Снимок'
  }));
  const dialog = document.getElementById('viewer');
  if (!dialog || typeof dialog.showModal !== 'function' || !shots.length) return;
  const img = document.getElementById('viewer-img'), title = document.getElementById('viewer-title');
  let cur = 0, returnFocus;
  const render = (i) => {
    cur = (i + shots.length) % shots.length; const shot = shots[cur];
    img.src = shot.src; img.alt = shot.alt; title.textContent = shot.title;
  };
  shots.forEach((s,i) => s.opener.addEventListener('click', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey) return;
    ev.preventDefault(); returnFocus = s.opener; render(i); dialog.showModal(); document.getElementById('viewer-close').focus({preventScroll:true});
  }));
  document.getElementById('viewer-close').addEventListener('click', () => dialog.close());
  document.getElementById('viewer-prev').addEventListener('click', () => render(cur - 1));
  document.getElementById('viewer-next').addEventListener('click', () => render(cur + 1));
  dialog.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {ev.preventDefault(); render(cur + (ev.key === 'ArrowLeft' ? -1 : 1));}
  });
  let tx, ty;
  img.addEventListener('touchstart', e => { if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY;}else{tx=undefined;} }, {passive:true});
  img.addEventListener('touchend', e => {
    if(tx === undefined || !e.changedTouches.length) return;
    const dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty; tx=undefined;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6) render(cur+(dx<0?1:-1));
  }, {passive:true});
  img.addEventListener('touchcancel', () => {tx=undefined;}, {passive:true});
  dialog.addEventListener('click', ev => { if(ev.target === dialog) {const r=dialog.getBoundingClientRect();if(ev.clientX<r.x||ev.clientX>r.right||ev.clientY<r.y||ev.clientY>r.bottom)dialog.close();} });
  dialog.addEventListener('close', () => {img.removeAttribute('src'); returnFocus?.focus({preventScroll:true});});
})();
