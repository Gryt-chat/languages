import assert from "node:assert";
import { test } from "node:test";
import { people } from "./cards.mjs";

test("everybody is thanked once, and AI isn't", () => {
  const mira = { name: "Mira", github: "mira" };
  const found = people([
    { english: "Norwegian", hello: "Hei!", translators: [{ name: "AI" }], reviewers: [mira] },
    { english: "Danish", hello: "Hej!", translators: [mira] },
  ]);
  assert.deepEqual(found.map((p) => [p.name, p.hello, p.did]), [["Mira", "Hei!", "Reviewed Norwegian, translated Danish"]]);
});
