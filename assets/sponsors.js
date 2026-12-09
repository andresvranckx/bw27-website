'use strict';
(() => {
  const track = document.querySelector('[data-sponsor-track]');
  const grid = document.querySelector('[data-sponsor-grid]');
  if (!track && !grid) return;
  const empty = document.querySelector('[data-sponsor-empty]');
  const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const website = value => {
    try {
      const url = new URL(text(value, 2048));
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  const clean = raw => {
    if (!Array.isArray(raw)) throw new TypeError('De sponsorlijst moet een lijst zijn.');
    const seen = new Set();
    return raw.flatMap(record => {
      const name = text(record?.naam, 120);
      if (!name || seen.has(name.toLocaleLowerCase('nl-BE'))) return [];
      seen.add(name.toLocaleLowerCase('nl-BE'));
      const logo = text(record.logo, 300);
      return [{ name, logo: /^assets\/sponsors\/[a-z\d][a-z\d._-]*\.(?:png|webp|jpe?g|avif)$/i.test(logo) ? logo : '', website: website(record.website), detail: text(record.omschrijving, 300) }];
    });
  };
  const node = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value) n.textContent = value;
    return n;
  };
  const badge = sponsor => {
    const box = node('span', 'sponsor-badge');
    if (sponsor.logo) {
      const image = node('img');
      image.src = sponsor.logo;
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove(), { once: true });
      box.append(image);
    }
    box.append(node('span', 'sponsor-name', sponsor.name));
    return box;
  };
  const render = sponsors => {
    if (!sponsors.length) return;
    if (track) {
      const windowEl = document.querySelector('[data-sponsor-window]');
      const control = document.querySelector('[data-sponsor-motion]');
      const list = node('ul', 'sponsor-group');
      for (const sponsor of sponsors) {
        const item = node('li');
        item.append(badge(sponsor));
        list.append(item);
      }
      track.append(list);
      windowEl.hidden = false;
      if (sponsors.length > 1) {
        const copy = list.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        for (const image of copy.querySelectorAll('img')) image.addEventListener('error', () => image.remove(), { once: true });
        track.append(copy);
        windowEl.dataset.animate = 'true';
        control.hidden = false;
        control.addEventListener('click', () => {
          const paused = windowEl.dataset.paused !== 'true';
          windowEl.dataset.paused = String(paused);
          control.textContent = paused ? 'Strook afspelen' : 'Strook pauzeren';
        });
      }
    }
    if (grid) {
      for (const sponsor of sponsors) {
        const card = node('li', 'sponsor-card card');
        const title = node('h3');
        title.append(badge(sponsor));
        card.append(title);
        if (sponsor.detail) card.append(node('p', '', sponsor.detail));
        if (sponsor.website) {
          const link = node('a', '', 'Naar de website');
          link.href = sponsor.website;
          link.setAttribute('aria-label', 'Naar de website van ' + sponsor.name);
          card.append(link);
        }
        grid.append(card);
      }
      grid.hidden = false;
    }
    empty.hidden = true;
  };
  fetch('assets/sponsors.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Sponsorbestand niet beschikbaar.');
      return response.json();
    })
    .then(clean).then(render)
    .catch(() => { empty.textContent = 'De sponsorlijst is tijdelijk niet beschikbaar.'; });
})();
