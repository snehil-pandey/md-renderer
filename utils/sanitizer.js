/**
 * utils/sanitizer.js
 *
 * Post-render HTML sanitisation layer.
 *
 * Defence-in-depth:
 *   markdown-it already escapes raw HTML (html:false), but plugins
 *   (emoji, footnotes, KaTeX, containers) generate trusted HTML that
 *   needs to survive the sanitiser. This allowlist is tuned so that
 *   all plugin output passes through intact while genuine XSS vectors
 *   (script, event handlers, dangerous schemes) are stripped.
 *
 * KaTeX note:
 *   KaTeX renders math to <span> elements with inline `style` attributes
 *   for sizing and positioning. We allow `style` on spans but NOT on
 *   arbitrary elements, and we validate it below. The alternative —
 *   stripping style — would break all math rendering.
 *
 * User inline styles:
 *   Simple HTML tags (p, div, h1-h6, etc.) can now have inline styles
 *   which are converted to data-user-style attributes for client-side
 *   injection. This provides better security while allowing user customization.
 */

'use strict';

const sanitizeHtml = require('sanitize-html');

/**
 * Convert CSS style string to JSON data for client-side injection
 * @param {string} styleString - CSS style string
 * @returns {string} JSON string for data-user-style attribute
 */
function convertStyleToClientData(styleString) {
  if (!styleString) return '';
  
  const styles = {};
  const declarations = styleString.split(';').map(s => s.trim()).filter(Boolean);
  
  declarations.forEach(decl => {
    const [property, ...valueParts] = decl.split(':');
    if (property && valueParts.length > 0) {
      const prop = property.trim().toLowerCase();
      const value = valueParts.join(':').trim();
      
      // Convert kebab-case to camelCase for JavaScript
      const jsProperty = prop.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
      
      // Only include safe properties
      if (SAFE_CSS_PROPS.has(prop)) {
        styles[jsProperty] = value;
      }
    }
  });
  
  return Object.keys(styles).length > 0 ? JSON.stringify(styles) : '';
}

const ALLOWED_TAGS = [
  // Structure
  'div','span','section','article','header','footer','main','nav','aside',
  // Headings
  'h1','h2','h3','h4','h5','h6',
  // Text
  'p','br','hr','wbr',
  // Inline
  'strong','b','em','i','u','s','del','ins','mark',
  'sub','sup','small','abbr','cite','q','dfn','var','samp','kbd',
  // Lists
  'ul','ol','li','dl','dt','dd',
  // Quote / code
  'blockquote','pre','code',
  // Tables
  'table','thead','tbody','tfoot','tr','th','td','caption','colgroup','col',
  // Media
  'a','img','figure','figcaption','picture','source',
  // Forms (checkboxes only for task lists)
  'input','label',
  // Highlight.js + KaTeX use spans heavily
  // Footnotes use <section class="footnotes"> and <hr class="footnotes-sep">
  // Containers use <div class="custom-container ...">
  // Emoji are plain Unicode text / <img> — already covered
  // Math: KaTeX uses nested spans with style — covered by span rule
  // Details/summary for collapsible containers
  'details','summary',
];

const ALLOWED_ATTRS = {
  // Headings with data-user-style support for client-side injection
  h1:['id','data-user-style'], h2:['id','data-user-style'], h3:['id','data-user-style'], h4:['id','data-user-style'], h5:['id','data-user-style'], h6:['id','data-user-style'],
  // Basic text blocks with data-user-style support
  p: ['data-user-style'],
  div: ['class','id','data-info','data-user-style'],
  // Inline elements with style support (KaTeX needs style attribute)
  span:    ['class','id','style'],   // style needed for KaTeX layout + user styles
  strong: ['data-user-style'],
  b: ['data-user-style'],
  em: ['data-user-style'],
  i: ['data-user-style'],
  u: ['data-user-style'],
  s: ['data-user-style'],
  del: ['data-user-style'],
  ins: ['data-user-style'],
  mark: ['data-user-style'],
  sub: ['data-user-style'],
  sup: ['data-user-style'],
  small: ['data-user-style'],
  // Anchors
  a: ['href','title','name','target','rel','id'],
  img: ['src','alt','title','width','height','loading','class'],
  // Tables
  th: ['align','scope','colspan','rowspan'],
  td: ['align','colspan','rowspan'],
  col: ['span','width'],
  colgroup: ['span'],
  // Code highlighting
  code: ['class'],
  pre:  ['class'],
  // Containers, emoji wrappers, KaTeX, footnotes all use div/span with class
  section: ['class','id','style'],
  article: ['class','id','style'],
  header: ['class','id','style'],
  footer: ['class','id','style'],
  main: ['class','id','style'],
  nav: ['class','id','style'],
  aside: ['class','id','style'],
  // Lists
  ul: ['style'],
  ol: ['style'],
  li: ['data-user-style'],
  dl: ['data-user-style'],
  dt: ['data-user-style'],
  dd: ['data-user-style'],
  // Quote / code
  blockquote: ['data-user-style'],
  // Task lists
  input: ['type','checked','disabled','class','id'],
  label: ['for','class'],
  // Details
  details: ['class','open','data-user-style'],
  summary: ['class','data-user-style'],
  // Generic
  abbr: ['title'],
  figure: ['class','data-user-style'],
  figcaption: ['class','data-user-style'],
  table: ['data-user-style'],
  thead: ['data-user-style'],
  tbody: ['data-user-style'],
  tfoot: ['data-user-style'],
  tr: ['data-user-style'],
  caption: ['data-user-style'],
};

