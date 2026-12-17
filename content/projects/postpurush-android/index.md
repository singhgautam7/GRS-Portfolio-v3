---
title: 'PostPurush for Android'
date: '2026-10-02'
type: 'Personal'
featured: true
tech: ['Flutter', 'Dart', 'Riverpod', 'Drift', 'SQLite', 'Dio', 'Android']
external: 'https://play.google.com/store/apps/details?id=com.grs.postpurush'
github: 'https://github.com/singhgautam7/PostPurush-mobile'
cover: '/projects/postpurush-android.webp'
excerpt: 'A local-first API client for Android: compose requests across all HTTP methods, manage nested collections, and inspect responses with zero tracking.'
points:
  - 'Built a native Android API client in Flutter with Drift and SQLite, storing all collections, environments and request history on-device.'
  - 'Implemented request composition for all ten HTTP methods, custom headers, query params, auth types, variable resolution, and response folding.'
  - 'Added an offline public API catalog for testing without CORS, local analytics with latency percentiles, and PDF documentation export.'
  - 'Added on-device assertions and load testing, with no account, sync, ads or analytics tracking.'
timeline: true
major: false
---

A native Android version of PostPurush built in Flutter with Material 3 Expressive.
Compose HTTP requests, organize work into nested collections, manage environment
variables with masked secrets, and inspect folded JSON responses. Includes an offline
catalog of public APIs, on-device latency analytics, assertion and load testing,
and PDF documentation export. Everything runs locally on device with no account, no
sync and zero telemetry.
