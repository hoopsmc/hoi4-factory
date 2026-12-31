// The index column: opening branches, keeping them open between pages, the drawer on small screens, the filter.
(() => {
  const nav = document.querySelector('.wnav');
  if (nav) {
    const small = matchMedia('(max-width: 1100px)');
    const fit = () => { nav.open = !small.matches; };
    fit();
    small.addEventListener('change', fit);
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && small.matches && nav.open) { nav.open = false; nav.querySelector('summary').focus(); }
    });
    addEventListener('click', e => { if (small.matches && nav.open && !nav.contains(e.target)) nav.open = false; });

    const key = 'wiki-tree:' + nav.dataset.mod;
    const scroller = nav.querySelector('nav');
    let open;
    try { open = new Set(JSON.parse(localStorage.getItem(key)) || []); } catch { open = new Set(); }
    const save = () => { try { localStorage.setItem(key, JSON.stringify([...open])); } catch {} };
    let data;
    const load = () => (data ||= fetch(nav.dataset.tree).then(r => { if (!r.ok) throw Error(); return r.json(); }).catch(e => { data = null; throw e; }));
    const el = (tag, props) => Object.assign(document.createElement(tag), props);
    const idOf = li => li.dataset.topic || li.parentElement.closest('[data-topic]').dataset.topic + '/' + li.dataset.group;

    function articles(entries) {
      const ul = el('ul');
      for (const [slug, title] of entries) {
        const li = el('li');
        li.append(el('a', {href:`${nav.dataset.mod}/${slug}`, textContent:title}));
        ul.append(li);
      }
      return ul;
    }
    async function fill(li) {
      if (li.querySelector(':scope > ul')) return;
      const [topic, group] = idOf(li).split('/');
      const all = await load();
      if (li.querySelector(':scope > ul')) return;
      const [, , groups] = all.find(t => t[0] === topic);
      if (group) return li.append(articles(groups.find(g => g[0] === group)[2]));
      if (groups.length === 1 && !groups[0][1]) return li.append(articles(groups[0][2]));
      const ul = el('ul');
      for (const [gkey, name, entries] of groups) {
        const item = el('li');
        item.dataset.group = gkey;
        const link = el('a', {className:'tgroup', href:`${nav.dataset.mod}/topics/${topic}#g-${gkey}`, textContent:name});
        link.append(el('span', {textContent:entries.length}));
        item.append(link);
        ul.append(item);
      }
      li.append(ul);
      for (const item of ul.children) await decorate(item);
    }
    async function set(li, state, remember = true) {
      const button = li.querySelector(':scope > button');
      if (state) await fill(li);
      li.classList.toggle('open', state);
      button.setAttribute('aria-expanded', state);
      if (!remember) return;
      open[state ? 'add' : 'delete'](idOf(li));
      save();
    }
    async function decorate(li) {
      const link = li.querySelector(':scope > a');
      const button = el('button', {type:'button', className:'twist'});
      button.setAttribute('aria-label', 'Show ' + (link.querySelector('b') || link.firstChild).textContent);
      button.setAttribute('aria-expanded', li.classList.contains('open'));
      button.addEventListener('click', e => { e.stopPropagation(); set(li, !li.classList.contains('open')).catch(() => { location.href = link.href; }); });
      li.prepend(button);
      if (open.has(idOf(li)) && !li.classList.contains('open')) await set(li, true, false).catch(() => {});
    }
    // Typing replaces the tree with the articles whose title holds every word.
    const find = nav.querySelector('.wfind input');
    const found = nav.querySelector('.wfound');
    const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
    find.hidden = false;
    find.addEventListener('input', async () => {
      const words = fold(find.value).split(/\s+/).filter(Boolean);
      found.hidden = !words.length;
      nav.querySelector('.wtree').hidden = !!words.length;
      if (!words.length) return found.replaceChildren();
      let all;
      try { all = await load(); } catch { location.href = `${nav.dataset.mod}/all-articles`; return; }
      const hits = all.flatMap(t => t[2].flatMap(g => g[2])).filter(([, title]) => words.every(w => fold(title).includes(w)));
      hits.sort((x, y) => x[1].localeCompare(y[1], 'en', {numeric:true}));
      const shown = articles(hits.slice(0, 60)).children;
      const note = el('li', {className:'wnote', textContent:!hits.length ? 'No article has this name.' : hits.length > 60 ? `${hits.length - 60} more. Type another word.` : ''});
      found.replaceChildren(...shown, ...(note.textContent ? [note] : []));
    });
    (async () => {
      for (const li of nav.querySelectorAll('li[data-topic], li[data-group]')) await decorate(li);
      // Bring the present place into view inside the column without moving the page.
      const here = nav.querySelector('[aria-current="page"]');
      if (here) {
        const gap = here.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        if (gap > scroller.clientHeight - 60 || gap < 0) scroller.scrollTop += gap - scroller.clientHeight / 3;
      }
    })();
  }

  // On narrow screens the chat button stands in the search line, where it covers no text and no header button.
  const bar = document.querySelector('.wbar');
  const narrow = matchMedia('(max-width: 1100px)');
  const dock = () => {
    const chat = document.querySelector('.cx-root');
    if (chat) (narrow.matches ? bar : document.body).append(chat);
    return chat;
  };
  if (bar && !dock()) new MutationObserver((_, watch) => { if (dock()) watch.disconnect(); }).observe(document.body, {childList:true});
  narrow.addEventListener('change', dock);

  const filter = document.getElementById('ixfilter');
  if (filter) {
    const count = document.getElementById('ixcount');
    const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
    const items = [...document.querySelectorAll('.ix li')].map(li => [li, fold(li.textContent)]);
    const run = () => {
      const words = fold(filter.value).split(/\s+/).filter(Boolean);
      let found = 0;
      for (const [li, name] of items) {
        li.hidden = !words.every(w => name.includes(w));
        if (!li.hidden && li.closest('#a-to-z')) found++;
      }
      for (const part of document.querySelectorAll('.ixgroup, #by-topic .ixpart')) part.hidden = !part.querySelector('li:not([hidden])');
      count.textContent = words.length ? `${found} ${found === 1 ? 'article' : 'articles'}` : '';
    };
    filter.addEventListener('input', run);
    run();
  } else if (document.querySelector('.infobox') && matchMedia('(max-width: 700px)').matches) {
    document.querySelector('.wtoc details')?.removeAttribute('open');
  }
})();
