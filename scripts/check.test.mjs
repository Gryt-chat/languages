import assert from "node:assert";
import { test } from "node:test";
import { look } from "./check-pr.mjs";
import { listed, read } from "./po.mjs";

const de = { code: "de", name: "Deutsch", english: "German", hello: "Hallo!", inApp: false, translators: [{ name: "Mira", github: "mira" }], reviewers: [] };
const wrong = (change, files = ["de"]) => listed(JSON.stringify([{ ...de, ...change }]), files).length;

test("languages.json is checked", () => {
  assert.equal(wrong({}), 0);
  for (const change of [{ code: "German" }, { hello: "Hallo, wie geht es dir?" }, { name: "<b>Deutsch</b>" }, { inApp: "no" }, { reviewers: undefined }, { translators: [{ name: "Mira", github: "@mira" }] }]) assert.ok(wrong(change) >= 1, JSON.stringify(change));
  assert.equal(wrong({}, ["de", "fr"]), 1);
  assert.match(listed('[{ "code": "de", }]', [])[0], /valid JSON/);
});

test("a translation has one language and a form that's filled in", () => {
  const form = read(".github/pull_request_template.md");
  const filled = form.replace(/_.*_/g, "Something").replace("- [ ] Fluent", "- [x] Fluent");
  const pr = (more) => look({ files: ["de.po"], body: filled, title: "German: corrections in chat", author: "Mira", list: [de], ...more });
  assert.deepEqual(pr({}), { errors: [], hints: [] });
  assert.equal(pr({ files: ["de.po", "fr.po"] }).errors.length, 1);
  assert.equal(pr({ body: form }).errors.length, 1);
  assert.equal(pr({ body: "" }).errors.length, 1);
  assert.equal(pr({ body: filled.replace("[x]", "[ ]") }).errors.length, 1);
  assert.equal(pr({ author: "someone" }).hints.length, 1);
  assert.equal(pr({ title: "Update de.po" }).hints.length, 1);
  assert.deepEqual(pr({ files: ["README.md"], body: "" }), { errors: [], hints: [] });
});
