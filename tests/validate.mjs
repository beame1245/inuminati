import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

const manifest = readJson("manifest.json");
const rules = readJson("rules.json");
if (manifest.manifest_version !== 3) throw new Error("Manifest không phải V3.");
if (!Array.isArray(rules) || rules.length === 0) throw new Error("rules.json không có quy tắc.");

const ids = new Set();
for (const rule of rules) {
  if (ids.has(rule.id)) throw new Error(`Rule ID bị trùng: ${rule.id}`);
  ids.add(rule.id);
}

const referenced = [
  manifest.background?.service_worker,
  ...(manifest.content_scripts || []).flatMap((item) => [...(item.js || []), ...(item.css || [])]),
  ...(manifest.action?.default_popup ? [manifest.action.default_popup] : []),
  ...(manifest.declarative_net_request?.rule_resources || []).map((item) => item.path)
].filter(Boolean);

for (const file of referenced) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Manifest tham chiếu file không tồn tại: ${file}`);
}

for (const file of ["background.js", "main-world.js", "content.js", "popup.js"]) {
  const result = spawnSync(process.execPath, ["--check", path.join(root, file)], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${file}: ${result.stderr || result.stdout}`);
}

console.log(`OK: Manifest V3 hợp lệ; ${rules.length} rules; ${referenced.length} file được tham chiếu tồn tại; cú pháp JS hợp lệ.`);
