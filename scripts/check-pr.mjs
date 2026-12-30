#!/usr/bin/env node
// What only a translator's pull request is checked for: one language, the form filled in, and their name in the list.
import { execFileSync } from "node:child_process";
import { languages } from "./po.mjs";

export function look({ files, body, title, author, list }) {
  const codes = files.filter((f) => /^[^/]+\.po$/.test(f)).map((f) => f.slice(0, -3));
  const errors = [];
  const hints = [];
  if (!codes.length) return { errors, hints };
  if (codes.length > 1) errors.push(`This changes ${codes.join(", ")}. Please open one pull request for each language.`);
  if (/_(write it here|a new language, more texts, or corrections)_|_Write here[.,]/.test(body)) errors.push("The form isn't filled in yet. Edit the text at the top of the pull request and write over the grey examples.");
  else if (!/how did you translate it/i.test(body)) errors.push("The form is missing. Copy it from .github/pull_request_template.md into the text at the top of the pull request and fill it in.");
  else if (!/- \[x\] (I grew up|Fluent|Well enough|I'm a beginner)/i.test(body)) errors.push("Tick how well you speak the language in the form.");
  const english = list.find((l) => l.code === codes[0])?.english;
  if (codes.length === 1 && english && !title.toLowerCase().startsWith(`${english.toLowerCase()}:`)) hints.push(`A title like "${english}: first translation" or "${english}: corrections in chat" makes it easier to find.`);
  const named = list.some((l) => [...(l.translators ?? []), ...(l.reviewers ?? [])].some((p) => p.github?.toLowerCase() === author.toLowerCase()));
  if (!named) hints.push("Your GitHub name isn't in languages.json. Add it if you'd like to be thanked in the readme.");
  return { errors, hints };
}

if (import.meta.main ?? process.argv[1]?.endsWith("check-pr.mjs")) {
  const files = execFileSync("git", ["diff", "--name-only", "HEAD^1", "HEAD"], { encoding: "utf8" }).trim().split("\n");
  const { errors, hints } = look({ files, body: process.env.BODY ?? "", title: process.env.TITLE ?? "", author: process.env.AUTHOR ?? "", list: languages() });
  for (const h of hints) console.log(`::notice::${h}`);
  for (const e of errors) console.log(`::error::${e}`);
  if (!errors.length) console.log("The pull request looks right.");
  process.exit(errors.length ? 1 : 0);
}
