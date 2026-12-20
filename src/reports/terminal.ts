import type { RepoResult } from "../types.js";
import { VERSION } from "../version.js";

export function renderTerminal(result: RepoResult): string {
  const langs = Object.entries(result.stats.languages).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>`${k} ${v}`).join(" · ");
  const lines = [
    `RepoMind v${VERSION}  ${result.root}`,
    "",
    `Files         ${result.stats.files} total · ${result.stats.codeFiles} code · ${result.stats.totalLines} lines`,
    `Languages     ${langs || "(none)"}`,
    `Entrypoints   ${result.entrypoints.length ? result.entrypoints.join(", ") : "(none detected)"}`,
    "",
    "Hotspots"
  ];
  for (const h of result.hotspots.slice(0,8)) lines.push(`- ${h.path} (${h.lines} lines)`);
  lines.push("", "Map");
  lines.push(`- ${result.directories.slice(0,6).map((d)=>`${d.path}(${d.files})`).join("  ") || "(none)"}`);
  return lines.join("\n");
}
