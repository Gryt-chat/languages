// The pictures in the README: a card for each language, and one for everybody who helped.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const dir = new URL("../cards/", import.meta.url);
const font = `font-family="Lexend, -apple-system, 'Segoe UI', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif"`;
const safe = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`);
const cut = (s, max) => ([...s].length > max ? `${[...s].slice(0, max - 1).join("")}…` : s);
const text = (x, y, size, fill, s, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(s)}</text>`;
const card = (w, h, what, inside) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(what)}" ${font}>\n<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="#1a1d24" stroke="#2b303d"/>\n${inside.join("\n")}\n</svg>\n`;

// The app's chat bubble. Purple, with its corner to the right, is one of your own.
const bubble = (x, y, w, hello, mine) => {
  const [l, r] = mine ? [16, 4] : [4, 16];
  const d = `M${x + 16} ${y}H${x + w - 16}a16 16 0 0 1 16 16v${20 - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + l}a${l} ${l} 0 0 1 -${l} -${l}V${y + 16}a16 16 0 0 1 16 -16z`;
  return `<path d="${d}" fill="${mine ? "#968ff8" : "#363c4a"}"/>\n${text(x + w / 2, y + 23, 14, mine ? "#0c0a20" : "#e0e0e6", hello, 'font-weight="600" text-anchor="middle"')}`;
};

const languageCard = ({ name, english, hello, inApp }, percent) =>
  card(400, 88, `${english}: ${percent}% translated${inApp ? ", in the app" : ""}`, [
    bubble(16, 26, 72, hello, inApp),
    text(104, 36, 16, "#e0e0e6", cut(name, 22), 'font-weight="600"'),
    text(384, 36, 13, inApp ? "#93e0a7" : "#9a9ca3", inApp ? "In the app" : percent ? `${percent}%` : "Needs you", 'text-anchor="end"'),
    text(104, 55, 13, "#9a9ca3", english),
    `<rect x="104" y="66" width="280" height="6" rx="3" fill="#363c4a"/>`,
    percent ? `<rect x="104" y="66" width="${Math.max(6, 2.8 * percent)}" height="6" rx="3" fill="#968ff8"/>` : "",
  ]);

async function face(login) {
  const answer = await fetch(`https://github.com/${login}.png?size=112`);
  const type = answer.headers.get("content-type")?.split(";")[0];
  if (!answer.ok || !["image/png", "image/jpeg"].includes(type)) throw new Error(`${login}'s picture answered ${answer.status} ${type}`);
  return `data:${type};base64,${Buffer.from(await answer.arrayBuffer()).toString("base64")}`;
}

const personCard = ({ name, did, hello }, picture) =>
  card(400, 104, `${name}: ${did}`, [
    `<clipPath id="c"><circle cx="44" cy="52" r="28"/></clipPath>`,
    picture
      ? `<image href="${picture}" x="16" y="24" width="56" height="56" clip-path="url(#c)"/>`
      : `<circle cx="44" cy="52" r="28" fill="#363c4a"/>${text(44, 60, 22, "#e0e0e6", [...name][0].toUpperCase(), 'font-weight="600" text-anchor="middle"')}`,
    text(88, 29, 15, "#e0e0e6", cut(name, 24), 'font-weight="600"'),
    bubble(88, 37, Math.max(56, 32 + 11 * [...hello].length), hello, true),
    text(88, 90, 12, "#9a9ca3", cut(did, 46)),
  ]);

// Everybody once, with all they did. AI isn't thanked.
export function people(languages) {
  const all = new Map();
  for (const { english, hello, translators = [], reviewers = [] } of languages) {
    for (const [verb, list] of [["Translated", translators], ["Reviewed", reviewers]]) {
      for (const p of list.filter((p) => p.name !== "AI")) {
        const id = (p.github ?? p.name).toLowerCase();
        const who = all.get(id) ?? all.set(id, { name: p.name, github: p.github, hello, jobs: {} }).get(id);
        (who.jobs[verb] ??= []).push(english);
      }
    }
  }
  return [...all.values()].map((p) => ({ ...p, did: Object.entries(p.jobs).map(([verb, what]) => `${verb} ${what.join(" and ")}`).join(", ").replace(/, \w/g, (s) => s.toLowerCase()) }));
}

export async function draw(languages, percents) {
  mkdirSync(dir, { recursive: true });
  const keep = new Set();
  const save = (file, svg) => {
    keep.add(file);
    if (svg) writeFileSync(new URL(file, dir), svg);
  };
  const image = (file, alt, link) => {
    const img = `<img src="cards/${file}" width="400" alt="${safe(alt)}" />`;
    return link ? `<a href="${link}">${img}</a>` : img;
  };
  const cards = languages.map((l, i) => {
    save(`${l.code}.svg`, languageCard(l, percents[i]));
    return image(`${l.code}.svg`, `${l.name}, ${percents[i]}% translated`, `${l.code}.po`);
  });
  const thanks = [];
  for (const p of people(languages)) {
    if (p.github && !/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(p.github)) throw new Error(`${p.github} isn't a GitHub name`);
    const file = `by-${(p.github ?? p.name).toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, "-")}.svg`;
    const picture = p.github ? await face(p.github).catch((e) => console.error(e.message)) : null;
    // The old card stays when GitHub doesn't answer.
    save(file, p.github && !picture && existsSync(new URL(file, dir)) ? null : personCard(p, picture));
    thanks.push(image(file, `${p.name}. ${p.did}.`, p.github && `https://github.com/${p.github}`));
  }
  for (const file of readdirSync(dir)) if (!keep.has(file)) rmSync(new URL(file, dir));
  return { cards: cards.join("\n"), thanks: thanks.length ? `These people translated Gryt. Help out, and you're next.\n\n${thanks.join("\n")}` : "Nobody's here yet. Translate a language, or read one through, and the first spot is yours." };
}
