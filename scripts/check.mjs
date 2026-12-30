#!/usr/bin/env node
// node scripts/check.mjs [language] [--missing]
import { readdirSync } from "node:fs";
import { broken, done, key, languages, listed, parse, read } from "./po.mjs";

const only = process.argv.slice(2).find((a) => !a.startsWith("--"));
const english = new Map(parse(read("gryt.pot")).entries.map((e) => [key(e), e]));
let problems = 0;
const files = readdirSync(new URL("..", import.meta.url)).filter((f) => f.endsWith(".po")).map((f) => f.slice(0, -3));
const wrong = listed(read("languages.json"), files);
for (const what of wrong) console.error(process.env.GITHUB_ACTIONS ? `::error file=languages.json::${what}` : `languages.json: ${what}`);
if (wrong.length) process.exit(1);
for (const { code, inApp } of languages().filter((l) => !only || l.code === only)) {
  const file = `${code}.po`;
  const say = (line, what) => {
    problems++;
    console.error(process.env.GITHUB_ACTIONS ? `::error file=${file},line=${line}::${what}` : `${file}:${line}: ${what}`);
  };
  const po = parse(read(file));
  if (!po.forms) say(1, "Plural-Forms is missing at the top");
  const seen = new Map(po.entries.map((e) => [key(e), e]));
  for (const e of po.entries) {
    if (!english.has(key(e))) say(e.line, `"${e.id}" isn't one of Gryt's texts. Was the msgid changed?`);
    const why = broken(e, po.forms);
    if (why) say(e.line, `"${e.id}": ${why}`);
  }
  for (const [k, e] of english) if (!seen.has(k)) say(1, `"${e.id}" isn't in the file`);
  const left = po.entries.filter((e) => !done(e));
  const percent = Math.floor(((po.entries.length - left.length) / english.size) * 100);
  if (inApp && percent < 70) say(1, `is ${percent}% translated. A language needs 70% to be in the app, so inApp has to be false in languages.json`);
  console.log(`${code}: ${po.entries.length - left.length} of ${english.size}`);
  if (process.argv.includes("--missing")) left.forEach((e) => console.log(`  ${file}:${e.line}: ${e.id}`));
}
process.exit(problems ? 1 : 0);
