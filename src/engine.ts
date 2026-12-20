import path from "node:path";
import { listFiles, readText, rel } from "./util/files.js";
import type { DepEdge, FileNode, RepoResult } from "./types.js";
import { VERSION } from "./version.js";

const CODE_EXTS = new Set([".ts",".tsx",".js",".jsx",".py",".rs",".go",".java",".rb",".php",".cs",".md"]);
const LANG: Record<string,string> = { ".ts":"TypeScript",".tsx":"TypeScript",".js":"JavaScript",".jsx":"JavaScript",".py":"Python",".rs":"Rust",".go":"Go",".java":"Java",".rb":"Ruby",".php":"PHP",".cs":"C#",".md":"Markdown" };

function extractImports(text: string, ext: string): string[] {
  const out = new Set<string>();
  const patterns = ext === ".py"
    ? [/^\s*from\s+([A-Za-z0-9_\.]+)\s+import/gm, /^\s*import\s+([A-Za-z0-9_\.]+)/gm]
    : [/from\s+["']([^"']+)["']/g, /import\s+["']([^"']+)["']/g, /require\(\s*["']([^"']+)["']\s*\)/g];
  for (const p of patterns) for (const m of text.matchAll(p)) if (m[1]) out.add(m[1]);
  return [...out];
}

function isEntrypoint(file: string): boolean {
  return /(^|\/)(main|index|app|server|cli)\.(ts|tsx|js|jsx|py|rs|go)$/.test(file) || /(^|\/)src\/(main|index|app|server|cli)\./.test(file) || /README\.md$/i.test(file);
}

export function scan(target: string): RepoResult {
  const root = path.resolve(target);
  const files = listFiles(root);
  const nodes: FileNode[] = [];
  const edges: DepEdge[] = [];
  const dirCounts = new Map<string, number>();
  const languages: Record<string, number> = {};
  let totalLines = 0; let totalBytes = 0;

  for (const abs of files) {
    const relative = rel(root, abs);
    const ext = path.extname(relative).toLowerCase();
    const content = readText(abs) ?? "";
    const lines = content ? content.split(/\r?\n/).length : 0;
    const bytes = Buffer.byteLength(content, "utf8");
    totalLines += lines; totalBytes += bytes;
    const topDir = relative.includes("/") ? relative.split("/")[0] + "/" : ".";
    dirCounts.set(topDir, (dirCounts.get(topDir) ?? 0) + 1);
    const lang = LANG[ext];
    if (lang) languages[lang] = (languages[lang] ?? 0) + 1;
    if (!CODE_EXTS.has(ext)) continue;
    const imports = extractImports(content, ext);
    const node: FileNode = { path: relative, ext, lines, bytes, imports };
    nodes.push(node);
    for (const imp of imports) edges.push({ from: relative, to: imp, kind: "import" });
  }

  const hotspots = [...nodes].sort((a,b)=>b.lines-a.lines || b.bytes-a.bytes).slice(0, 10);
  const entrypoints = nodes.map((n)=>n.path).filter(isEntrypoint).slice(0, 12);
  const directories = [...dirCounts.entries()].map(([p,files])=>({path:p,files})).sort((a,b)=>b.files-a.files).slice(0, 12);

  const mapMarkdown = [
    `# Repo map`,
    ``,
    `Root: \`${root.split(path.sep).join("/")}\``,
    ``,
    `## Stats`,
    `- Files: ${files.length}`,
    `- Code files: ${nodes.length}`,
    `- Lines: ${totalLines}`,
    ``,
    `## Entrypoints`,
    ...(entrypoints.length ? entrypoints.map((p)=>`- \`${p}\``) : ["- (none detected)"]),
    ``,
    `## Key directories`,
    ...directories.map((d)=>`- \`${d.path}\` (${d.files} files)`),
    ``,
    `## Hotspots`,
    ...hotspots.map((h)=>`- \`${h.path}\` (${h.lines} lines)`),
    ``,
    `## Notes for agents`,
    `- Read entrypoints and hotspots before editing.`,
    `- Prefer existing patterns in the same directory.`,
    `- Run the project's real tests/typecheck commands before claiming completion.`
  ].join("\n");

  return {
    version: VERSION,
    root: root.split(path.sep).join("/"),
    generatedAt: new Date().toISOString(),
    stats: { files: files.length, codeFiles: nodes.length, totalLines, totalBytes, languages },
    entrypoints,
    hotspots,
    edges: edges.slice(0, 2000),
    directories,
    mapMarkdown
  };
}
