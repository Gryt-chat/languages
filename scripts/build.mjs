#!/usr/bin/env node
// Writes dist/languages.json and dist/<sha256>.po for every language with "inApp": true, the way the app reads them.
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { pack } from "./pack.mjs";
import { languages, read } from "./po.mjs";

const CURRENT = "https://github.com/Gryt-chat/languages/releases/download/current";
async function get(file) {
  const answer = await fetch(`${CURRENT}/${file}`);
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(`${file} answered ${answer.status}`);
  return answer.text();
}

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
const before = JSON.parse((await get("languages.json")) ?? "[]");
const list = [];
for (const { code, name, english, hello } of languages().filter((l) => l.inApp)) {
  const last = before.find((l) => l.code === code);
  const old = last ? await get(`${last.sha256}.po`) : "";
  if (old === null) throw new Error(`The ${code} people have now isn't there`);
  const bytes = Buffer.from(pack(read(`${code}.po`), old));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  writeFileSync(`dist/${sha256}.po`, bytes);
  list.push({ code, name, english, hello, sha256, size: bytes.length });
  console.log(`${name}: ${bytes.length} bytes${sha256 === last?.sha256 ? ", unchanged" : ""}`);
}
writeFileSync("dist/languages.json", `${JSON.stringify(list, null, 1)}\n`);
