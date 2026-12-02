import { test } from "node:test";
import assert from "node:assert/strict";
import { findUniversityInformation } from "../src/lookup.js";
import { getUniversityInformation } from "../src/tools.js";

const topics = (r) => (r.found ? r.results.map((x) => x.topic) : []);

test("exact topic, case and spacing are normalised", () => {
  assert.deepEqual(topics(findUniversityInformation("library")), ["library"]);
  assert.deepEqual(topics(findUniversityInformation("  LIBRARY ")), ["library"]);
  assert.match(findUniversityInformation("fees").results[0].information, /December 5/);
});

test("aliases and phrases map to the right topic", () => {
  assert.deepEqual(topics(findUniversityInformation("exams")), ["examination"]);
  assert.deepEqual(topics(findUniversityInformation("library opening hours")), ["library"]);
  assert.deepEqual(topics(findUniversityInformation("CGPA")), ["scholarship"]);
  assert.deepEqual(topics(findUniversityInformation("late submission")), ["assignments"]);
});

test("a phrase naming two topics returns both", () => {
  assert.deepEqual(topics(findUniversityInformation("exam and fee dates")), ["examination", "fees"]);
});

test("unknown topic returns a not-found result listing what exists", () => {
  const r = findUniversityInformation("hostel wifi password");
  assert.equal(r.found, false);
  assert.deepEqual(r.availableTopics, ["attendance", "examination", "fees", "library", "assignments", "scholarship"]);
});

test("matching is on whole words", () => {
  assert.equal(findUniversityInformation("coffee").found, false);
});

test("answers follow the data, not the model", () => {
  const custom = [{ topic: "library", information: "The library is open 24 hours." }];
  assert.match(findUniversityInformation("library", custom).results[0].information, /24 hours/);
});

test("tool returns JSON for valid input", async () => {
  const out = JSON.parse(await getUniversityInformation.invoke({ topic: "attendance" }));
  assert.equal(out.results[0].information, "Students must maintain a minimum attendance of 75%.");
});

test("tool rejects invalid arguments via its Zod schema", async () => {
  await assert.rejects(getUniversityInformation.invoke({ topic: 42 }));
  await assert.rejects(getUniversityInformation.invoke({ topic: "   " }));
  await assert.rejects(getUniversityInformation.invoke({}));
});
