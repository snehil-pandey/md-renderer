# Comprehensive Test Document

This document tests all supported HTML elements, markdown types, and their implementations in the md-renderer.

## 📋 How Markdown Processing Works

The md-renderer supports multiple markdown flavors and processing modes:

### 🔄 Processing Modes

- **Server Mode**: Markdown is processed on the server and sent as HTML
- **Client Mode**: Raw markdown is sent to the browser and processed there (better for heavy documents)
- **Hybrid Mode**: Combines both approaches for optimal performance

### 🎨 Theme System

- Themes are stored as JSON files in the `/themes` directory
- Each theme contains CSS, decorative SVGs (doodles), and rendering preferences
- Users can contribute themes by creating new JSON files

### 🔒 Security Features

- All HTML is sanitized to prevent XSS attacks
- `style` attributes are converted to `data-user-style` for client-side injection
- Script tags and event handlers are completely removed
- Only whitelisted HTML tags and attributes are allowed

---

## 📝 Markdown Types and Examples

### 1. Standard Markdown (GitHub Flavored)

**Bold text** and _italic text_ and ~~strikethrough~~

### 2. Extended Markdown Features

#### Task Lists

- [x] Completed task
- [ ] Incomplete task
- [x] Another completed task

#### Tables

| Feature    | Supported | Notes                  |
| ---------- | --------- | ---------------------- |
| Tables     | ✅        | GitHub flavored        |
| Task lists | ✅        | Interactive checkboxes |
| Footnotes  | ✅        | Automatic numbering    |

#### Footnotes

Here's a sentence with a footnote[^1].

[^1]: This is the footnote content.

#### Definition Lists

Term 1
: Definition of term 1

Term 2
: Definition of term 2

#### Automatic Links

https://github.com/md-renderer/md-renderer

---

## 🎨 Inline Styles with Client-Side Injection

<!-- These styles will be converted to data-user-style for client-side injection -->
<p style="color: red; font-size: 18px; font-weight: bold;">This paragraph should have red text, larger font size, and bold weight.</p>

<div style="background-color: yellow; padding: 15px; border: 2px solid orange; margin: 10px;">This div has yellow background, padding, border, and margin.</div>

<h2 style="color: blue; text-align: center; font-family: Arial;">This H2 heading is blue, centered, and uses Arial font</h2>

## 2. Table Elements with All Attributes

<table style="border-collapse: collapse; width: 100%; background-color: #f5f5f5;">
  <caption style="font-weight: bold; font-size: 16px;">Employee Information Table</caption>
  <colgroup>
    <col style="width: 40%; background-color: #e0e0e0;">
    <col style="width: 30%;">
    <col style="width: 30%;">
  </colgroup>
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
    <tr>
      <td>Jane Doe</td>
      <td style="text-align: center;">Marketing</td>
      <td style="text-align: right;">$68,000</td>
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

<a href="#table-section" title="Jump to table section" name="top-link" style="color: purple;">Internal Anchor Link</a>

## 4. Images with All Attributes

<img src="https://via.placeholder.com/300x200" alt="Placeholder Image 300x200" title="This is a placeholder image" width="300" height="200" loading="lazy" class="responsive-image" style="border: 3px solid #ccc; border-radius: 8px;">

<img src="https://via.placeholder.com/150" alt="Small placeholder" width="150" height="150" loading="eager" class="thumbnail" style="float: right; margin-left: 20px;">

## 5. Form Elements (Task Lists)

<input type="checkbox" checked="true" disabled="false" class="task-checkbox" id="task1" style="margin-right: 10px;">
<label for="task1" class="task-label" style="color: #333;">✅ Completed task (enabled)</label>

<input type="checkbox" checked="false" disabled="true" class="task-checkbox" id="task2" style="margin-right: 10px;">
<label for="task2" class="task-label" style="color: #999;">❌ Incomplete task (disabled)</label>

<input type="checkbox" checked="true" disabled="true" class="task-checkbox" id="task3" style="margin-right: 10px;">
<label for="task3" class="task-label" style="color: #666;">✅ Completed task (disabled)</label>

## 6. Details/Summary (Collapsible Content)

