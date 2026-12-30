const $ = id => document.getElementById(id);
const { view, build, report, version } = document.body.dataset;
const favoritesKey = 'xiaoyan:favorites:1';
const readingKey = 'xiaoyan:reading:1:' + report;
const idPattern = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/;
const normalize = value => value.normalize('NFKC').toLocaleLowerCase('zh-CN').replace(/\s+/g, ' ').trim();
const asset = name => new URL(name, import.meta.url).pathname;
let favorites = [];
let retryAction;

function notice(message = '', retry) {
  $('notice-text').textContent = message;
  $('notice').hidden = !message;
  $('retry').hidden = !retry;
  retryAction = retry;
}
$('retry').addEventListener('click', () => retryAction?.());

function storedFavorites() {
  const stored = JSON.parse(localStorage.getItem(favoritesKey) ?? '[]');
  if (!Array.isArray(stored)) throw new Error('invalid favorites');
  return [...new Set(stored.filter(id => typeof id === 'string' && idPattern.test(id)))];
}

function showFavorites() {
  const active = new Set(favorites);
  if (view === 'favorites') {
    const list = $('favorites');
    const known = favorites.map(id => $('saved-' + id)).filter(Boolean);
    const keepFocus = document.activeElement?.dataset.save;
    list.querySelectorAll(':scope > article').forEach(card => card.remove());
    for (const template of known) list.append(template.content.cloneNode(true));
    $('favorites-empty').hidden = known.length > 0;
    $('result-count').textContent = known.length + ' 篇';
    if (keepFocus) (list.querySelector('[data-save="' + keepFocus + '"]') ?? list.querySelector('a') ?? $('main')).focus();
  }
  $('saved-count').hidden = favorites.length === 0;
  $('saved-count').textContent = favorites.length;
  for (const button of document.querySelectorAll('[data-save]')) {
    const isSaved = active.has(button.dataset.save);
    const label = isSaved ? '取消收藏' : '收藏';
    button.setAttribute('aria-pressed', isSaved);
    button.setAttribute('aria-label', label);
    button.querySelector('span').textContent = isSaved ? '已收藏' : '收藏';
  }
}

function loadFavorites() {
  try {
    favorites = storedFavorites();
    if (retryAction === loadFavorites) notice();
  } catch {
    notice('暂时无法读取收藏。请检查浏览器的网站存储权限。', loadFavorites);
  }
  showFavorites();
}

function saveChoice(id, wanted) {
  try {
    const before = storedFavorites();
    const remaining = before.filter(entry => entry !== id);
    const after = wanted ? [id, ...remaining] : remaining;
    localStorage.setItem(favoritesKey, JSON.stringify(after));
    favorites = after;
    showFavorites();
    notice(wanted ? '已收藏' : '已取消收藏');
  } catch {
    notice('收藏操作失败，原有收藏仍保留。', () => saveChoice(id, wanted));
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-save]');
  if (button) saveChoice(button.dataset.save, button.getAttribute('aria-pressed') !== 'true');
  if (event.target.closest('[data-top]')) {
    event.preventDefault();
    window.scrollTo(0, 0);
  }
});
window.addEventListener('storage', event => {
  if (event.key === favoritesKey || event.key === null) loadFavorites();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) loadFavorites();
});
loadFavorites();

function changeURL(params) {
  const query = params.toString();
  history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
}

async function readJSON(path) {
  const response = await fetch(path, { cache: 'no-store', credentials: 'same-origin' });
  if (!response.ok || response.redirected) throw new Error('resource unavailable');
  return response.json();
}