// CSS properties allowed for user styling — expanded beyond KaTeX-only
const SAFE_CSS_PROPS = new Set([
  // Layout
  'height','width','max-height','max-width','min-height','min-width',
  'margin','margin-top','margin-bottom','margin-left','margin-right',
  'padding','padding-top','padding-bottom','padding-left','padding-right',
  'display','position','top','bottom','left','right','z-index',
  'float','clear','overflow','overflow-x','overflow-y',
  'vertical-align','text-align','align-items','justify-content',
  'flex-direction','flex-wrap','flex-grow','flex-shrink','flex-basis',
  'grid-template-columns','grid-template-rows','grid-gap','grid-column','grid-row',
  
  // Typography
  'font','font-family','font-size','font-weight','font-style','font-variant',
  'line-height','letter-spacing','word-spacing','text-decoration','text-transform',
  'color','background','background-color','background-image','background-size','background-position',
  'border','border-color','border-width','border-style','border-radius',
  'border-top','border-right','border-bottom','border-left',
  'border-top-color','border-right-color','border-bottom-color','border-left-color',
  'border-top-width','border-right-width','border-bottom-width','border-left-width',
  'border-top-style','border-right-style','border-bottom-style','border-left-style',
  'border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius',
  
  // Transform & Animation (safe subset)
  'transform','transform-origin','opacity','visibility',
  'transition','transition-property','transition-duration','transition-timing-function','transition-delay',
  
  // KaTeX-specific (preserved for math rendering)
  'margin-right','margin-left','padding-right','padding-left',
]);

function filterSafeStyle(styleValue) {
  if (!styleValue) return undefined;
  const parts = styleValue.split(';').map(s => s.trim()).filter(Boolean);
  const safe = parts.filter(decl => {
    const prop = decl.split(':')[0].trim().toLowerCase();
    return SAFE_CSS_PROPS.has(prop);
  });
  return safe.length ? safe.join(';') + ';' : undefined;
}

const SANITIZE_OPTIONS = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: ALLOWED_ATTRS,
  allowedSchemes: ['https','http','mailto'],
  allowedSchemesAppliedToAttributes: ['href','src','action'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',

  // Strip on* attributes and filter style attributes to safe properties
  // Convert user styles to data-user-style for client-side injection
  exclusiveFilter: (frame) => {
    // Remove on* attributes (event handlers) - style processing is handled in transformTags
    if (frame.attribs) {
      for (const attr of Object.keys(frame.attribs)) {
        if (/^on/i.test(attr)) delete frame.attribs[attr];
      }
    }
    return false;
  },

  transformTags: {
    // Helper function to process style attributes for simple HTML elements
    '*': (tagName, attribs) => {
      if (attribs.style) {
        const filtered = filterSafeStyle(attribs.style);
        
        if (filtered) {
          // For simple HTML elements, convert to data-user-style for client-side injection
          // For KaTeX spans, keep the style attribute (they need it for math rendering)
          const isSimpleElement = ['p','div','h1','h2','h3','h4','h5','h6','strong','b','em','i','u','s','del','ins','mark','sub','sup','small','ul','ol','li','blockquote','section','article','header','footer','main','nav','aside','details','summary','figure','figcaption','table','thead','tbody','tfoot','tr','caption'].includes(tagName);
          
          if (isSimpleElement) {
            // Convert to data-user-style for client-side injection
            const clientData = convertStyleToClientData(filtered);
            const newAttribs = { ...attribs };
            delete newAttribs.style;
            if (clientData) {
              newAttribs['data-user-style'] = clientData;
            }
            return {
              tagName,
              attribs: newAttribs,
            };
          } else {
            // Keep style attribute for KaTeX and other elements that need it
            return {
              tagName,
              attribs: {
                ...attribs,
                style: filtered,
              },
            };
          }
        } else {
          // Remove unsafe style
          const newAttribs = { ...attribs };
          delete newAttribs.style;
          return {
            tagName,
            attribs: newAttribs,
          };
        }
      }
      
      // Remove on* attributes (event handlers)
      const cleanAttribs = { ...attribs };
      for (const attr of Object.keys(cleanAttribs)) {
        if (/^on/i.test(attr)) delete cleanAttribs[attr];
      }
      
      return {
        tagName,
        attribs: cleanAttribs,
      };
    },
    a: (tagName, attribs) => {
      const href = (attribs.href || '').trim();
      const safe = href.startsWith('https://') || href.startsWith('http://')
                || href.startsWith('mailto:') || href.startsWith('#');
      return {
        tagName,
        attribs: {
          ...attribs,
          href: safe ? href : '#',
          ...(href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' }),
        },
      };
    },
    input: (_t, attribs) => {
      if (attribs.type !== 'checkbox') return false;
      return {
        tagName: 'input',
        attribs: {
          type: 'checkbox',
          ...(attribs.checked !== undefined ? { checked: '' } : {}),
          disabled: '',
          class: attribs.class || '',
        },
      };
    },
  },
};

function sanitize(html) {
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

module.exports = { sanitize, convertStyleToClientData };