<details class="collapsible-section" open="false" data-user-style="{\"background\":\"#f9f9f9\",\"border\":\"1px solid #ddd\",\"padding\":\"15px\",\"borderRadius\":\"5px\"}">
  <summary class="summary-header" data-user-style="{\"fontWeight\":\"bold\",\"cursor\":\"pointer\",\"color\":\"#2c3e50\"}">📋 Click to expand: Configuration Options</summary>
  <div style="margin-top: 15px;">
    <p>This content is hidden by default and can be expanded/collapsed.</p>
    <ul>
      <li>Option 1: Server-side rendering</li>
      <li>Option 2: Client-side rendering</li>
      <li>Option 3: Hybrid mode</li>
    </ul>
  </div>
</details>

## 7. Lists with Styling

### Unordered List with Custom Styling

<ul style="list-style-type: square; background-color: #f0f8ff; padding: 15px;">
  <li data-user-style="{\"color\":\"blue\",\"fontWeight\":\"bold\"}">🔵 Important item with blue color</li>
  <li data-user-style="{\"color\":\"green\"}">🟢 Regular item with green color</li>
  <li>⚪ Default styled item</li>
  <li data-user-style="{\"color\":\"red\",\"textDecoration\":\"underline\"}">🔴 Critical item with red color and underline</li>
</ul>

### Ordered List with Custom Styling

<ol style="list-style-type: decimal-leading-zero; background-color: #fff8dc; padding: 15px;">
  <li data-user-style="{\"fontWeight\":\"bold\",\"color\":\"#8b4513\"}">🥇 First priority item</li>
  <li data-user-style="{\"color\":\"#a0522d\"}">🥈 Second priority item</li>
  <li>🥉 Default priority item</li>
  <li data-user-style="{\"fontStyle\":\"italic\",\"color\":\"#d2691e\"}">📋 Low priority item</li>
</ol>

### Definition Lists

<dl style="background-color: #f5f5f5; padding: 15px;">
  <dt data-user-style="{\"fontWeight\":\"bold\",\"color\":\"#2e8b57\"}">HTML</dt>
  <dd data-user-style="{\"color\":\"#555\"}">HyperText Markup Language - the standard markup language for web pages</dd>
  
  <dt data-user-style="{\"fontWeight\":\"bold\",\"color\":\"#2e8b57\"}">CSS</dt>
  <dd data-user-style="{\"color\":\"#555\"}">Cascading Style Sheets - used for describing the presentation of a document</dd>
  
  <dt data-user-style="{\"fontWeight\":\"bold\",\"color\":\"#2e8b57\"}">JavaScript</dt>
  <dd data-user-style="{\"color\":\"#555\"}">A programming language that enables interactive web pages</dd>
</dl>

## 8. Blockquote with Custom Styling

<blockquote data-user-style="{\"borderLeft\":\"4px solid #3498db\",\"paddingLeft\":\"20px\",\"marginLeft\":\"0\",\"fontStyle\":\"italic\",\"backgroundColor\":\"#ecf0f1\",\"padding\":\"15px\",\"borderRadius\":\"0 5px 5px 0\"}">
  "This is a beautifully styled blockquote that demonstrates all the styling capabilities of our markdown renderer. Notice the blue left border, background color, and italic text."
  <footer style="text-align: right; margin-top: 10px; color: #7f8c8d;">— Test Document Author</footer>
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
<b data-user-style="{\"color\":\"#c0392b\"}">bold text</b>,
<em data-user-style="{\"color\":\"#27ae60\"}">emphasized text</em>,
<i data-user-style="{\"color\":\"#229954\"}">italic text</i>,
<u data-user-style="{\"color\":\"#3498db\",\"textDecoration\":\"underline\"}">underlined text</u>,
<s data-user-style="{\"color\":\"#95a5a6\"}">strikethrough text</s>,
<del data-user-style="{\"color\":\"#7f8c8d\"}">deleted text</del>,
<ins data-user-style="{\"color\":\"#16a085\",\"textDecoration\":\"underline\"}">inserted text</ins>,
and <mark data-user-style="{\"backgroundColor\":\"#f39c12\",\"color\":\"white\",\"padding\":\"2px 4px\",\"borderRadius\":\"3px\"}">highlighted text</mark>.

