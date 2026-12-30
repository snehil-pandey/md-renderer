const size = require('zlib').gzipSync(require('fs').readFileSync('dist/app.js')).length / 1024;
const LIMIT = 500;
console.log(`app.js: ${size.toFixed(0)} KB gzipped (limit ${LIMIT} KB)`);
process.exit(size > LIMIT ? 1 : 0);
