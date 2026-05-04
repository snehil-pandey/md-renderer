/**
 * routes/render.js
 *
 * This file is intentionally thin. Its only job is HTTP:
 *   read the request → build a config → call the pipeline → send the response.
 *
 * All rendering decisions, error handling, and content assembly happen in
 * services/pipeline.js and the modules it calls. If you need to change how
 * Markdown is parsed, touch parser.js. If you need a new theme, touch
 * themeEngine.js. If you need a new query parameter, touch configParser.js.
 * This file should rarely need to change.
 */

'use strict';

const express = require('express');
const { fromQuery, fromJson } = require('../utils/configParser');
const { validateMarkdownUrl }  = require('../utils/validator');
const { fetchMarkdown }        = require('../services/fetcher');
const { run }                  = require('../services/pipeline');
const { getThemeMeta }         = require('../services/themeEngine');
const { listAllowedHosts }     = require('../utils/validator');
const { renderErrorPage }      = require('../services/renderer');
const { stats }                = require('../utils/cache');

const router = express.Router();

// Common response headers applied to every rendered page.
function setPageHeaders(res, extra = {}) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
}

// ── GET / ─────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  let configResult;

  if (req.query.config) {
    // ── Config-URL mode: fetch the JSON file, merge with query params ──────
    const urlResult = validateMarkdownUrl(req.query.config, { allowJson: true });
    if (!urlResult.valid) {
      setPageHeaders(res);
      return res.status(urlResult.code).send(renderErrorPage(urlResult.code, urlResult.message));
    }

    let rawJson;
    try {
      const fetched = await fetchMarkdown(urlResult.url);
      rawJson = fetched.content;
    } catch (e) {
      setPageHeaders(res);
      return res.status(e.code || 502).send(renderErrorPage(e.code || 502, e.message));
    }

    configResult = fromJson(rawJson, req.query);
  } else {
    // ── Direct-params mode ─────────────────────────────────────────────────
    configResult = fromQuery(req.query);
  }

  if (configResult.error) {
    setPageHeaders(res);
    return res
      .status(configResult.error.code)
      .send(renderErrorPage(configResult.error.code, configResult.error.message));
  }

  // Hand off to the pipeline. It returns { html, status, headers }.
  const result = await run(configResult.config);

  setPageHeaders(res, result.headers);
  res.status(result.status).send(result.html);
});

// ── GET /health ───────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({
    status:       'ok',
    version:      '3.0.0',
    uptime:       process.uptime().toFixed(2) + 's',
    themes:       getThemeMeta(),
    allowedHosts: listAllowedHosts(),
  });
});

// ── GET /cache-stats ──────────────────────────────────────────────────────────
router.get('/cache-stats', (_req, res) => {
  res.json(stats());
});