We also have <sub data-user-style="{\"color\":\"#8e44ad\"}">subscript text</sub> and
<sup data-user-style="{\"color\":\"#9b59b6\"}">superscript text</sup>,
<small data-user-style="{\"color\":\"#7f8c8d\",\"fontSize\":\"12px\"}">small text</small>,
<abbr title="HyperText Markup Language" data-user-style="{\"color\":\"#34495e\",\"borderBottom\":\"1px dotted #34495e\"}">HTML</abbr>,
<cite data-user-style="{\"color\":\"#2980b9\",\"fontStyle\":\"italic\"}">citation text</cite>,
<q data-user-style="{\"color\":\"#27ae60\",\"quotes\":\"\"\\\"\"\"\"}">quoted text</q>,
<dfn data-user-style="{\"color\":\"#8e44ad\",\"fontStyle\":\"italic\"}">definition text</dfn>,
<var data-user-style="{\"color\":\"#e67e22\",\"fontStyle\":\"italic\"}">variable text</var>,
<samp data-user-style="{\"color\":\"#d35400\",\"fontFamily\":\"monospace\"}">sample output text</samp>,
and <kbd data-user-style="{\"color\":\"#2c3e50\",\"backgroundColor\":\"#ecf0f1\",\"padding\":\"2px 6px\",\"borderRadius\":\"3px\",\"fontFamily\":\"monospace\"}">keyboard input text</kbd>.

## 11. Code Blocks with Syntax Highlighting

```javascript
// JavaScript code block with syntax highlighting
function renderMarkdown(content, options = {}) {
  const { mode = "server", theme = "github" } = options;

  // Process the markdown content
  const html = md.render(content);

  // Apply sanitization for security
  const sanitized = sanitize(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRS,
  });

  return sanitized;
}

console.log("Markdown rendering complete!");
```

```css
/* CSS code block */
.markdown-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.markdown-container h1 {
  color: #2c3e50;
  border-bottom: 2px solid #3498db;
  padding-bottom: 10px;
}
```

```html
<!-- HTML code block -->
<div class="test-container">
  <h1>HTML Test</h1>
  <p>This is a <strong>test</strong> paragraph.</p>
</div>
```

## 12. Horizontal Rule with Styling

<hr style="border: none; height: 3px; background: linear-gradient(to right, #3498db, #2ecc71, #e74c3c);">

## 13. Line Break and Word Break

This is a very long word that might need a break: <wbr>supercalifragilisticexpialidocious

## 14. Structural Elements

<section class="content-section" data-user-style="{\"backgroundColor\":\"#f8f9fa\",\"padding\":\"20px\",\"borderRadius\":\"8px\",\"margin\":\"15px 0\"}">
  <header class="section-header" data-user-style="{\"borderBottom\":\"2px solid #3498db\",\"paddingBottom\":\"10px\",\"marginBottom\":\"15px\"}">
    <h3>Section Header</h3>
  </header>
  <main class="section-content">
    <p>This is the main content of the section.</p>
  </main>
  <footer class="section-footer" data-user-style="{\"borderTop\":\"1px solid #ddd\",\"paddingTop\":\"10px\",\"marginTop\":\"15px\",\"fontSize\":\"12px\",\"color\":\"#666\"}">
    <p>Section footer with metadata</p>
  </footer>
</section>

<article class="blog-post" data-user-style="{\"backgroundColor\":\"#ffffff\",\"border\":\"1px solid #e1e8ed\",\"borderRadius\":\"8px\",\"padding\":\"20px\",\"margin\":\"15px 0\"}">
  <header class="post-header">
    <h4>Article Title</h4>
    <time datetime="2024-01-01">January 1, 2024</time>
  </header>
  <p>This is article content with various formatting options.</p>
</article>

<aside class="sidebar" data-user-style="{\"backgroundColor\":\"#fff3cd\",\"border\":\"1px solid #ffeaa7\",\"borderRadius\":\"5px\",\"padding\":\"15px\",\"margin\":\"10px 0\"}">
  <h5>Related Information</h5>
  <p>This is sidebar content that provides additional context.</p>
</aside>

<nav class="navigation" data-user-style="{\"backgroundColor\":\"#e3f2fd\",\"padding\":\"10px\",\"borderRadius\":\"5px\"}">
  <a href="#top" style="margin-right: 15px;">Top</a>
  <a href="#table-section" style="margin-right: 15px;">Tables</a>
  <a href="#forms-section" style="margin-right: 15px;">Forms</a>
  <a href="#lists-section">Lists</a>
</nav>

## 15. Script and Event Handler Test (Should be Sanitized)