function setupFilters() {
  const query = $('query');
  const selectors = [$('category'), $('tag')].filter(Boolean);
  const cards = [...$('cards').querySelectorAll('[data-card]')];
  const params = new URLSearchParams(location.search);
  query.value = params.get('q') ?? '';
  for (const select of selectors) select.value = params.get(select.id) ?? '';
  let searchIndex;
  let currentFilter = 0;
  let wait;

  async function apply() {
    const key = ++currentFilter;
    const tokens = normalize(query.value).split(' ').filter(Boolean);
    const category = $('category')?.value ?? '';
    const tag = $('tag')?.value ?? '';
    const filters = new URLSearchParams();
    if (params.has('v')) filters.set('v', params.get('v'));
    if (query.value.trim()) filters.set('q', query.value.trim());
    if (category) filters.set('category', category);
    if (tag) filters.set('tag', tag);
    changeURL(filters);
    $('reset').hidden = !tokens.length && !category && !tag;
    $('results-status').hidden = !tokens.length;
    if (tokens.length && !searchIndex) {
      $('results-status').textContent = '正在载入全文索引…';
      try {
        const index = await readJSON(asset('search.json') + '?build=' + build);
        if (key !== currentFilter) return;
        if (index.build !== build) {
          checkVersion();
          throw new Error('index changed');
        }
        searchIndex = new Map(index.reports.map(entry => [entry.id, normalize(entry.text)]));
      } catch {
        if (key !== currentFilter) return;
        $('results-status').textContent = '无法载入全文索引。';
        for (const card of cards) card.hidden = true;
        $('result-count').textContent = '';
        $('empty-results').hidden = true;
        notice('全文搜索暂不可用。', apply);
        return;
      }
    }
    if (retryAction === apply) notice();
    let visible = 0;
    for (const card of cards) {
      const matches = (!category || card.querySelector('.category').textContent === category) &&
        (!tag || [...card.querySelectorAll('.tags a')].some(link => link.textContent === tag)) &&
        tokens.every(token => searchIndex?.get(card.dataset.card)?.includes(token));
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    $('result-count').textContent = visible + ' 篇';
    $('results-status').textContent = tokens.length ? '包含“' + query.value.trim() + '”的调研' : '';
    $('empty-results').hidden = visible > 0;
  }

  query.closest('form').addEventListener('submit', event => {
    event.preventDefault();
    window.clearTimeout(wait);
    apply();
  });
  query.addEventListener('input', event => {
    if (event.isComposing) return;
    window.clearTimeout(wait);
    wait = window.setTimeout(apply, 160);
  });
  query.addEventListener('compositionend', () => {
    window.clearTimeout(wait);
    wait = window.setTimeout(apply, 160);
  });
  for (const select of selectors) select.addEventListener('change', apply);
  $('reset').addEventListener('click', () => {
    query.value = '';
    for (const select of selectors) select.value = '';
    apply();
  });
  apply();
}

function setupArchive() {
  const month = $('month');
  if (!month) return;
  const current = new URLSearchParams(location.search);
  month.value = current.get('month') ?? '';
  function filter() {
    const params = new URLSearchParams();
    if (current.has('v')) params.set('v', current.get('v'));
    if (month.value) params.set('month', month.value);
    changeURL(params);
    for (const group of document.querySelectorAll('[data-month]')) group.hidden = Boolean(month.value && group.dataset.month !== month.value);
  }
  month.addEventListener('change', filter);
  filter();
}

function openFigures() {
  const dialog = $('figure-dialog');
  for (const zoom of document.querySelectorAll('.zoom')) {
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    image.setAttribute('width', '18');
    image.setAttribute('height', '18');
    image.setAttribute('aria-hidden', 'true');
    const link = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    link.setAttribute('href', asset('icons.svg') + '#maximize');
    image.append(link);
    zoom.append(image);
    zoom.addEventListener('click', () => {
      const figure = zoom.closest('figure').cloneNode(true);
      figure.querySelector('figcaption').remove();
      $('figure-title').textContent = zoom.closest('figcaption').querySelector('strong')?.textContent ?? '表格';
      $('figure-content').replaceChildren(figure);
      dialog.showModal();
      $('figure-content').focus();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

let rememberPosition = () => {};
function setupArticle() {
  const article = $('article');
  const toc = $('toc');
  const toggle = document.querySelector('.mobile-toc');
  const sections = [article, ...article.querySelectorAll('.text :is(h2,h3,h4,h5,h6)[id], #connections')];
  const tocLinks = [...toc.querySelectorAll('a')];
  const margin = () => parseFloat(getComputedStyle(sections[1] ?? article).scrollMarginTop);
  let size = 18;
  let ready = false;
  let timer;
  function setTOC(open) {
    toc.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  }
  toggle.addEventListener('click', () => setTOC(toggle.getAttribute('aria-expanded') === 'false'));
  toggle.disabled = false;
  toc.addEventListener('click', event => {
    if (event.target.closest('a')) setTOC(false);
  });
  for (const button of document.querySelectorAll('[data-font]')) {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.font);
      size = step ? Math.min(24, Math.max(15, size + step)) : 18;
      article.style.setProperty('--story-size', size + 'px');
    });
  }
  openFigures();

  function currentSection() {
    const offset = margin();
    return sections.findLast(section => section.getBoundingClientRect().top <= offset + 2) ?? article;
  }
  function highlight() {
    const active = '#' + currentSection().id;
    for (const link of tocLinks) {
      if (decodeURI(link.hash) === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  rememberPosition = () => {
    if (!ready) return;
    const block = currentSection();
    const position = { id: block.id, delta: margin() - block.getBoundingClientRect().top, scroll: scrollY, hash: location.hash };
    try { localStorage.setItem(readingKey, JSON.stringify(position)); } catch { /* Reading still works without storage. */ }
  };
  function restore() {
    const navigation = performance.getEntriesByType('navigation')[0]?.type;
    let position;
    let refreshing = false;
    try { position = JSON.parse(localStorage.getItem(readingKey) ?? 'null'); } catch { /* Reading still works without storage. */ }
    try {
      refreshing = sessionStorage.getItem(readingKey + ':refresh') === build;
      if (refreshing) sessionStorage.removeItem(readingKey + ':refresh');
    } catch { /* Reading still works without storage. */ }
    if (position && Number.isFinite(position.scroll) && (!location.hash || ((refreshing || navigation === 'reload') && position.hash === location.hash))) {
      const target = document.getElementById(position.id);
      const delta = position.delta;
      const offset = target && Number.isFinite(delta) ? window.scrollY + target.getBoundingClientRect().top + delta - margin() : position.scroll;
      window.scrollTo(0, offset);
    }
    ready = true;
    highlight();
  }
  history.scrollRestoration = 'manual';
  requestAnimationFrame(restore);
  window.addEventListener('scroll', () => {
    highlight();
    window.clearTimeout(timer);
    timer = window.setTimeout(rememberPosition, 140);
  }, { passive: true });
  window.addEventListener('pagehide', rememberPosition);
}

let checking = false;
function refreshTo(build) {
  const url = new URL(location.href);
  url.searchParams.set('v', build.slice(0, 16));
  location.replace(url);
}

async function checkVersion() {
  if (checking || document.hidden) return;
  checking = true;
  try {
    const current = await readJSON(asset('version.json') + '?check=' + Math.floor(Date.now() / 30_000));
    if (current.schema !== 1 || !/^[a-f0-9]{64}$/.test(current.build) || current.build === build) return;
    if (view !== 'article') {
      if (new URLSearchParams(location.search).get('v') !== current.build.slice(0, 16)) refreshTo(current.build);
      return;
    }
    if ($('version-update')) return;
    const update = document.createElement('div');
    update.className = 'notice wrap update';
    update.id = 'version-update';
    update.setAttribute('role', 'status');
    const label = document.createElement('span');
    label.textContent = current.reports[report] === version ? '调研库已更新。' : '这篇调研已有更新，可保留位置刷新。';
    const reload = document.createElement('button');
    reload.className = 'link';
    reload.type = 'button';
    reload.textContent = '刷新页面';
    reload.addEventListener('click', () => {
      rememberPosition();
      try { sessionStorage.setItem(readingKey + ':refresh', current.build); } catch { /* Anchor remains usable. */ }
      refreshTo(current.build);
    });
    update.append(label, reload);
    $('notice').before(update);
  } catch {
    // Keep the current view available during temporary network or session failures.
  } finally {
    checking = false;
  }
}

function drawCover(canvas) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const tau = 2 * Math.PI;
  const { width, height } = canvas;
  c.fillStyle = '#e5f1e9';
  c.fillRect(0, 0, width, height);
  c.translate(width / 2, height / 2);
  c.rotate(-0.23);
  c.lineWidth = 1;
  c.strokeStyle = '#478b7826';
  for (let i = 0; i < 13; i += 1) {
    c.beginPath();
    c.ellipse(0, 0, 335 + i * 22, 188 + i * 11, 0, 0, tau);
    c.stroke();
  }
  function point(angle, twist) {
    const radius = 135 + 49 * Math.cos(3 * angle + twist) + 11 * Math.cos(twist);
    return [2.12 * radius * Math.cos(2 * angle), 1.18 * radius * Math.sin(2 * angle) + 46 * Math.sin(3 * angle + twist) + 33 * Math.sin(twist)];
  }
  for (let i = 0; i < 86; i += 1) {
    const twist = i / 34 - 1.18;
    c.beginPath();
    c.moveTo(...point(0, twist));
    for (let j = 1; j <= 390; j += 1) c.lineTo(...point(j / 390 * tau, twist));
    c.strokeStyle = i % 9 === 0 ? '#174938b0' : '#18725c82';
    c.lineWidth = i % 9 === 0 ? 1.85 : 0.9;
    c.stroke();
  }
  for (const [angle, twist, radius] of [[0.7, -1.13, 8], [1.3, 0.3, 7], [2.38, 1.37, 9], [4.6, 1.08, 6], [5.85, -0.1, 9]]) {
    c.beginPath();
    c.arc(...point(angle, twist), radius, 0, tau);
    c.fillStyle = '#d77440';
    c.fill();
    c.strokeStyle = '#e5f1e9';
    c.lineWidth = 3;
    c.stroke();
  }
}

if (view === 'latest') {
  setupFilters();
  document.querySelectorAll('.art canvas').forEach(drawCover);
}
if (view === 'archive') setupArchive();
if (view === 'article') setupArticle();
window.addEventListener('focus', checkVersion);
window.addEventListener('pageshow', checkVersion);
document.addEventListener('visibilitychange', checkVersion);
window.setInterval(checkVersion, 30_000);
checkVersion();
