// Run with: node --test src/lib/quiz.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { INTENTS, isIntent, isType, ITEMS, scoreItems, TYPE_INFO, TYPES } from "./quiz.ts";

test("the type picked most often wins", () => {
  assert.equal(scoreItems(["bug", "why", "demo"]), "reader");
});

test("a three-way tie goes to the first pick", () => {
  assert.equal(scoreItems(["commits", "demo", "voice"]), "checker");
});

test("each type has two items and copy", () => {
  for (const t of TYPES) {
    assert.equal(ITEMS.filter((i) => i.type === t).length, 2);
    assert.ok(TYPE_INFO[t].name && TYPE_INFO[t].line);
  }
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
});

test("validators reject anything else", () => {
  assert.ok(isType("scout") && !isType("hacker") && !isType(undefined));
  assert.ok(isIntent("soon") && !isIntent("later"));
  assert.equal(INTENTS.length, 3);
});
