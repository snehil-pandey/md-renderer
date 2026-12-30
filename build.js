const fs = require('fs');
fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('web/index.html', 'dist/index.html');
require('esbuild').build({
  entryPoints: ['web/main.js'], bundle: true, minify: true, platform: 'browser',
  outfile: 'dist/app.js', loader: { '.md': 'text' },
  alias: { 'highlight.js': 'highlight.js/lib/common' },
}).catch(() => process.exit(1));
