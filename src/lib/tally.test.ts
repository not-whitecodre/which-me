// Run with: node --test src/lib/tally.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { mask, MIN_GROUP, readTally, recordTally } from "./tally.ts";

const counts = (seen: number) => ({ seen, project_opened: 1, contact_clicked: 0, shortlisted: 1, passed: 0 });

test("groups smaller than the minimum are hidden", () => {
  assert.equal(mask(counts(MIN_GROUP - 1)), null);
  assert.deepEqual(mask(counts(MIN_GROUP)), counts(MIN_GROUP));
});

test("the tally counts each visitor once per event, and hides small groups", async () => {
  for (let n = 0; n < 6; n++) {
    await recordTally("wall", "reader", "seen", `visitor-${n}`);
    await recordTally("wall", "reader", "seen", `visitor-${n}`); // a repeat must not count twice
  }
  await recordTally("wall", "reader", "shortlisted", "visitor-1");
  await recordTally("story", "scout", "seen", "visitor-1"); // one person: below the minimum
  const s = await readTally();
  assert.equal(s.configured, true);
  assert.equal(s.designs.wall.all?.seen, 6);
  assert.equal(s.designs.wall.types.reader?.shortlisted, 1);
  assert.equal(s.designs.story.all, null);
  assert.equal(s.designs.wall.types.skimmer, null);
});