// ── GET /test ─────────────────────────────────────────────────────────────────
router.get('/test', async (req, res) => {
  const fs = require('fs');
  const path = require('path');
  
  try {
    // Read test.md file from project root
    const testMdPath = path.join(__dirname, '..', 'test.md');
    let testMarkdown;
    
    try {
      testMarkdown = fs.readFileSync(testMdPath, 'utf8');
    } catch (readError) {
      // If test.md doesn't exist, fall back to a comprehensive test document
      testMarkdown = `# Comprehensive Test Document

This document tests all supported HTML elements and attributes in the md-renderer.

## 1. Inline Styles with Client-Side Injection
<p style="color: red; font-size: 18px; font-weight: bold;">This paragraph should have red text, larger font size, and bold weight.</p>

## 2. Table Elements with All Attributes
<table style="border-collapse: collapse; width: 100%; background-color: #f5f5f5;">
  <caption style="font-weight: bold; font-size: 16px;">Employee Information Table</caption>
  <thead style="background-color: #333; color: white;">
    <tr>
      <th align="left" scope="col">Name</th>
      <th align="center" scope="col">Department</th>
      <th align="right" scope="col">Salary</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td colspan="2" rowspan="1" style="font-weight: bold;">John Smith</td>
      <td style="text-align: right;">$75,000</td>
    </tr>
  </tbody>
  <tfoot style="font-weight: bold;">
    <tr>
      <td colspan="3" style="text-align: right;">Total: $143,000</td>
    </tr>
  </tfoot>
</table>

## 3. Links with All Attributes
<a href="https://example.com" title="Example Website" target="_blank" rel="noopener noreferrer" id="example-link" style="color: green; text-decoration: none;">External Link (opens in new tab)</a>

## 4. Images with All Attributes
<img src="https://via.placeholder.com/300x200" alt="Placeholder Image 300x200" title="This is a placeholder image" width="300" height="200" loading="lazy" class="responsive-image" style="border: 3px solid #ccc; border-radius: 8px;">

## 5. Form Elements (Task Lists)
<input type="checkbox" checked="true" disabled="false" class="task-checkbox" id="task1" style="margin-right: 10px;">
<label for="task1" class="task-label" style="color: #333;">✅ Completed task (enabled)</label>

## 6. Details/Summary (Collapsible Content)
<details class="collapsible-section" open="false" data-user-style="{\"background\":\"#f9f9f9\",\"border\":\"1px solid #ddd\",\"padding\":\"15px\",\"borderRadius\":\"5px\"}">
  <summary class="summary-header" data-user-style="{\"fontWeight\":\"bold\",\"cursor\":\"pointer\",\"color\":\"#2c3e50\"}">📋 Click to expand: Configuration Options</summary>
  <div style="margin-top: 15px;">
    <p>This content is hidden by default and can be expanded/collapsed.</p>
  </div>
</details>

## 7. Lists with Styling
<ul style="list-style-type: square; background-color: #f0f8ff; padding: 15px;">
  <li data-user-style="{\"color\":\"blue\",\"fontWeight\":\"bold\"}">🔵 Important item with blue color</li>
  <li>⚪ Default styled item</li>
</ul>

## 8. Blockquote with Custom Styling
<blockquote data-user-style="{\"borderLeft\":\"4px solid #3498db\",\"paddingLeft\":\"20px\",\"fontStyle\":\"italic\",\"backgroundColor\":\"#ecf0f1\",\"padding\":\"15px\",\"borderRadius\":\"0 5px 5px 0\"}">
  "This is a beautifully styled blockquote that demonstrates all the styling capabilities of our markdown renderer."
</blockquote>

## 9. Figure with Caption
<figure class="image-container" data-user-style="{\"textAlign\":\"center\",\"margin\":\"20px 0\",\"padding\":\"15px\",\"backgroundColor\":\"#fafafa\",\"borderRadius\":\"8px\"}">
  <img src="https://via.placeholder.com/400x250" alt="Sample Figure Image" width="400" height="250" style="border-radius: 5px;">
  <figcaption class="caption" data-user-style="{\"fontStyle\":\"italic\",\"color\":\"#666\",\"marginTop\":\"10px\",\"fontSize\":\"14px\"}">
    Figure 1: A sample image demonstrating figure and figcaption elements with custom styling
  </figcaption>
</figure>

## 10. Inline Text Elements
This paragraph contains various <strong data-user-style="{\"color\":\"#e74c3c\"}">strong text</strong>, 
<em data-user-style="{\"color\":\"#27ae60\"}">emphasized text</em>, 
<u data-user-style="{\"color\":\"#3498db\",\"textDecoration\":\"underline\"}">underlined text</u>, 
and <mark data-user-style="{\"backgroundColor\":\"#f39c12\",\"color\":\"white\",\"padding\":\"2px 4px\",\"borderRadius\":\"3px\"}">highlighted text</mark>.

## 11. Code Blocks with Syntax Highlighting
\`\`\`javascript
// JavaScript code block with syntax highlighting
function renderMarkdown(content, options = {}) {
  const { mode = 'server', theme = 'github' } = options;
  
  // Process the markdown content
  const html = md.render(content);
  
  // Apply sanitization for security
  const sanitized = sanitize(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRS
  });
  
  return sanitized;
}
\`\`\`

## 12. Script and Event Handler Test (Should be Sanitized)
<script>alert('This script should be completely removed');</script>
<div onclick="alert('This onclick should be removed')" style="color: red;">This div has an onclick event (should be sanitized)</div>
<a href="javascript:alert('XSS')" style="color: blue;">This link has javascript: protocol (should be sanitized)</a>

---

## Summary
This document tests all supported HTML elements and attributes while ensuring security through sanitization.`;
    }
    
    const testConfig = {
      md: testMarkdown,
      mdUrl: null, // Use local content instead of remote URL
      theme: req.query.theme || 'github',
      title: 'Test Document - md-renderer',
      'inject-head': req.query['inject-head'] || '<style>body { margin: 20px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }</style>'
    };

    // Hand off to the pipeline. It returns { html, status, headers }.
    const result = await run(testConfig);
    
    setPageHeaders(res, result.headers);
    res.status(result.status).send(result.html);
    
  } catch (error) {
    setPageHeaders(res);
    res.status(error.code || 500).send(renderErrorPage(error.code || 500, error.message));
  }
});

module.exports = router;