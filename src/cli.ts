import { scan } from "./engine.js";
import { writeOutput } from "./reports/index.js";
import { renderHtml } from "./reports/html.js";
import { renderJson } from "./reports/json.js";
import { renderTerminal } from "./reports/terminal.js";
import { VERSION } from "./version.js";

type Command = "scan" | "map" | "graph" | "report";
interface Cli { command: Command; target: string; json:boolean; html:boolean; out?:string; help:boolean; version:boolean; errors:string[]; }

const USAGE = `RepoMind v${VERSION}

Usage:
  repomind scan [path]      Scan codebase and print summary
  repomind map [path]       Emit REPO_MAP markdown
  repomind graph [path]     Emit dependency graph JSON
  repomind report [path]    HTML report

Options:
  --json      JSON output
  --html      HTML output
  --out <f>   Write output to file
  --help      Show help
  --version   Show version
`;

function parse(argv:string[]): Cli {
  const cli: Cli = { command:"scan", target:".", json:false, html:false, help:false, version:false, errors:[] };
  let cmdSet=false;
  for (let i=0;i<argv.length;i++) {
    const a=argv[i]; if(!a) continue;
    if (a==="--help"||a==="-h") { cli.help=true; continue; }
    if (a==="--version"||a==="-v") { cli.version=true; continue; }
    if (a==="--json") { cli.json=true; continue; }
    if (a==="--html") { cli.html=true; continue; }
    if (a==="--out") { const v=argv[++i]; if(!v) cli.errors.push("--out requires a value"); else cli.out=v; continue; }
    if (a.startsWith("--")) { cli.errors.push(`Unknown option: ${a}`); continue; }
    if (!cmdSet) { if (["scan","map","graph","report"].includes(a)) { cli.command=a as Command; cmdSet=true; } else cli.errors.push(`Unknown command: ${a}`); continue; }
    if (cli.target===".") { cli.target=a; continue; }
    cli.errors.push(`Unexpected argument: ${a}`);
  }
  return cli;
}

function main(): void {
  const cli = parse(process.argv.slice(2));
  if (cli.version) { process.stdout.write(`${VERSION}\n`); return; }
  if (cli.help) { process.stdout.write(USAGE); return; }
  if (cli.errors.length) { process.stderr.write(`${cli.errors.join("\n")}\n\n${USAGE}`); process.exitCode=2; return; }
  const result = scan(cli.target);
  const content = cli.command === "map" ? result.mapMarkdown
    : cli.command === "graph" ? renderJson({ root: result.root, edges: result.edges, hotspots: result.hotspots })
    : (cli.json ? renderJson(result) : (cli.html || cli.command === "report") ? renderHtml(result) : renderTerminal(result));
  writeOutput(content, cli.out);
}

try { main(); } catch (error) { const msg = error instanceof Error ? error.message : String(error); process.stderr.write(`repomind: ${msg}\n`); process.exitCode=2; }
