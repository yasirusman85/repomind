<div align="center">

# RepoMind

### Your agent reads files.
### RepoMind gives it a map.

Generate persistent codebase intelligence, architecture maps, and dependency context for coding agents.

[![CI](https://github.com/yasirusman85/repomind/actions/workflows/ci.yml/badge.svg)](https://github.com/yasirusman85/repomind/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![Runtime deps](https://img.shields.io/badge/runtime_deps-0-2ea44f.svg)](package.json)
[![Rust companion](https://img.shields.io/badge/rust-companion-000000.svg)](rust/)

<br/>

`files` + `imports` + `entrypoints` + `hotspots` = **agent-ready context**

<sub>Local-first. No API key. No network.</sub>

</div>

---

## Why

Coding agents waste context rediscovering the same repo.

RepoMind scans a codebase and emits a compact architecture map:
- key entrypoints
- important directories
- dependency edges
- largest/hottest files
- a `REPO_MAP.md` an agent can load before editing

## Quick start

```bash
npm install
npm run build
node dist/src/cli.js scan .
```

## Commands

```bash
repomind scan [path]              # terminal summary
repomind map [path] --out REPO_MAP.md
repomind graph [path] --json
repomind scan [path] --html
```

## Rust companion

A small Rust scanner in [`rust/`](rust/) quickly counts files/extensions as a fast local companion.

## Development

```bash
npm install
npm run typecheck
npm test
```

## License

MIT
