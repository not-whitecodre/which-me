// Run with: node --test src/lib/quiz.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { isType, QUESTIONS, scoreQuiz, TYPE_INFO, TYPES } from "./quiz.ts";

test("the most common answer wins", () => {
  assert.equal(scoreQuiz(["reader", "scout", "reader"]), "reader");
});

test("a three-way tie goes to the first answer", () => {
  assert.equal(scoreQuiz(["checker", "skimmer", "scout"]), "checker");
});

test("every question offers each type exactly once, and every type has copy", () => {
  for (const q of QUESTIONS) assert.deepEqual(q.options.map((o) => o.type).sort(), [...TYPES].sort());
  for (const t of TYPES) assert.ok(TYPE_INFO[t].name && TYPE_INFO[t].line);
});

test("isType rejects anything else", () => {
  assert.ok(isType("scout"));
  assert.ok(!isType("hacker") && !isType(undefined));
});
