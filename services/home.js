'use strict';
// Home page: a plain GET form (no JavaScript) followed by GUIDE.md.
const { parseMarkdown } = require('./parser');
const { renderPage } = require('./renderer');
const { getTheme, listThemes } = require('./themeEngine');

const FORM = () => `<style>.f{display:grid;gap:10px;margin:0 0 2em}.f input,.f select,.f button{font:inherit;padding:10px;width:100%;border:1px solid #888;border-radius:6px}.f button{cursor:pointer;font-weight:700}</style>
<form class="f" action="./" method="get">
<label>Raw Markdown URL <input type="url" name="md" required placeholder="https://raw.githubusercontent.com/user/repo/main/README.md"></label>
<label>Theme <select name="theme">${listThemes().map((t) => `<option${t === 'documentation' ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
<label>Page title (optional) <input name="title" maxlength="200"></label>
<button>Render</button>
</form>`;

function renderHome(origin, theme, source) {
  const guide = source.replaceAll('{{ORIGIN}}', origin)
    .replace('{{THEMES}}', listThemes().map((t) => `- [${t}](${origin}/?theme=${t})`).join('\n'));
  return renderPage(FORM() + parseMarkdown(guide), { theme: getTheme(theme), title: 'md-renderer: how to use', markdownSource: '' });
}

module.exports = { renderHome };