<!-- These should be completely removed by the sanitizer -->
<script>alert('This script should be completely removed');</script>
<div onclick="alert('This onclick should be removed')" style="color: red;">This div has an onclick event (should be sanitized)</div>
<a href="javascript:alert('XSS')" style="color: blue;">This link has javascript: protocol (should be sanitized)</a>
<img src="x" onerror="alert('XSS')" alt="This should be sanitized">

## 16. Media Elements

<picture class="responsive-image" data-user-style="{\"display\":\"block\",\"textAlign\":\"center\",\"margin\":\"20px 0\"}">

  <source srcset="https://via.placeholder.com/600x400" media="(min-width: 600px)">
  <source srcset="https://via.placeholder.com/300x200" media="(min-width: 300px)">
  <img src="https://via.placeholder.com/150x100" alt="Responsive placeholder image" style="max-width: 100%; height: auto;">
</picture>

---

## Summary of Tested Features

This comprehensive test document validates the following md-renderer capabilities:

1. **Inline Style Conversion**: All `style` attributes are converted to `data-user-style` for client-side injection
2. **HTML Attribute Preservation**: All allowed HTML attributes (align, scope, colspan, rowspan, etc.) are maintained
3. **Security Sanitization**: Script tags, event handlers, and dangerous protocols are removed
4. **Client-Side Rendering**: Heavy elements can be rendered client-side with proper style injection
5. **Table Structure**: Complete table support with thead, tbody, tfoot, caption, colgroup, and col elements
6. **Form Elements**: Input and label elements for task lists with proper attribute support
7. **Media Elements**: Images, figures, and picture elements with all attributes
8. **Interactive Elements**: Details/summary for collapsible content
9. **Text Formatting**: All inline text elements with styling support
10. **Structural Elements**: Section, article, header, footer, main, nav, aside with styling
11. **List Varieties**: Ordered, unordered, and definition lists with custom styling
12. **Code Highlighting**: Syntax highlighting for multiple languages
13. **Mermaid Diagrams**: Flowcharts, sequence diagrams, class diagrams, and more

---

## 📊 Mermaid Diagram Examples

### Flowchart Example

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> E[Fix Issues]
    E --> B
    C --> F[Deploy]
```

### Sequence Diagram Example

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Database

    User->>API: Request data
    API->>Database: Query data
    Database-->>API: Return results
    API-->>User: Send response
```

### Class Diagram Example

```mermaid
classDiagram
    class ThemeEngine {
        +getTheme(name)
        +listThemes()
        +getThemeMeta()
    }
    class Theme {
        +label
        +description
        +css
        +doodle
    }
    ThemeEngine --> Theme : manages
```

### State Diagram Example

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Ready
    Ready --> Processing
    Processing --> Ready
    Processing --> Error
    Error --> Loading
    Ready --> [*]
```

### Gantt Chart Example

```mermaid
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Design           :done,    des1, 2024-01-01,2024-01-15
    Requirements     :active,  req1, 2024-01-10, 30d
    section Development
    Backend          :         back, 2024-02-01, 60d
    Frontend         :         front, 2024-02-15, 45d
    section Testing
    Unit Tests       :         unit, 2024-03-15, 20d
    Integration      :         int, 2024-04-01, 15d
```

---

## Summary of Tested Features

This comprehensive test document validates the following md-renderer capabilities:

1. **Inline Style Conversion**: All `style` attributes are converted to `data-user-style` for client-side injection
2. **HTML Attribute Preservation**: All allowed HTML attributes (align, scope, colspan, rowspan, etc.) are maintained
3. **Security Sanitization**: Script tags, event handlers, and dangerous protocols are removed
4. **Client-Side Rendering**: Heavy elements can be rendered client-side with proper style injection
5. **Table Structure**: Complete table support with thead, tbody, tfoot, caption, colgroup, and col elements
6. **Form Elements**: Input and label elements for task lists with proper attribute support
7. **Media Elements**: Images, figures, and picture elements with all attributes
8. **Interactive Elements**: Details/summary for collapsible content
9. **Text Formatting**: All inline text elements with styling support
10. **Structural Elements**: Section, article, header, footer, main, nav, aside with styling
11. **List Varieties**: Ordered, unordered, and definition lists with custom styling
12. **Code Highlighting**: Syntax highlighting for multiple languages
13. **Mermaid Diagrams**: Flowcharts, sequence diagrams, class diagrams, state diagrams, and Gantt charts

All elements maintain proper alignment, spacing, and styling while ensuring security through sanitization.
