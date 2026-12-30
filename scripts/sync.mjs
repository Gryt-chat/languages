#!/usr/bin/env node
// Brings every language up to date with the English and the table in the README. node scripts/sync.mjs [new gryt.pot]
import { copyFileSync, writeFileSync } from "node:fs";
import { done, key, languages, parse, read } from "./po.mjs";

if (process.argv[2]) copyFileSync(process.argv[2], new URL("../gryt.pot", import.meta.url));
const english = parse(read("gryt.pot")).entries;
const quote = (s) => `"${s.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\t", "\\t")}"`;
const rows = languages().map(({ code, name, inApp, translators, reviewers = [] }) => {
  const po = parse(read(`${code}.po`));
  const mine = new Map(po.entries.map((e) => [key(e), e]));
  const blocks = english.map((e) => {
    const m = mine.get(key(e));
    const notes = m?.notes.filter((n) => !/^#\. |^#: /.test(n)) ?? [];
    const above = e.block.split("\n").filter((l) => !l.startsWith("msgstr"));
    const at = above.findIndex((l) => !l.startsWith("#"));
    const forms = Array.from({ length: e.plural === null ? 1 : po.forms }, (_, i) => (m?.plural === e.plural && m.forms[i]) || "");
    const strings = forms.map((f, i) => `msgstr${e.plural === null ? "" : `[${i}]`} ${quote(f)}`);
    return [...above.slice(0, at), ...notes, ...above.slice(at), ...strings].join("\n");
  });
  writeFileSync(new URL(`../${code}.po`, import.meta.url), `${[po.header, ...blocks].join("\n\n")}\n`);
  const ready = english.filter((e) => mine.has(key(e)) && done(mine.get(key(e)))).length;
  const people = (list) => list.map((p) => (p.github ? `[${p.name}](https://github.com/${p.github})` : p.name)).join(", ");
  return `| [${name}](${code}.po) | ${Math.floor((ready / english.length) * 100)}% | ${inApp ? "Yes" : "Not yet"} | ${people(translators)} | ${people(reviewers)} |`;
});
const table = ["| Language | Translated | In the app | Translated by | Reviewed by |", "|---|---|---|---|---|", ...rows].join("\n");
const readme = read("README.md").replace(/(<!-- languages -->\n)[^]*(<!-- \/languages -->)/, `$1\n${table}\n\n$2`);
writeFileSync(new URL("../README.md", import.meta.url), readme);
