const js = require('@eslint/js');
const globals = require('globals');
module.exports = [
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  { languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true, skipRegExps: true, skipComments: true }], 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }] } },
  { files: ['web/**'], languageOptions: { sourceType: 'module', globals: { require: 'readonly', module: 'readonly' } } },
];
