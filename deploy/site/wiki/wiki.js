import {prepare, search} from '/search.mjs';
// Static pages work without script. Load the public index only on the first search.
(() => {
  const form = document.getElementById('search');
  const {q, scope} = form.elements;
  const browse = document.getElementById('browse');
  const results = document.getElementById('results');
  const status = document.getElementById('matches');
  const rows = results.querySelector('.wrows');
  const more = document.getElementById('more');
  const initial = scope.value;
  const mod = form.dataset.mod;
  const json = async url => {
    const response = await fetch(url);
    if (!response.ok) throw Error('Index unavailable');
    return response.json();
  };
  async function load() {
    const data = await json(form.dataset.index);
    const entries = mod ? data : (await Promise.all(data.map(async m =>
      (await json(m.index)).map(e => ({...e, modName:m.name}))))).flat();
    return prepare(entries);
  }

  let pending, sequence = 0, hits = [], shown;
  const item = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function append() {
    const first = shown;
    for (const {e, part} of hits.slice(first, first + 30)) {
      const anchor = document.createElement('a');
      anchor.href = e.url + (part ? '#' + part.id : '');
      if (e.thumb) {
        const img = item('img', '');
        img.src = e.thumb; img.alt = ''; img.loading = 'lazy';
        anchor.append(img);
      }
      const text = document.createElement('span');
      text.append(item('small', [e.modName, e.category, e.subtopic].filter(Boolean).join(' · ')),
        item('strong', e.title + (part ? ' › ' + part.title : '')), e.summary);
      anchor.append(text);
      rows.append(anchor);
      shown++;
    }
    more.hidden = shown === hits.length;
    if (first) rows.children[first].focus();
  }
  async function update() {
    const current = ++sequence;
    const active = q.value.trim() || scope.value !== initial;
    results.hidden = !active;
    browse.hidden = !!active;
    more.hidden = true;
    rows.replaceChildren();
    if (!active) return;
    status.textContent = 'Searching…';
    let index;
    try {
      index = await (pending ||= load());
    } catch {
      pending = null;
      status.textContent = 'Search could not load. Press Enter to retry or clear the search to browse.';
      return;
    }
    if (current !== sequence) return;
    hits = search(index, q.value, scope.value, mod ? 'topic' : 'mod');
    status.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}` : 'No matches. Try another name or topic.';
    shown = 0;
    append();
  }

  function change() {
    const url = new URL(location.href);
    if (q.value) url.searchParams.set('q', q.value);
    else url.searchParams.delete('q');
    if (scope.value !== initial) url.searchParams.set('scope', scope.value);
    else url.searchParams.delete('scope');
    url.hash = '';
    history.replaceState(null, '', url);
    update();
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    q.value = (params.get('q') || '').slice(0,160);
    scope.value = params.get('scope') ?? initial;
    if (scope.selectedIndex < 0) scope.value = initial;
    update();
  }
  form.hidden = false;
  form.addEventListener('submit', event => { event.preventDefault(); change(); });
  q.addEventListener('input', change);
  scope.addEventListener('change', change);
  more.addEventListener('click', append);
  document.getElementById('reset').addEventListener('click', () => {
    q.value = '';
    scope.value = initial;
    change();
    q.focus();
  });
  window.addEventListener('popstate', restore);
  restore();

  for (const button of document.querySelectorAll('button[data-gif]')) {
    const img = button.querySelector('img');
    const poster = img.src;
    button.addEventListener('click', () => {
      const playing = img.src !== poster;
      img.src = playing ? poster : button.dataset.gif;
      button.querySelector('span').textContent = playing ? 'Play' : 'Pause';
    });
  }
})();
