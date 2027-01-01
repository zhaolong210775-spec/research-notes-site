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

function setupArchive() {
  const status = $('results-status');
  if (!status) return;
  const query = $('query');
  const month = $('month');
  const reset = $('reset-search');
  const days = [...document.querySelectorAll('[data-month]')];
  const params = new URLSearchParams(location.search);
  query.value = params.get('q') ?? '';
  if (month) month.value = params.get('month') ?? '';
  let indexRequest;
  let searchRequest = 0;
  let wait;

  async function loadSearchIndex() {
    const index = await readJSON(asset('search.json') + '?build=' + build);
    if (index.build !== build) {
      checkVersion();
      throw new Error('index changed');
    }
    return new Map(index.reports.map(entry => [entry.id, normalize(entry.text)]));
  }

  async function apply() {
    const request = ++searchRequest;
    const value = query.value.trim();
    const tokens = normalize(value).split(' ').filter(Boolean);
    const search = tokens.length > 0;
    const selectedMonth = month?.value ?? '';
    const next = new URLSearchParams();
    if (params.has('v')) next.set('v', params.get('v'));
    if (selectedMonth) next.set('month', selectedMonth);
    if (value) next.set('q', value);
    changeURL(next);
    reset.hidden = !value;
    status.hidden = !search;
    if (retryAction === apply) notice();

    let index;
    if (search) {
      status.textContent = '正在载入全文索引…';
      indexRequest ??= loadSearchIndex().catch(error => {
        indexRequest = undefined;
        throw error;
      });
      try {
        index = await indexRequest;
      } catch {
        if (request !== searchRequest) return;
        status.textContent = '无法载入全文索引。';
        for (const day of days) day.hidden = true;
        notice('全文搜索暂不可用。', apply);
        return;
      }
      if (request !== searchRequest) return;
    }

    let total = 0;
    for (const day of days) {
      let visible = 0;
      const inMonth = !selectedMonth || day.dataset.month === selectedMonth;
      for (const entry of day.querySelectorAll('[data-entry]')) {
        const matches = inMonth && tokens.every(token => index.get(entry.dataset.entry)?.includes(token));
        entry.hidden = !matches;
        if (matches) visible += 1;
      }
      day.hidden = visible === 0;
      total += visible;
    }
    status.textContent = total ? '包含“' + value + '”的调研 · ' + total + ' 篇' : '未找到包含“' + value + '”的调研。';
  }

  function scheduleSearch(event) {
    if (event.isComposing) return;
    window.clearTimeout(wait);
    wait = window.setTimeout(apply, 160);
  }
  query.closest('form').addEventListener('submit', event => {
    event.preventDefault();
    window.clearTimeout(wait);
    apply();
  });
  query.addEventListener('input', scheduleSearch);
  query.addEventListener('compositionend', scheduleSearch);
  month?.addEventListener('change', apply);
  reset.addEventListener('click', () => {
    window.clearTimeout(wait);
    query.value = '';
    query.focus();
    apply();
  });
  apply();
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

if (view === 'archive') setupArchive();
if (view === 'article') setupArticle();
window.addEventListener('focus', checkVersion);
window.addEventListener('pageshow', checkVersion);
document.addEventListener('visibilitychange', checkVersion);
window.setInterval(checkVersion, 30_000);
checkVersion();
