import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalUrl, keepOnlyRetrievedLinks, searchEvidence } from "../src/lib/sources.js";

const search = (content, status = "success") => ({ name: "tavily_search", args: {}, content: JSON.stringify(content), status });
const ok = search({ query: "q", results: [{ url: "https://www.naukri.com/backend-jobs", title: "Backend jobs" }, { url: "https://example.org/report/", title: "Report" }] });

test("canonicalUrl ignores scheme, www, trailing slash and fragment", () => {
  assert.equal(canonicalUrl("http://www.Example.org/report/#top"), canonicalUrl("https://example.org/report"));
  assert.notEqual(canonicalUrl("https://example.org/a?x=1"), canonicalUrl("https://example.org/a?x=2"));
  assert.equal(canonicalUrl("not a url"), null);
});

test("a search counts only if it returned results", () => {
  const evidence = searchEvidence([
    ok,
    search({ error: "Error 401: Unauthorized: missing or invalid API key." }),
    search({ query: "q", results: [] }),
    search("Error: tool failed", "error"),
    { name: "other_tool", content: "{}", status: "success" },
  ]);
  assert.equal(evidence.attempted, 4);
  assert.equal(evidence.succeeded, 1);
  assert.deepEqual(evidence.sources.map((s) => s.title), ["Backend jobs", "Report"]);
});

test("real links stay, invented links are removed, punctuation survives", () => {
  const { sources } = searchEvidence([ok]);
  const answer = [
    "See [Backend jobs](https://naukri.com/backend-jobs/) and https://example.org/report.",
    "Also [Fake survey](https://made-up.example/stats) and http://invented.dev/page, which say a lot.",
  ].join("\n");
  const { text, removed, keptCount } = keepOnlyRetrievedLinks(answer, sources);
  assert.equal(keptCount, 2);
  assert.deepEqual(removed, ["https://made-up.example/stats", "http://invented.dev/page"]);
  assert.match(text, /\[Backend jobs\]\(https:\/\/naukri\.com\/backend-jobs\/\)/);
  assert.match(text, /https:\/\/example\.org\/report\./);
  assert.match(text, /Fake survey \(link removed: not from the search results\)/);
  assert.match(text, /\(link removed: not from the search results\), which/);
  assert.doesNotMatch(text, /made-up|invented\.dev/);
});

test("with no successful search every link is removed", () => {
  const { removed, keptCount } = keepOnlyRetrievedLinks("Source: https://naukri.com/x", []);
  assert.equal(keptCount, 0);
  assert.equal(removed.length, 1);
});
