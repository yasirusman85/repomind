<h1 align="center">RepoMind</h1>

<p align="center"><em>Your coding agent is about to reread the whole repo. Again.</em></p>

<p align="center">
  <a href="https://github.com/yasirusman85/repomind/actions/workflows/ci.yml"><img src="https://github.com/yasirusman85/repomind/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square" alt="Node 20 or newer">
  <img src="https://img.shields.io/badge/runtime%20deps-0-111111?style=flat-square" alt="Zero runtime dependencies">
</p>

<p align="center"><strong>RepoMind scans a codebase and writes a compact architecture map that an agent can read before it edits.</strong><br><sub>Local-first. No API key. No network. Zero runtime dependencies.</sub></p>

---

Agents start every session from zero. They run `find`, open a few files at random, and guess at the layout. The same entrypoints and the same big files get read again on every run.

RepoMind reads the repo once and reports what matters: entrypoints, key directories, hotspots, and import edges. The output is short enough to paste into context.

## Before / after

Without a map, the agent lists directories and opens files one by one until it finds the entrypoint.

With a map, it gets the summary in one command:

```text
$ node dist/src/cli.js scan fixtures/sample-repo

RepoMind v0.1.0  C:/work/repomind/fixtures/sample-repo

Files         4 total · 4 code · 13 lines
Languages     Markdown 2 · TypeScript 2
Entrypoints   README.md, src/index.ts, src/main.ts

Hotspots
- src/index.ts (4 lines)
- README.md (4 lines)
- src/main.ts (3 lines)
- docs/notes.md (2 lines)

Map
- src/(2)  .(1)  docs/(1)
```

`map` writes the same facts as markdown for an agent to load:

```bash
node dist/src/cli.js map fixtures/sample-repo
```

```markdown
# Repo map

## Stats
- Files: 4
- Code files: 4
- Lines: 13

## Entrypoints
- `README.md`
- `src/index.ts`
- `src/main.ts`

## Key directories
- `src/` (2 files)
- `.` (1 files)
- `docs/` (1 files)

## Hotspots
- `src/index.ts` (4 lines)
- `README.md` (4 lines)
- `src/main.ts` (3 lines)
- `docs/notes.md` (2 lines)

## Notes for agents
- Read entrypoints and hotspots before editing.
- Prefer existing patterns in the same directory.
- Run the project's real tests/typecheck commands before claiming completion.
```

## How it works

`scan` runs these steps in order (`src/engine.ts`):

1. **Walk the tree.** It skips `node_modules`, `.git`, `dist`, `coverage`, `.next`, `.cache`, `build`, `vendor`, and `target`. It stops after 20,000 files.
2. **Count.** Every file adds to total files, lines, and bytes. Files over 1 MB are counted but their contents are not read.
3. **Detect languages.** The extension picks the language: TypeScript, JavaScript, Python, Rust, Go, Java, Ruby, PHP, C#, or Markdown.
4. **Pick code files.** Only `.ts`, `.tsx`, `.js`, `.jsx`, `.py`, `.rs`, `.go`, `.java`, `.rb`, `.php`, `.cs`, and `.md` count as code.
5. **Extract imports.** Regular expressions pull `from "x"`, `import "x"`, and `require("x")` from JS and TS. Python uses `from x import` and `import x`. Each import becomes an edge.
6. **Find entrypoints.** A code file is an entrypoint if it is named `main`, `index`, `app`, `server`, or `cli` (with a supported extension), or if it sits under `src/` with one of those names, or if its name is `README.md` in any case. The first 12 are kept.
7. **Rank hotspots.** The 10 largest code files by line count, then by bytes.
8. **Rank directories.** The 12 top-level directories with the most files.
9. **Cap edges.** The first 2,000 import edges are kept in the output.

## Install

Not published to npm or PyPI. Install from source:

```bash
git clone https://github.com/yasirusman85/repomind.git
cd repomind
npm install
npm run build
node dist/src/cli.js scan .
```

Needs Node 20 or newer. CI runs on Node 22. `package.json` maps the `repomind` binary to `dist/src/cli.js`, so `npm link` exposes it on your PATH if you want the short name.

That was it.

## Usage

| Command | What it does |
| --- | --- |
| `repomind scan [path]` | Print the terminal summary. This is the default when no command is given. `path` defaults to `.` |
| `repomind map [path]` | Emit the REPO_MAP markdown |
| `repomind graph [path]` | Emit JSON with `root`, `edges`, and `hotspots` |
| `repomind report [path]` | Emit an HTML report with hotspots and directories |

| Flag | What it does |
| --- | --- |
| `--json` | JSON output for `scan`. Also applies to `report`. `map` and `graph` ignore it |
| `--html` | HTML output for `scan` |
| `--out <file>` | Write to a file instead of stdout. Parent directories are created |
| `-h`, `--help` | Show usage |
| `-v`, `--version` | Print the version |

Unknown commands, unknown options, a missing `--out` value, or extra arguments print the usage text to stderr and exit with code 2.

Examples:

```bash
node dist/src/cli.js scan . --json
node dist/src/cli.js map . --out REPO_MAP.md
node dist/src/cli.js report . --out repomind-report.html
```

The Rust companion in [`rust/`](rust/) is a separate, dependency-free file counter. It prints `files=<n>` and then one line per extension. See [`rust/README.md`](rust/README.md) for how to run it.

## CI

The repo's own workflow (`.github/workflows/ci.yml`) runs typecheck and tests, then generates the map for the fixture and uploads it as an artifact:

```yaml
- run: npm ci
- run: npm run typecheck
- run: npm test
- run: node dist/src/cli.js map fixtures/sample-repo > REPO_MAP.md
```

Exit code `0` means success. Exit code `2` means bad arguments or a runtime error.

## FAQ

**Does it need network access or an API key?**
No. It reads the file system with `node:fs` and `node:path` and writes to stdout or a file you name with `--out`. There are no network calls in `src/`.

**Does it write into my repo?**
Only where you tell it to, with `--out`. A plain `scan` writes nothing.

**What does it skip?**
Directories in the ignore list above, anything past 20,000 files, and the contents of files over 1 MB. Those files still count toward the file total, but they add no lines.

**Why does a Markdown file show import edges?**
`.md` is in the code-file list, so the same import patterns run over it. If prose contains `from "x"`, RepoMind records an edge. It is a regex, not a parser.

**Is there a config file?**
No. The rules are the constants at the top of `src/engine.ts`. Change them there and rebuild.

Dry note: it reads your repo, writes one file when asked, and has no opinions about your architecture beyond a handful of regular expressions.

## License

[MIT](LICENSE). Fork it, ship it, and blame the regexes first.
