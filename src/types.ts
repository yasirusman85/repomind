export interface FileNode { path: string; ext: string; lines: number; bytes: number; imports: string[]; }
export interface DepEdge { from: string; to: string; kind: "import"; }
export interface RepoStats { files: number; codeFiles: number; totalLines: number; totalBytes: number; languages: Record<string, number>; }
export interface RepoResult { version:string; root:string; generatedAt:string; stats: RepoStats; entrypoints: string[]; hotspots: FileNode[]; edges: DepEdge[]; directories: Array<{path:string; files:number}>; mapMarkdown: string; }
