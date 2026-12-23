// Progressive enhancement; all sections and project links remain usable without JS.
(() => {
  'use strict';
  const config = window.CARD_CONFIG;
  const $ = (id) => document.getElementById(id);
  if (!config) return;
  for (const a of document.querySelectorAll('[data-link]')) {
    const target = config[a.dataset.link]?.url;
    if (typeof target === 'string' && target.startsWith('https://')) a.href = target;
  }
  if (config.tagline && $('profile-role')) $('profile-role').textContent = config.tagline;
  if (config.bio && $('profile-bio')) {
    $('profile-bio').textContent = 'Я ' + (config.name?.split(' (')[0] || 'Trubik') + '. ' + config.bio;
  }
  // Keep the original editable config for the engineering projects and skills.
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  if (Array.isArray(config.projects)) {
    const list = $('projects-grid');
    if (list) list.replaceChildren(...config.projects.map((p,i) => {
      const li = element('li','tech-project');
      li.dataset.project = p.id || '';
      const part = element('div');
      part.append(element('span','project-tag',(p.tag || '').replace(' // ',' / ')),element('h3','',p.title));
      li.append(element('span','project-index',String(i+1).padStart(2,'0')), part, element('p','',p.desc));
      return li;
    }));
  }
  if (Array.isArray(config.skillGroups) && $('stack-grid')) {
    $('stack-grid').replaceChildren(...config.skillGroups.map(g => {
      const group = element('div','skill-group');
      const list = element('ul');
      for (const s of g.skills || []) list.append(element('li','',s));
      group.append(element('h3','',g.title),list);
      return group;
    }));
  }
  const copy = $('copy-handle'), status = $('copy-status'), username = $('username');
  if (copy && username && config.telegram?.username && navigator.clipboard?.writeText) {
    username.textContent = config.telegram.username;
    copy.hidden = false;
    let timer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(config.telegram.username);
        status.textContent = 'Имя пользователя скопировано';
        username.textContent = 'Скопировано';
      } catch {
        status.textContent = 'Не удалось скопировать. Имя пользователя: ' + config.telegram.username;
        username.textContent = 'Не скопировано';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { username.textContent = config.telegram.username; }, 1800);
    });
  }
  // Manual sticker switch keeps the owner's personal detail without perpetual animation.
  const stage = $('sticker-stage'), sticker = $('sticker-img');
  const stickers = (config.stickers || []).filter(s => typeof s.src === 'string' && s.src.startsWith('assets/'));
  if (stage && sticker && stickers.length) {
    let i = Math.max(0,stickers.findIndex(x => x.id === config.defaultSticker));
    sticker.src = stickers[i].src;
    stage.hidden = false;
    stage.addEventListener('click', () => {
      i = (i+1) % stickers.length;
      sticker.src = stickers[i].src;
    });
  }
})();
