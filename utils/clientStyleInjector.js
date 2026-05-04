/**
 * utils/clientStyleInjector.js
 *
 * Client-side inline style injection for user-provided styles.
 * Similar to themeEngine.js but for individual element styles.
 * 
 * This allows users to provide custom inline styles that are applied
 * client-side rather than being embedded in the HTML, providing better
 * security and flexibility.
 */

'use strict';

/**
 * Inject client-side styles for elements with data-user-style attribute
 * This function should be called after the HTML is rendered to the page.
 * 
 * @param {string} containerSelector - CSS selector for the container to process
 */
function injectClientStyles(containerSelector = '.rendered-content') {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  // Find all elements with data-user-style attribute
  const elements = container.querySelectorAll('[data-user-style]');
  
  elements.forEach(element => {
    const styleData = element.getAttribute('data-user-style');
    if (!styleData) return;

    try {
      // Parse the JSON style data
      const styles = JSON.parse(styleData);
      
      // Apply styles safely
      Object.entries(styles).forEach(([property, value]) => {
        // Validate property name (allow only safe CSS properties)
        if (isSafeCssProperty(property)) {
          element.style[property] = value;
        }
      });
      
      // Remove the data attribute after applying styles
      element.removeAttribute('data-user-style');
    } catch (e) {
      console.warn('Invalid user style data:', e);
      element.removeAttribute('data-user-style');
    }
  });
}

/**
 * Check if a CSS property is safe to apply
 * This matches the server-side SAFE_CSS_PROPS list
 */
function isSafeCssProperty(property) {
  const safeProps = new Set([
    // Layout
    'height','width','maxHeight','maxWidth','minHeight','minWidth',
    'margin','marginTop','marginBottom','marginLeft','marginRight',
    'padding','paddingTop','paddingBottom','paddingLeft','paddingRight',
    'display','position','top','bottom','left','right','zIndex',
    'float','clear','overflow','overflowX','overflowY',
    'verticalAlign','textAlign','alignItems','justifyContent',
    'flexDirection','flexWrap','flexGrow','flexShrink','flexBasis',
    'gridTemplateColumns','gridTemplateRows','gridGap','gridColumn','gridRow',
    
    // Typography
    'font','fontFamily','fontSize','fontWeight','fontStyle','fontVariant',
    'lineHeight','letterSpacing','wordSpacing','textDecoration','textTransform',
    'color','background','backgroundColor','backgroundImage','backgroundSize','backgroundPosition',
    'border','borderColor','borderWidth','borderStyle','borderRadius',
    'borderTop','borderRight','borderBottom','borderLeft',
    'borderTopColor','borderRightColor','borderBottomColor','borderLeftColor',
    'borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth',
    'borderTopStyle','borderRightStyle','borderBottomStyle','borderLeftStyle',
    'borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius',
    
    // Transform & Animation (safe subset)
    'transform','transformOrigin','opacity','visibility',
    'transition','transitionProperty','transitionDuration','transitionTimingFunction','transitionDelay',
  ]);
  
  return safeProps.has(property);
}

/**
 * Convert server-side style string to client-side data attribute
 * This prepares inline styles for client-side injection
 * 
 * @param {string} styleString - CSS style string (e.g., "color: red; font-size: 16px;")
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
      
      if (isSafeCssProperty(jsProperty)) {
        styles[jsProperty] = value;
      }
    }
  });
  
  return Object.keys(styles).length > 0 ? JSON.stringify(styles) : '';
}

/**
 * Auto-inject styles when DOM is ready
 */
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => injectClientStyles());
  } else {
    // DOM is already ready
    injectClientStyles();
  }
}

module.exports = {
  injectClientStyles,
  convertStyleToClientData,
  isSafeCssProperty
};