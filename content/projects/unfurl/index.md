---
title: 'Unfurl'
date: '2026-10-08'
type: 'Personal'
featured: true
tech: ['Flutter', 'Dart', 'Riverpod', 'Drift', 'SQLite', 'pdfrx', 'Android']
external: 'https://play.google.com/store/apps/details?id=com.grs.unfurl'
github: 'https://github.com/singhgautam7/Unfurl'
cover: '/projects/unfurl.webp'
excerpt: 'An offline reader for Android: read PDFs, EPUBs, Kindle books, comics and documents with a custom reflow engine and zero network calls.'
points:
  - 'Built a private, offline Android reader in Flutter with no INTERNET permission, reading files safely through the Storage Access Framework.'
  - 'Engineered a custom Reader mode engine on TextPainter that reflows any text document with line pagination, hyphenation and reading themes.'
  - 'Implemented dedicated viewers for PDFs with PDFium tiles, comic archives, Kindle formats, EPUBs and office document formats.'
  - 'Designed reading insights, highlights, bookmarks, a sleep timer, auto-scroll and local Drift/SQLite storage with FTS5 search.'
timeline: true
major: false
---

An offline, ad-free reader for Android built in Flutter. Supports PDFs, EPUBs,
Kindle formats, comic archives, and office documents with a dedicated reflow
engine that renders reflowed pages in clean typography and warm reading themes.
Includes reading insights, highlight cards, bookmarks, a sleep timer, and
text-to-speech without any WebView. Runs fully on the device with no INTERNET
permission, reading files through the Android Storage Access Framework.
