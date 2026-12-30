import GUIDE from '../GUIDE.md';
const { fromQuery, fromJson } = require('../utils/configParser');
const { validateMarkdownUrl } = require('../utils/validator');
const { parseMarkdown } = require('../services/parser');
const { renderPage, renderErrorPage } = require('../services/renderer');
const { getTheme } = require('../services/themeEngine');
const { reader, copyButtons, home, el } = require('./ui');
const { builder } = require('./builder');
import SHOWCASE from '../SHOWCASE.md';

const MAX = 1024 * 1024;
const fail = (code, message) => { throw { code, message }; };

// Put a finished page on screen. Scripts inside it never run.
function show(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('meta[http-equiv], script').forEach((n) => n.remove());
  for (const part of ['head', 'body']) {
    document[part].replaceChildren(...[...doc[part].childNodes].map((n) => document.importNode(n, true)));
  }
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

async function load(url, opts) {
  const signal = AbortSignal.timeout(10000);
  let res;
  try { res = await fetch(url.href, { signal }); } catch {
    fail(502, 'The file could not be loaded. Check the link, or the host may not allow other websites to read it.');
  }
  if (!res.ok) fail(res.status, res.status === 404 ? 'File not found. Is the link right and the file public?' : 'The host refused the request.');
  if (!validateMarkdownUrl(res.url || url.href, opts).valid) fail(502, 'The link redirected to a site that is not supported.');
  const text = await res.text();
  if (new Blob([text]).size > MAX) fail(413, 'The file is larger than 1 MB.');
  if (/^\s*<(!doctype|html)/i.test(text)) fail(415, 'That link is a web page, not a raw Markdown file. Use the "Raw" link.');
  return text;
}

// Show a document. Embed mode has no controls and reports its height to the host page.
function present(source, { mdUrl = null, theme, customTheme, title, favicon, embed, shareable = true }) {
  const draw = (name, custom) => {
    const body = parseMarkdown(source, { baseUrl: mdUrl, theme: custom ? null : name });
    show(renderPage(body, { theme: custom || getTheme(name), title, favicon, markdownSource: source }));
    copyButtons();
    if (embed) {
      const q = new URLSearchParams(location.search);
      const box = document.querySelector('.container');
      if (box) { box.style.zoom = Math.min(1.6, Math.max(0.8, Number(q.get('size')) || 1)); if (q.get('width') === 'wide') box.style.maxWidth = '1200px'; }
      new ResizeObserver(() => parent.postMessage({ type: 'md-renderer:height', height: document.body.scrollHeight }, '*')).observe(document.body);
      return;
    }
    reader({ theme: name, source, shareable, onTheme: (next) => {
      const q = new URLSearchParams(location.search); q.set('theme', next);
      if (shareable) history.replaceState(null, '', `?${q}${location.hash}`);
      draw(next, null);
    } });
  };
  draw(theme, customTheme);
}

async function main() {
  const query = Object.fromEntries(new URLSearchParams(location.search));
  query.md = query.md || query.url;
  if (!query.md) delete query.md;
  const embed = query.embed === 'true';

  if (window.top !== window.self && !embed) {
    document.body.replaceChildren(el('a', { href: location.href, target: '_blank', textContent: 'Open in md-renderer (add embed=true to embed)' }));
    return;
  }
  if ('build' in query && !embed) return builder();
  if ('docs' in query || 'demo' in query) {
    const root = location.origin + location.pathname.replace(/\/(index\.html)?$/, '');
    const text = 'docs' in query ? GUIDE.replaceAll('{{ORIGIN}}', root) : SHOWCASE;
    return present(text, { theme: query.theme || 'github-light', embed });
  }
  if (!query.md && !query.config) {
    return home({ onSource: (text) => present(text, { theme: 'github-light', shareable: false }) });
  }

  let result;
  if (query.config) {
    const v = validateMarkdownUrl(query.config, { allowJson: true });
    if (!v.valid) fail(v.code, v.message);
    result = fromJson(await load(v.url, { allowJson: true }), query);
  } else {
    result = fromQuery(query);
  }
  if (result.error) fail(result.error.code, result.error.message);

  const { mdUrl, theme, customTheme, title, favicon } = result.config;
  if (!mdUrl) fail(400, 'No Markdown link was given.');
  const source = await load(mdUrl);
  present(source, { mdUrl, theme, customTheme, title, favicon, embed });
}

document.body.textContent = 'Loading…';
main().catch((e) => show(renderErrorPage(e.code || 500, e.message || 'Something went wrong.')));
