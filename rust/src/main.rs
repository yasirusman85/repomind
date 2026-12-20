use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::path::Path;

fn main() {
    let root = env::args().nth(1).unwrap_or_else(|| ".".to_string());
    let mut total = 0usize;
    let mut by_ext: BTreeMap<String, usize> = BTreeMap::new();
    walk(Path::new(&root), &mut total, &mut by_ext);
    println!("files={total}");
    for (ext, count) in by_ext.iter().rev().take(10) {
        println!("{ext}\t{count}");
    }
}

fn walk(dir: &Path, total: &mut usize, by_ext: &mut BTreeMap<String, usize>) {
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                let name = path.file_name().and_then(|s| s.to_str()).unwrap_or("");
                if matches!(name, "node_modules" | ".git" | "dist" | "target" | ".cache") { continue; }
                walk(&path, total, by_ext);
            } else {
                *total += 1;
                let ext = path.extension().and_then(|s| s.to_str()).unwrap_or("(none)").to_lowercase();
                *by_ext.entry(ext).or_insert(0) += 1;
            }
        }
    }
}
