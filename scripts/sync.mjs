#!/usr/bin/env node
// Brings every language up to date with the English and the pictures in the README. node scripts/sync.mjs [new gryt.pot]
import { copyFileSync, writeFileSync } from "node:fs";
import { draw } from "./cards.mjs";
import { done, key, languages, parse, read } from "./po.mjs";

if (process.argv[2]) copyFileSync(process.argv[2], new URL("../gryt.pot", import.meta.url));
const english = parse(read("gryt.pot")).entries;
const quote = (s) => `"${s.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\t", "\\t")}"`;
const percents = languages().map(({ code }) => {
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
  return Math.floor((ready / english.length) * 100);
});
const { cards, thanks } = await draw(languages(), percents);
const put = (readme, name, what) => readme.replace(new RegExp(`(<!-- ${name} -->\\n)[^]*(<!-- /${name} -->)`), (_, a, b) => `${a}\n${what}\n\n${b}`);
writeFileSync(new URL("../README.md", import.meta.url), put(put(read("README.md"), "languages", cards), "thanks", thanks));
