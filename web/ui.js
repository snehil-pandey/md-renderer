const { getTheme, listThemes } = require('../services/themeEngine');

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const copy = (text, btn) => navigator.clipboard?.writeText(text).then(() => {
  const old = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = old; }, 1200);
});

// Reading controls live in a shadow root so document themes cannot restyle them.
function reader({ theme, source, shareable, onTheme }) {
  const box = document.querySelector('.container') || document.body;
  const q = new URLSearchParams(location.search);
  let size = Math.min(1.6, Math.max(0.8, Number(q.get('size') || store.get('size')) || 1));
  let wide = q.get('width') === 'wide' || store.get('wide') === '1';
  const apply = () => { box.style.zoom = size; box.style.maxWidth = wide ? '1200px' : ''; store.set('size', size); store.set('wide', wide ? '1' : '0'); };
  const host = el('div', { id: 'mdr-ui' });
  const root = host.attachShadow({ mode: 'open' });
  const btn = (label, title, fn) => el('button', { textContent: label, title, onclick: (e) => fn(e.target) });
  const toc = el('nav', { hidden: true });
  for (const h of box.querySelectorAll('h1[id],h2[id],h3[id]')) {
    toc.append(el('a', { href: `#${h.id}`, textContent: h.textContent, className: h.tagName, onclick: () => { toc.hidden = true; } }));
  }
  const select = el('select', { title: 'Theme', onchange: () => onTheme(select.value) },
    ...listThemes().map((t) => el('option', { value: t, textContent: t, selected: t === theme })));
  const embed = () => `<iframe src="${location.href.split('#')[0]}${location.search ? '&' : '?'}embed=true" style="width:100%;height:600px;border:0" title="Document"></iframe>`;
  const bar = el('div', { className: 'bar' },
    el('a', { href: './', textContent: 'Home' }),
    btn('Contents', 'Contents (c)', () => { toc.hidden = !toc.hidden; }),
    select,
    btn('A−', 'Smaller text', () => { size = Math.max(0.8, +(size - 0.1).toFixed(1)); apply(); }),
    btn('A+', 'Larger text', () => { size = Math.min(1.6, +(size + 0.1).toFixed(1)); apply(); }),
    btn('Width', 'Toggle wide layout (w)', () => { wide = !wide; apply(); }),
    ...(shareable ? [btn('Share', 'Copy link', (b) => copy(location.href, b)), btn('Embed', 'Copy iframe code', (b) => copy(embed(), b))] : []),
    btn('Source', 'Copy Markdown', (b) => copy(source, b)),
    btn('Print', 'Print or save as PDF', () => window.print()));
  const progress = el('i');
  root.append(el('style', { textContent: `
:host{all:initial;font:14px system-ui,sans-serif}
.bar,nav{position:fixed;background:#17181c;color:#f4f1ea;z-index:99;box-shadow:0 6px 24px #0005}
.bar{left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:2px;padding:6px;border-radius:12px;max-width:calc(100vw - 16px);flex-wrap:wrap;justify-content:center;width:max-content;white-space:nowrap}
button,select,.bar a{font:inherit;color:inherit;background:none;border:0;border-radius:8px;padding:8px 10px;cursor:pointer;text-decoration:none}
select{background:#2a2c33} button:hover,.bar a:hover{background:#2a2c33} :focus-visible{outline:2px solid #ff8a5c}
nav{bottom:68px;left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 24px));max-height:60vh;overflow:auto;border-radius:12px;padding:8px}
nav[hidden]{display:none} nav a{display:block;color:inherit;text-decoration:none;padding:6px 10px} nav .H2{padding-left:22px} nav .H3{padding-left:34px}
i{position:fixed;top:0;left:0;height:3px;background:#ff8a5c;z-index:99}
@media print{:host{display:none}}` }), progress, toc, bar);
  document.body.append(host, el('style', { textContent: 'body{padding-bottom:110px}@media print{.doodle{display:none}}' }));
  apply();
  window.onscroll = () => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`; };
  window.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === 'c') toc.hidden = !toc.hidden;
    if (e.key === 'w') { wide = !wide; apply(); }
    if (e.key === 'Escape') toc.hidden = true;
  };
}

function copyButtons() {
  for (const pre of document.querySelectorAll('pre')) {
    const text = pre.textContent;
    pre.style.position = 'relative';
    pre.append(el('button', { textContent: 'Copy', onclick: (e) => copy(text, e.target), style: 'position:absolute;top:6px;right:6px;font:12px system-ui;padding:4px 8px;border-radius:6px;border:1px solid #8886;background:#8882;color:inherit;cursor:pointer' }));
  }
}

function home({ onSource }) {
  const file = el('input', { type: 'file', accept: '.md,.markdown,.mdx,.txt' });
  const text = el('textarea', { placeholder: '# Paste Markdown here', rows: 6 });
  const open = async (f) => { if (!f) return; if (f.size > 1048576) return alert('The file is larger than 1 MB.'); onSource(await f.text()); };
  file.onchange = () => open(file.files[0]);
  window.ondragover = (e) => e.preventDefault();
  window.ondrop = (e) => { e.preventDefault(); open(e.dataTransfer.files[0]); };
  const cards = listThemes().map((name) => {
    const theme = getTheme(name);
    const preview = el('div', { className: 'preview' });
    preview.attachShadow({ mode: 'open' }).innerHTML = `<style>${theme.css.replace(/\bbody\b/g, ':host')}
.container{margin:0!important;padding:16px!important;max-width:none!important;min-height:0!important;box-shadow:none!important}h3{margin:0 0 6px}p{margin:6px 0}</style>
<div class="container"><h3>${theme.label}</h3><p>Body text with <a>a link</a> and <code>code</code>.</p><blockquote>A quoted line.</blockquote></div>`;
    return el('a', { className: 'card', href: `?demo&theme=${name}`, ariaLabel: `Preview ${theme.label}` }, preview);
  });
  document.body.innerHTML = `<style>${require('./design')}
form{display:flex;gap:10px;flex-wrap:wrap;margin:28px 0 12px}input[type=url]{flex:1 1 260px}textarea{width:100%;display:block;margin:12px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}.card{display:block;height:200px;overflow:hidden;border:1px solid var(--line);border-radius:3px 14px 4px 12px;box-shadow:3px 3px 0 var(--line)}.preview{height:100%;pointer-events:none}
</style><main><header><strong>md-renderer</strong><span><a href="?build">Builder</a> · <a href="?docs">Guide</a> · <a href="?demo">Live demo</a></span></header>
<h1>Raw Markdown,<br><em>made to be read.</em></h1><p>Paste a link to any public Markdown file. Get a page worth sharing.</p>
<form action="./"><input type="url" name="url" required aria-label="Markdown file link" placeholder="https://github.com/user/repo/blob/main/README.md"><button>Read it</button></form>
<details><summary>Or open a file from your device, or paste text</summary><p>Nothing is uploaded. You can also drop a file anywhere on this page.</p></details>
<h2>Pick a reading room</h2><div class="grid"></div></main>`;
  const paste = el('button', { textContent: 'Read pasted text', onclick: () => text.value.trim() && onSource(text.value) });
  document.querySelector('details').append(file, text, paste);
  document.querySelector('.grid').append(...cards);
}

module.exports = { reader, copyButtons, home, el };
