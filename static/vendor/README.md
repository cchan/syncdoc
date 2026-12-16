Browser libraries, self-hosted (no CDN, no Google Fonts) so the page can run under `script-src 'self'`.
Fetched from npm (npm pack, registry integrity verified) on 2026-12-16; checksums in SHA256SUMS.

- codemirror 5.65.21 (last 5.x), markdown-it 15.1.0, incremental-dom 0.7.0, markdown-it-incremental-dom 2.1.0,
  katex 0.19.1 (woff2 fonts only), github-markdown-css 4.0.0, Noto Sans/Serif 400 latin+latin-ext from @fontsource 5.3.1.
- Upgrade check: rendering of all 41 docs compared old vs new in jsdom (markdown structure identical, incremental-DOM
  output identical, 0 KaTeX errors), then a real-browser test (Chromium): editor, live preview, KaTeX, websocket sync,
  no CSP violations from these files.
