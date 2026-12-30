import { readFileSync } from "node:fs";

export const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
export const languages = () => JSON.parse(read("languages.json"));
export const key = (e) => `${e.context}\u0004${e.id}`;
const unquote = (s) => s.slice(1, -1).replace(/\\(.)/g, (_, c) => ({ n: "\n", t: "\t" })[c] ?? c);

export function parse(text) {
  const [header, ...blocks] = text.trimEnd().split(/\n\s*\n/);
  let line = header.split("\n").length + 2;
  const entries = blocks.map((block) => {
    const e = { context: "", id: "", plural: null, forms: [], notes: [], block, line };
    let into = "";
    for (const l of block.split("\n").map((s) => s.trim())) {
      if (l.startsWith("#")) {
        if (/^#(,| |$)/.test(l)) e.notes.push(l);
        continue;
      }
      const [, word, quoted] = /^([a-z_]*(?:\[\d+\])?)\s*(".*")$/.exec(l) ?? [];
      if (quoted === undefined) continue;
      if (word) into = word;
      const value = unquote(quoted);
      if (into === "msgctxt") e.context += value;
      else if (into === "msgid") e.id += value;
      else if (into === "msgid_plural") e.plural = (e.plural ?? "") + value;
      else {
        const n = Number(/\d+/.exec(into)?.[0] ?? 0);
        e.forms[n] = (e.forms[n] ?? "") + value;
      }
    }
    line += block.split("\n").length + 1;
    return e;
  });
  return { header, forms: Number(/nplurals=(\d+)/.exec(header)?.[1] ?? 0), entries: entries.filter((e) => e.id) };
}

export const done = (e) => e.forms.length > 0 && e.forms.every(Boolean) && !e.notes.some((n) => /^#,.*fuzzy/.test(n));

// A language with a 24-hour clock writes {hour24} where the English has {hour} and {ampm}.
const gaps = (s) => [...new Set([...s.matchAll(/\{([a-z0-9_]+)\}/g)].map((m) => (/^(hh|hour24)$/.test(m[1]) ? "hour" : m[1])).filter((g) => g !== "ampm"))].sort();

export function broken(e, forms) {
  const wanted = e.plural === null ? 1 : forms;
  if (e.forms.length !== wanted) return `has ${e.forms.length} msgstr lines, and this language needs ${wanted}`;
  const all = gaps(e.id + (e.plural ?? ""));
  for (const f of e.forms.filter(Boolean)) {
    const has = gaps(f);
    const odd = has.filter((g) => !all.includes(g));
    const lost = all.filter((g) => !has.includes(g) && !(e.plural !== null && g === "count"));
    if (odd.length) return `{${odd.join("}, {")}} isn't in the English`;
    if (lost.length) return `{${lost.join("}, {")}} is missing`;
    if (f.includes("\n") && !e.id.includes("\n")) return "has a line break the English doesn't have";
    if (/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(f.replaceAll("\n", ""))) return "has a hidden character";
  }
  if (e.forms.some(Boolean) && !e.forms.every(Boolean)) return "has only some of its plural forms";
  return null;
}
