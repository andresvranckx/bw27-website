'use strict';
(() => {
  const cents = value => {
    const string = String(value ?? '').replace(/€|\s/g,'').replace(',','.');
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(string)) return null;
    return Math.round(Number(string)*100);
  };
  const euro = cents => new Intl.NumberFormat('nl-BE',{
    style:'currency',currency:'EUR',minimumFractionDigits:cents % 100 ? 2 : 0,maximumFractionDigits:2
  }).format(cents/100);
  window.BWPrijzen = {cents,euro};
  const root = document.documentElement;
  root.classList.add('js');
  const q = (s, el = document) => el.querySelector(s);
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const dateOK = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
  const formatDate = date => new Intl.DateTimeFormat('nl-BE', {dateStyle:'long', timeZone:'UTC'}).format(new Date(date));
  const order = posts => [...posts].sort((a,b) => b.datum.localeCompare(a.datum));
  const validPosts = posts => Array.isArray(posts) ? posts.filter(p => p &&
    typeof p.id === 'string' && /^[a-z0-9-]+$/.test(p.id) &&
    typeof p.datum === 'string' && dateOK(p.datum) &&
    ['titel','samenvatting','tekst'].every(key => typeof p[key] === 'string' && p[key].trim())) : [];
  const original = validPosts(window.BW_POSTS);
  window.BWBlog = {dateOK,formatDate,order,validPosts,original};
  const media = matchMedia('(prefers-color-scheme: dark)');
  const theme = q('[data-theme-button]');
  try {
    const saved = localStorage.getItem('bw27:theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {}
  const isDark = () => (root.dataset.theme || (media.matches ? 'dark' : 'light')) === 'dark';
  function themeLabel() {
    theme.textContent = isDark() ? 'Lichte modus' : 'Donkere modus';
  }
  theme.hidden = false;
  themeLabel();
  media.addEventListener('change', themeLabel);
  theme.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('bw27:theme', root.dataset.theme); } catch {}
    themeLabel();
  });
  const menu = q('[data-menu]');
  const nav = q('#navigatie');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.dataset.open = String(open);
  }
  menu.addEventListener('click', () => openMenu(nav.dataset.open !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.dataset.open === 'true') { openMenu(false); menu.focus(); }
  });

  const cfg = window.BW ?? {};
  const mapping = {...cfg, ...(cfg.prijzen ?? {})};
  for (const node of document.querySelectorAll('[data-config]')) {
    const value = mapping[node.dataset.config];
    if (node.dataset.config === 'dag' || node.dataset.config === 'kinderen') {
      const amount = cents(value);
      if (amount !== null) node.textContent = euro(amount);
      continue;
    }
    if (typeof value === 'string' && value.trim()) node.textContent = value.trim();
  }
  if (typeof cfg.contactEmail === 'string' && /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cfg.contactEmail)) {
    for (const node of document.querySelectorAll('[data-contact]')) {
      const anchor = el('a','',cfg.contactEmail);
      anchor.href = 'mailto:' + cfg.contactEmail;
      node.replaceChildren('Mail naar ',anchor,'.');
    }
  }
  const ticket = q('[data-ticket-link]');
  if (ticket && typeof cfg.ticketLink === 'string' && cfg.ticketLink.trim()) {
    try {
      const url = new URL(cfg.ticketLink);
      if (url.protocol === 'https:' && !url.username && !url.password) {
        ticket.href = url.href;
        ticket.hidden = false;
        q('[data-ticket-placeholder]').hidden = true;
        q('[data-ticket-status]').textContent = 'De knop opent de beveiligde bestelpagina van de ticketshop.';
      }
    } catch {}
  }
  const clock = q('[data-clock]');
  if (clock) {
    const start = Date.parse(cfg.start);
    if (Number.isFinite(start)) {
      let interval;
      const tick = () => {
        let sec = Math.max(0, Math.ceil((start - Date.now())/1000));
        if (sec === 0) {
          clock.hidden = true;
          q('[data-clock-done]').hidden = false;
          clearInterval(interval);
          return;
        }
        clock.hidden = false;
        for (const [unit, value] of Object.entries({d:Math.floor(sec/86400),h:Math.floor(sec/3600)%24,m:Math.floor(sec/60)%60,s:sec%60})) {
          const digit = q('[data-unit="'+unit+'"]',clock);
          const text = unit === 'd' ? String(value) : String(value).padStart(2,'0');
          if (digit.textContent !== text) digit.textContent = text;
        }
      };
      tick();
      if (start > Date.now()) interval = setInterval(tick, 1000);
    }
  }
  const motion = q('[data-motion]');
  if (motion) {
    motion.hidden = false;
    motion.addEventListener('click', () => {
      const band = motion.closest('.marquee');
      const paused = band.dataset.paused !== 'true';
      band.dataset.paused = String(paused);
      motion.setAttribute('aria-pressed',String(paused));
      motion.textContent = paused ? 'Afspelen' : 'Pauzeren';
    });
  }

  const latest = q('[data-news]');
  const blog = q('[data-posts]');
  const sorted = order(original);
  function timeFor(post) {
    const time = el('time','date',formatDate(post.datum));
    time.dateTime = post.datum;
    return time;
  }
  if (latest) {
    for (const post of sorted.slice(0,3)) {
      const card = el('article','card');
      const anchor = el('a','','Lees het bericht');
      anchor.href = 'blog.html#' + post.id;
      anchor.setAttribute('aria-label','Lees: ' + post.titel);
      card.append(timeFor(post),el('h3','',post.titel),el('p','',post.samenvatting),anchor);
      latest.append(card);
    }
    if (!sorted.length) latest.append(el('p','muted','Er zijn nog geen berichten.'));
  }
  if (blog) {
    for (const post of sorted) {
      const article = el('article');
      article.id = post.id;
      article.append(timeFor(post),el('h2','',post.titel),el('p','post-body',post.tekst));
      blog.append(article);
    }
    if (!sorted.length) blog.append(el('p','muted','Er zijn nog geen berichten.'));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
})();
