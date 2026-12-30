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

export const percent = (po, english) => {
  const ready = new Set(po.entries.filter(done).map(key));
  return Math.floor((english.filter((e) => ready.has(key(e))).length / english.length) * 100);
};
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

// What's wrong with languages.json, given the .po files there are.
export function listed(text, files) {
  let list;
  try {
    list = JSON.parse(text);
  } catch (e) {
    return [`isn't valid JSON, often a missing or extra comma: ${e.message}`];
  }
  if (!Array.isArray(list)) return ["has to be a list"];
  const wrong = [];
  const plain = (s, max) => typeof s === "string" && s.trim() === s && s.length > 0 && [...s].length <= max && !/[\p{Cc}\p{Cf}<>]/u.test(s);
  for (const l of list) {
    const say = (what) => wrong.push(`${l?.code ?? "a language"}: ${what}`);
    if (!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(l?.code ?? "")) say("code has to be a language code, like de or pt-BR");
    else if (!files.includes(l.code)) say(`${l.code}.po isn't here`);
    if (!plain(l.name, 40)) say("name is the language's own name, like Deutsch");
    if (!plain(l.english, 40)) say("english is its English name, like German");
    if (!plain(l.hello, 12)) say("hello is a short hello of up to 12 characters, like Hallo!");
    if (typeof l.inApp !== "boolean") say("inApp is true or false");
    for (const role of ["translators", "reviewers"]) {
      if (!Array.isArray(l[role])) say(`${role} has to be a list, [] when it's empty`);
      else for (const p of l[role]) {
        if (!plain(p?.name, 40)) say(`everybody in ${role} needs a name of up to 40 characters`);
        if (p?.github !== undefined && !/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(p.github)) say(`"${p.github}" isn't a GitHub name. Write it without @ and without the address`);
      }
    }
  }
  const codes = list.map((l) => l?.code);
  for (const c of new Set(codes.filter((c, i) => codes.indexOf(c) !== i))) wrong.push(`${c} is in the list twice`);
  for (const f of files.filter((f) => !codes.includes(f))) wrong.push(`${f}.po is here, but ${f} isn't in the list`);
  return wrong;
}
