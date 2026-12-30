// The pictures in the README: a card for each language, and one for everybody who helped.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const dir = new URL("../cards/", import.meta.url);
const font = `font-family="Lexend, -apple-system, 'Segoe UI', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif"`;
const safe = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`);
const cut = (s, max) => ([...s].length > max ? `${[...s].slice(0, max - 1).join("")}…` : s);
const text = (x, y, size, fill, s, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(s)}</text>`;
// Gryt's light colours, for the dark ones the cards are drawn in.
const light = { "#1a1d24": "#f7f8fb", "#2b303d": "#cbcfda", "#363c4a": "#dadde6", "#e0e0e6": "#1f2129", "#9a9ca3": "#5b5d65", "#b4b6bd": "#5b5d65", "#93e0a7": "#006e27", "#c3c1ff": "#5246a7" };
const style = `<style>@media (prefers-color-scheme: light) { ${Object.entries(light).map(([dark, day]) => `[fill="${dark}"] { fill: ${day} } [stroke="${dark}"] { stroke: ${day} }`).join(" ")} [stroke="#968ff8"] { stroke: #8179e0 } }</style>`;
const card = (w, h, what, inside) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(what)}" ${font}>\n${style}\n<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="#1a1d24" stroke="#2b303d"/>\n${inside.join("\n")}\n</svg>\n`;

// The app's chat bubble. Purple, with its corner to the right, is one of your own.
const bubble = (x, y, w, hello, mine) => {
  const [l, r] = mine ? [16, 4] : [4, 16];
  const d = `M${x + 16} ${y}H${x + w - 16}a16 16 0 0 1 16 16v${20 - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + l}a${l} ${l} 0 0 1 -${l} -${l}V${y + 16}a16 16 0 0 1 16 -16z`;
  return `<path d="${d}" fill="${mine ? "#968ff8" : "#363c4a"}"/>\n${text(x + w / 2, y + 23, 14, mine ? "#0c0a20" : "#e0e0e6", hello, 'font-weight="600" text-anchor="middle"')}`;
};

const languageCard = ({ name, english, hello, inApp }, percent) =>
  card(264, 60, `${english}: ${percent}% translated${inApp ? ", in the app" : ""}`, [
    bubble(10, 12, 64, hello, inApp),
    text(86, 23, 13, "#e0e0e6", cut(name, 18), 'font-weight="600"'),
    text(86, 38, 11, "#9a9ca3", cut(english, 22)),
    text(252, 38, 11, inApp ? "#93e0a7" : "#9a9ca3", `${percent}%`, 'text-anchor="end"'),
    `<rect x="86" y="46" width="166" height="4" rx="2" fill="#363c4a"/>`,
    percent ? `<rect x="86" y="46" width="${Math.max(4, 1.66 * percent)}" height="4" rx="2" fill="#968ff8"/>` : "",
  ]);

// Others have said hello, and your bubble is still typing. Only the button is purple, so it's the one to press.
const banner = (languages) =>
  card(800, 180, "Want Gryt in your language? Help us out and start translating", [
    text(32, 58, 30, "#e0e0e6", "Want Gryt in your language?", 'font-weight="700"'),
    text(32, 88, 18, "#b4b6bd", "Help us out! Ten lines is a good start."),
    `<rect x="32" y="110" width="200" height="42" rx="21" fill="#968ff8"/>`,
    text(132, 137, 18, "#0c0a20", "Start translating", 'font-weight="600" text-anchor="middle"'),
    ...languages.slice(0, 3).map((l, i) => bubble([568, 652, 568][i], [28, 28, 72][i], 76, l.hello, false)),
    `<path d="M708 116H752a16 16 0 0 1 16 16v16a4 4 0 0 1 -4 4H708a16 16 0 0 1 -16 -16V132a16 16 0 0 1 16 -16z" fill="none" stroke="#968ff8" stroke-width="1.5" stroke-dasharray="4 4"/>`,
    ...[718, 730, 742].map((x) => `<circle cx="${x}" cy="134" r="3" fill="#c3c1ff"/>`),
  ]);

async function face(login) {
  const answer = await fetch(`https://github.com/${login}.png?size=112`);
  const type = answer.headers.get("content-type")?.split(";")[0];
  if (!answer.ok || !["image/png", "image/jpeg"].includes(type)) throw new Error(`${login}'s picture answered ${answer.status} ${type}`);
  return `data:${type};base64,${Buffer.from(await answer.arrayBuffer()).toString("base64")}`;
}

const personCard = ({ name, did, hello }, picture) =>
  card(264, 68, `${name}: ${did}`, [
    `<clipPath id="c"><circle cx="34" cy="34" r="22"/></clipPath>`,
    picture
      ? `<image href="${picture}" x="12" y="12" width="44" height="44" clip-path="url(#c)"/>`
      : `<circle cx="34" cy="34" r="22" fill="#363c4a"/>${text(34, 40, 18, "#e0e0e6", [...name][0].toUpperCase(), 'font-weight="600" text-anchor="middle"')}`,
    text(68, 31, 13, "#e0e0e6", cut(name, 13), 'font-weight="600"'),
    text(68, 48, 11, "#9a9ca3", cut(did, 20)),
    bubble(188, 16, 64, hello, true),
  ]);

// Everybody once, however much they did. AI isn't thanked.
export function people(languages) {
  const all = new Map();
  for (const { english, hello, translators = [], reviewers = [] } of languages) {
    for (const { name, github } of [...translators, ...reviewers].filter((p) => p.name !== "AI")) {
      const id = (github ?? name).toLowerCase();
      if (!all.has(id)) all.set(id, { name, github, hello, helped: new Set() });
      all.get(id).helped.add(english);
    }
  }
  return [...all.values()].map(({ helped, ...p }) => ({ ...p, did: helped.size > 1 ? `${helped.size} languages` : [...helped][0] }));
}

export async function draw(languages, percents) {
  mkdirSync(dir, { recursive: true });
  const keep = new Set();
  const save = (file, svg) => {
    keep.add(file);
    if (svg) writeFileSync(new URL(file, dir), svg);
  };
  const image = (file, alt, link) => {
    const img = `<img src="cards/${file}" width="264" alt="${safe(alt)}" />`;
    return link ? `<a href="${link}">${img}</a>` : img;
  };
  save("start.svg", banner(languages));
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
  const row = (all) => `<div align="center">\n${all.join("\n")}\n</div>`;
  return { cards: row(cards), thanks: thanks.length ? `These people translated Gryt. Help out, and you're next.\n\n${row(thanks)}` : "Nobody's here yet. Translate a language, or read one through, and the first spot is yours." };
}
