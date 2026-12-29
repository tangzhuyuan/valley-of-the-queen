/* Shared by the tour, the research pages and their supporting catalogues. */
(() => {
  'use strict';
  const page = document.currentScript.dataset.page;
  const items = [
    ['home', '地表', 'index.html'],
    ['panorama', 'AR全景', 'index.html#panorama'],
    ['gallery', '数字壁画馆', 'index.html#gallery'],
    ['atlas', '壁画研究', 'atlas.html'],
    ['gods', '众神之间', 'gods.html'],
    ['air', '水汽去哪了', 'air.html']
  ];
  const icons = {
    home: '<circle cx="17.8" cy="5.25" r="2.9"/><path d="M1 20 9 5l8 15H1Zm8-15 2.6 15m2.7-5.2 3.5-5.5L23 20h-6"/>',
    panorama: '<path d="M2 4.5Q12 9 22 4.5v13Q12 13 2 17.5zM6 20q6 2.4 12 0m-2.7-1.8L18 20l-1.9 2.4"/><circle cx="12" cy="11" r="2.6"/>',
    gallery: '<path d="M3 3h18v18H3zM3 16h18M6 18.5h2m3 0h2m3 0h2M6 13l4-5 4 5m-1-1.4 2.5-3.1 2.9 4.5"/><circle cx="16.5" cy="6.3" r="1" fill="currentColor" stroke="none"/>',
    atlas: '<path d="M13 20H4V6a3 3 0 0 1 3-3h11a2.5 2.5 0 0 1 2.5 2.5V7h-4V5.5A2.5 2.5 0 0 1 18 3M7 8h5.5M7 11.5h3M7 15h1.5"/><circle cx="16" cy="15" r="4.5"/><path d="m19.3 18.3 3.3 3.3"/>',
    gods: '<path d="M12 12C7.7 9.8 7.1 7.5 7.6 5.2a4.53 4.53 0 0 1 8.8 0c.5 2.3-.1 4.6-4.4 6.8ZM12 12 10.9 22h2.2L12 12ZM4 11v2l8-1-8-1Zm16 0v2l-8-1 8-1Z"/>',
    air: '<path d="M12 2C10.4 5 6.7 8.9 6.7 12a5.3 5.3 0 1 0 10.6 0C17.3 8.9 13.6 5 12 2ZM9.4 12a2.8 2.8 0 0 0 1.9 2.5M4.6 15.8C3 16.4 2 17 2 18.1c0 1.8 4.4 3.4 10 3.4s10-1.6 10-3.4c0-1.1-1-1.7-2.6-2.3"/>'
  };
  const nav = document.createElement('nav');
  nav.id = 'nile-nav';
  nav.setAttribute('aria-label', '王后谷导览');
  const links = document.createElement('div');
  links.id = 'nile-links';
  const handle = document.createElement('button');
  handle.type = 'button';
  handle.id = 'nile-toggle';
  handle.setAttribute('aria-controls', links.id);
  handle.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="guide-fold" d="m4 5 5 5-5 5m7-10 5 5-5 5"/><path class="guide-unfold" d="M2 5h16M2 10h12M2 15h16"/></svg><span>导览</span>';
  nav.append(handle,links);

  const preference = 'nile:guide:folded';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function displayGuide(expanded, userAction = true) {
    const animate = userAction && !reduce.matches && typeof nav.animate === 'function';
    const startWidth = animate ? nav.getBoundingClientRect().width : 0;
    if (animate) nav.getAnimations().forEach(effect => effect.cancel());
    handle.title = expanded ? '收起导览' : '展开导览';
    handle.setAttribute('aria-label',handle.title);
    handle.setAttribute('aria-expanded',String(expanded));
    links.hidden = !expanded;
    nav.classList.toggle('compact', !expanded);
    if (animate) {
      const width = nav.getBoundingClientRect().width;
      nav.animate([{width:startWidth+'px'},{width:width+'px'}],
        {duration:235,easing:'cubic-bezier(.22,.68,.22,1)'});
      if (expanded) links.animate([{opacity:0},{opacity:1}],{duration:190,delay:55,fill:'backwards'});
    }
    if (userAction) {
      try { sessionStorage.setItem(preference, expanded ? '0' : '1'); } catch {}
    }
  }
  function restoreGuide() {
    let folded = false;
    try { folded = sessionStorage.getItem(preference) === '1'; } catch {}
    displayGuide(!folded, false);
  }
  handle.addEventListener('click', event => {
    event.stopPropagation();
    displayGuide(links.hidden);
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !links.hidden) {
      event.stopPropagation();
      event.preventDefault();
      displayGuide(false);
      handle.focus({preventScroll:true});
    }
  });
  restoreGuide();
  window.addEventListener('pageshow', event => { if (event.persisted) restoreGuide(); });
  for (const [id, label, url] of items) {
    const link = document.createElement('a');
    const prefix = url.startsWith('index.html')
      ? (page === 'visit' ? './' : '../')
      : (page === 'visit' ? './museum/' : './');
    link.href = prefix + url;
    link.dataset.destination = id;
    if (id === 'home') link.title = '返回王后谷地表';
    link.setAttribute('aria-label',label);
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML = icons[id];
    const caption = document.createElement('span');
    if (id === 'panorama') {
      const letters = document.createElement('b');
      letters.textContent = 'AR';
      caption.append(letters,'全景');
    } else caption.textContent = label;
    link.append(icon, caption);
    links.append(link);
  }

  document.body.dataset.nilePage = page;
  document.body.prepend(nav);
  function current(id) {
    for (const link of links.children) {
      if (link.dataset.destination === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
  current(page === 'visit' ? 'home' : page);

  // A native modal makes everything outside it inert. Keep the same live
  // navigation in the uppermost dialog, including when opening a second image.
  const opened = [];
  new MutationObserver(records => {
    for (const {target} of records) {
      if (!(target instanceof HTMLDialogElement)) continue;
      const i = opened.indexOf(target);
      if (i !== -1) opened.splice(i, 1);
      if (target.open) opened.push(target);
    }
    const host = opened.at(-1) || document.body;
    if (nav.parentElement !== host) {
      if (host === document.body) host.prepend(nav);
      else host.append(nav);
    }
  }).observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});

  let tour;
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[data-destination]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const id = link.dataset.destination;
    if (tour && ['home','panorama','gallery'].includes(id)) {
      event.preventDefault();
      tour(id);
    } else if (link.pathname === location.pathname && page !== 'visit') {
      event.preventDefault();
      for (const dialog of [...opened].reverse()) dialog.close();
      window.scrollTo({top:0, behavior:'instant'});
      link.focus({preventScroll:true});
    }
  });
  window.NileNav = {current, bindTour(handler) { tour = handler; }};
})();
