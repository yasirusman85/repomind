import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { scan } from "../src/index.js";

const FIXTURE = path.resolve(process.cwd(), "fixtures", "sample-repo");

test("scan builds a repo map", () => {
  const result = scan(FIXTURE);
  assert.ok(result.stats.files >= 3);
  assert.ok(result.stats.codeFiles >= 2);
  assert.ok(result.entrypoints.some((p) => p.endsWith("src/main.ts")));
  assert.ok(result.hotspots.length >= 1);
  assert.match(result.mapMarkdown, /# Repo map/);
  assert.match(result.mapMarkdown, /## Hotspots/);
});
