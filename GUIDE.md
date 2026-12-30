# md-renderer

Turn a link to a Markdown file into a clean page you can read, share or put on your own website. It is free, needs no account, and there is nothing to install.

## How to use it

1. **Find your file** online, for example a README on GitHub.
2. **Copy its link.** The normal GitHub file link works, and so does the *Raw* link.
3. **Paste it in the box on the home page** and press **Read it**. Change the theme from the bar at the bottom.
4. **Share the address** from your browser. Anyone who opens it sees the same page.

[Try an example]({{ORIGIN}}/?md=https%3A%2F%2Fraw.githubusercontent.com%2Fsnehil-pandey%2Fmd-renderer%2Fmain%2FREADME.md&theme=sepia)

## Where can my file be?

| Site | What to copy |
|---|---|
| GitHub | The file page link or the *Raw* button link |
| GitHub Gist | The *Raw* button link |
| GitLab, Bitbucket, Codeberg and others | The raw file link |

The file must be public, end in `.md`, `.markdown` or `.mdx` (or be a raw paste), and be under 1 MB. Some sites block other websites from reading their files. If a link fails, put the file on GitHub.

You can also open a file from your computer or paste text on the home page. Nothing is uploaded.

## Put it on your website

Open your file, press **Embed**, and paste the copied code into your page. Embedding needs `embed=true`:

```html
<iframe id="doc" src="{{ORIGIN}}/?url=YOUR_FILE_LINK&embed=true"
        style="width:100%;height:600px;border:0" title="Document"></iframe>
```

To make the frame grow with the document, add this to your page:

```html
<script>
addEventListener('message', (e) => {
  const frame = document.getElementById('doc');
  if (e.source === frame.contentWindow && e.data.type === 'md-renderer:height')
    frame.style.height = e.data.height + 'px';
});
</script>
```

## Reading tools

The bottom bar has contents, theme, text size, width, share, embed, source and print. Keys: `c` contents, `w` width.

## Use the builder

Open [the builder]({{ORIGIN}}/?build). You need no account.

1. Paste your file link. The message under the JSON should read *Valid configuration.*
2. Pick a theme, then press **Preview** to see the result.
3. Press **Copy link** to share it, or **Copy iframe** for a web page.

Your last valid settings are remembered in this browser. **Reset** clears them.

## What the JSON fields mean

| Field | Required | Value |
|---|---|---|
| `md` | yes | Link to the Markdown file |
| `theme` | no | A theme name, or `{"css": "..."}` for your own. Default `documentation` |
| `title` | no | Browser tab name. Default: the first heading |
| `favicon` | no | An emoji or an `https` image link |

To use a JSON file: download it from the builder, commit it to a public repository, copy its raw link and open `{{ORIGIN}}/?config=THAT_LINK`.

## Host your own copy

1. Fork the repository on GitHub.
2. In Vercel, choose **Add New**, then **Project**, and import your fork.
3. Press **Deploy**. No settings or keys are needed.

Every push to `main` then updates your site, and pull requests get preview links.

## Build a link by hand

| Add to the address | What it does |
|---|---|
| `?url=LINK` or `?md=LINK` | The file to show (required) |
| `&theme=nord` | The look of the page |
| `&title=My%20Notes` | The browser tab name |
| `&favicon=📘` | The tab icon |

If your file link itself contains `?` or `&`, use the form instead. It encodes the link for you.

## Make your own theme

Save this as a `.json` file next to your Markdown, then open `{{ORIGIN}}/?config=LINK_TO_THE_JSON`.

```json
{
  "md": "https://raw.githubusercontent.com/user/repo/main/notes.md",
  "title": "My notes",
  "theme": { "css": "body{background:#111;color:#eee}.container{max-width:760px;margin:auto;padding:24px}" }
}
```

## Writing Markdown

| You type | You get |
|---|---|
| `# Title`, `## Section` | Headings |
| `**bold**`, `*italic*`, `~~gone~~` | **bold**, *italic*, ~~gone~~ |
| `[name](https://example.com)` | A link |
| `![description](image.png)` | An image |
| `- item` or `1. item` | Lists |
| `- [x] done` | A checklist |
| `> words` | A quote |
| `$a^2+b^2$` | Math |
| `:rocket:` | An emoji |

Code, diagrams and note boxes use fences:

````
```python
print("hello")
```

```mermaid
graph LR; Idea --> Draft --> Done
```

::: warning
Read this first.
:::
````

## Common problems

- **"File not found"**: the repository is private, or the link has a typo.
- **"This is a web page"**: copy the *Raw* link instead.
- **Old content**: wait a few minutes and reload.
- **Image missing**: the image must be online, with an `https` link or a path next to your file.

## Privacy

Your browser fetches the file directly and builds the page on your device. Diagrams are drawn by mermaid.ink, so diagram text is sent there.

