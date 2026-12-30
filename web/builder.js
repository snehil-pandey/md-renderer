const CSS = require('./design');
const { fromJson } = require('../utils/configParser');
const { validateMarkdownUrl } = require('../utils/validator');
const { listThemes } = require('../services/themeEngine');

const SAMPLE = 'https://github.com/snehil-pandey/md-renderer/blob/main/README.md';
const DEFAULTS = { md: SAMPLE, theme: 'documentation' };
const KEY = 'mdr-config';

function builder() {
  const root = location.origin + location.pathname;
  document.body.innerHTML = `<style>${CSS}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:32px}label{display:block;margin:12px 0}label>input,label>select,textarea{display:block;width:100%}
textarea,pre,#url{font:13px/1.6 ui-monospace,Consolas,monospace}pre{white-space:pre-wrap;word-break:break-all;border:1px dashed var(--line);padding:12px}small{color:var(--olive);display:block}
.row{display:flex;gap:8px;flex-wrap:wrap}#status{color:var(--accent);min-height:1.6em}iframe{width:100%;height:520px;border:1px solid var(--line);background:#fff}</style>
<main><header><a href="./">md-renderer</a><a href="?docs">Guide</a></header><h1>Build your <em>link</em></h1>
<p>Fill in the form or edit the JSON. They stay in step.</p><div class="cols">
<section>
<label>Markdown file link<input id="md"><small>A public .md file. GitHub file links work.</small></label>
<label>Theme<select id="theme">${listThemes().map((t) => `<option>${t}</option>`).join('')}<option value="custom">custom CSS</option></select></label>
<label id="cssbox" hidden>Custom CSS<textarea id="css" rows="4"></textarea></label>
<label>Tab title (optional)<input id="title"></label><label>Tab icon (optional)<input id="favicon" placeholder="📘"></label>
<label>Text size<select id="size"><option value="">Normal</option><option value="0.9">Small</option><option value="1.2">Large</option></select></label>
<label><input type="checkbox" id="wide"> Wide page</label><label><input type="checkbox" id="embed"> Embedded (no toolbar, for iframes)</label>
<small>Size, width and embedded mode go in the link only, not the JSON.</small></section>
<section><label>Configuration JSON<textarea id="json" rows="14" spellcheck="false"></textarea></label><div id="status" role="status"></div>
<div class="row"><button data-a="copyjson">Copy JSON</button><button data-a="export">Download</button><button data-a="import">Import</button><button data-a="reset">Reset</button></div>
<input type="file" id="file" accept=".json" hidden></section></div>
<h2>Your link</h2><pre id="url"></pre><div class="row"><button data-a="copyurl">Copy link</button><button data-a="copyiframe">Copy iframe</button><button data-a="copyreact">Copy React component</button><button data-a="open">Open</button><button data-a="preview">Preview</button></div>
<small>To use custom CSS, upload the downloaded JSON next to your Markdown, then open ${root}?config=LINK_TO_JSON</small><div id="frame"></div></main>`;

  const $ = (id) => document.getElementById(id);
  let config = { ...DEFAULTS };
  try { config = JSON.parse(localStorage.getItem(KEY)) || config; } catch { /* nothing saved */ }
  let valid = false;

  const link = (embed = $('embed').checked) => {
    const q = new URLSearchParams({ url: config.md || '' });
    if (typeof config.theme === 'string') q.set('theme', config.theme);
    for (const k of ['title', 'favicon']) if (config[k]) q.set(k, config[k]);
    if ($('size').value) q.set('size', $('size').value);
    if ($('wide').checked) q.set('width', 'wide');
    if (embed) q.set('embed', 'true');
    return `${root}?${q}`;
  };
  const check = () => {
    const text = JSON.stringify(config);
    const result = fromJson(text, {});
    let message = result.error?.message;
    if (!message) { const v = validateMarkdownUrl(config.md || ''); if (!v.valid) message = v.message; }
    valid = !message;
    const custom = typeof config.theme !== 'string';
    $('status').textContent = message || 'Valid configuration.';
    $('url').textContent = !valid ? 'Fix the problem above to get a link.' : custom ? 'Custom CSS needs the JSON route: download it, upload it, use ?config=' : link();
    if (valid) try { localStorage.setItem(KEY, text); } catch { /* private mode */ }
  };
  const fill = () => {
    const custom = typeof config.theme === 'object' && config.theme !== null;
    for (const k of ['md', 'title', 'favicon']) $(k).value = config[k] || '';
    $('theme').value = custom ? 'custom' : config.theme || 'documentation';
    $('cssbox').hidden = !custom;
    $('css').value = custom ? config.theme.css || '' : '';
  };
  const writeJson = () => { $('json').value = JSON.stringify(config, null, 2); check(); };

  for (const id of ['md', 'title', 'favicon', 'theme', 'css']) {
    $(id).addEventListener('input', () => {
      if (id === 'theme' || id === 'css') {
        const custom = $('theme').value === 'custom';
        $('cssbox').hidden = !custom;
        config.theme = custom ? { css: $('css').value || 'body{background:#f6f0e2;color:#2c2a27}' } : $('theme').value;
      } else if ($(id).value) config[id] = $(id).value; else delete config[id];
      writeJson();
    });
  }
  for (const id of ['size', 'wide', 'embed']) $(id).addEventListener('change', check);
  const readJson = (text) => {
    try {
      const next = JSON.parse(text);
      if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error('Expected an object.');
      config = next; fill(); check();
    } catch (e) { valid = false; $('status').textContent = `Invalid JSON: ${e.message}`; $('url').textContent = 'Fix the problem above to get a link.'; }
  };
  $('json').addEventListener('input', () => readJson($('json').value));
  $('file').addEventListener('change', async () => { const f = $('file').files[0]; if (f) { const t = await f.text(); $('json').value = t; readJson(t); } });

  const usable = () => valid && typeof config.theme === 'string';
  const copy = (t) => navigator.clipboard.writeText(t).then(() => { $('status').textContent = 'Copied.'; });
  const iframe = () => `<iframe src="${link(true).replace(/&/g, '&amp;')}" style="width:100%;height:600px;border:0" title="Document"></iframe>`;
  const actions = {
    copyjson: () => copy($('json').value),
    export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('json').value], { type: 'application/json' })); a.download = 'md-renderer.json'; a.click(); URL.revokeObjectURL(a.href); },
    import: () => $('file').click(),
    reset: () => { config = { ...DEFAULTS }; fill(); writeJson(); },
    copyurl: () => usable() && copy(link()),
    copyiframe: () => usable() && copy(iframe()),
    copyreact: () => usable() && copy(`export default function Doc() {\n  return <iframe src={${JSON.stringify(link(true))}} style={{ width: '100%', height: 600, border: 0 }} title="Document" />;\n}\n`),
    open: () => usable() && window.open(link(), '_blank', 'noopener'),
    preview: () => { if (!usable()) return; const f = document.createElement('iframe'); f.title = 'Preview'; f.src = link(true); $('frame').replaceChildren(f); },
  };
  document.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => actions[b.dataset.a]()));
  fill(); writeJson();
}

module.exports = { builder };
