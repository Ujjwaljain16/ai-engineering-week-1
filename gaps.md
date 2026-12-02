# Gaps and open items

What is not done, not verified, or needs the owner. Last updated 2026-12-03.

## Verified so far

- `npm test` passes in all six folders: **108 tests, 0 failures** (01: 18, 02: 19, 03: 19, 04: 16, 05: 19, 06: 17). They are offline,
  driving the real `createAgent` loop, real tools and real HTTP server with a scripted model.
- All six real servers start, call the real Gemini API (with an invalid key) and map the rejection to a clean 502; empty bodies
  give 400 and unknown routes 404. 01 also refuses to start without its env vars.
- The real `TavilySearch` tool (invalid key) inside the real agent is detected as a failed search (0 of 1 succeeded),
  which is what drives the 03 refusal and the 06 disclosure note.
- The acceptance runner was exercised end to end (05, invalid key): it writes the evidence table, per-request logs and
  a failing exit code. That output was deleted (D27).

## Open

| # | Gap | Impact | What closes it |
|---|---|---|---|
| G1 | Keys not yet entered (owner has a Gemini key; Tavily key still needed for 03 and 06) | Gemini's real answers and tool choices (rubric "response accuracy", 20 marks) have not been seen yet | Run `setup-env.ps1`, then `npm run acceptance` in each folder, and read `evidence/*.md` |
| G8 | Gemini 3.8 Flash was overloaded (503) and over its free-tier quota on 2026-12-02 | Live runs use stable `gemini-3.6-flash` instead (owner's choice). Evidence is labelled with the model it ran on | Later: `setup-env.ps1 -Model gemini-3.8-flash`, then rerun `npm run acceptance` |
| ~~G9~~ | ~~Gemini 3.x thinking models in multi-step tool loops~~ | **Closed 2026-12-02:** the live 04 run on `gemini-3.6-flash` made single and parallel tool calls with no thought-signature errors | — |
| G10 | Free tier allows **20 requests per day per model** (`generate_content_free_tier_requests`, limit 20, `gemini-3.6-flash`) | The six suites need about 110–130 model calls (agent questions make 2–4 each). The 2026-12-02 run finished 04 (7 of 8 live rows passed; 1 timeout during Google's demand spike) plus 3 rows of 01/02, then every call got a 429 | Enable billing on the key, rerun one or two suites per day after the daily reset, or put several keys (from different Google Cloud projects) in `GEMINI_API_KEY`, comma-separated: the apps rotate them and skip a key that hits its quota |
| G11 | Live runs on 2026-12-03 | **Gemini** (`gemini-3.6-flash`, 3 keys): 05 got 8 of 10 correct (rows 5 and 10 timed out at the old 120 s limit); 03 and 06 timed out at 120 s, then all 3 keys hit the daily quota; 3.8 and 3.7 Flash returned 503. **Stand-in model** (Claude Sonnet 5.5 through the local session bridge, `MODEL_BRIDGE_URL`): all six suites ran end to end with **0 wrong answers**: 01 7 PASS + 2 review, 02 7/7, 03 5 PASS + 2 FAIL (model skipped `tavily_search`, the grounding guard correctly refused; both rows passed on rerun), 03 search-failure PASS, 04 8 PASS + 1 review, 05 8 PASS + 2 review, 06 7 PASS + 2 review. All review rows were read and match the expected behaviour. Reports and PNGs: `evidence/acceptance-claude-session*.md/.png` | These prove the app logic, tools and guards, **not Gemini's** answers. If the grader wants Gemini output: after the daily reset, `GEMINI_MODEL=gemini-3.6-flash npm run acceptance` per folder (the `.env` files say 3.8) |
| G2 | Postman screenshots (submission checklist) | Partly closed: every folder has PNG screenshots of its acceptance report (`evidence/acceptance-claude-session.png` and `-summary.png`), from the stand-in model run | Screenshot the Gemini reports the same way after a Gemini run, or send `requests.http` from Postman if real Postman screenshots are required |
| G3 | Exact class versions of packages unknown | The brief says "same versions as class"; latest stable is used instead (D2) | Change versions in `package.json` if the class pinned others |
| G4 | The model can still word things badly or skip a tool | Code guards cover skipped research (03), invented links (03, 06), search failure (03, 06) and all arithmetic (05, 06). The rest relies on prompts | Review the acceptance traces after G1 and tighten prompts where a row fails |
| G5 | No-argument tools are declared to Gemini as `{"type":"object","properties":{}}` (05: `get_total_expenses`, `get_expense_breakdown`) | This is LangChain's standard conversion and should work, but it is unconfirmed until a real call | First 05 acceptance row after G1; if Gemini rejects it, give those tools an optional dummy field |
| G6 | Free-tier rate limits | Agent requests make 2 to 5 model calls; the acceptance runner waits 15 s between cases (`ACCEPTANCE_GAP_MS` to change), but a 429 is still possible | Rerun the affected row; a 429 shows up as a 502 with the cause in the server log |
| G7 | Gemini evidence is incomplete for 01, 02, 03 and 06 (rows hit the free-tier daily quota) | The `*-claude-session` screenshots come from a stand-in model and do not show Gemini's answers | After the daily reset (or with billing on), rerun `npm run acceptance` on Gemini for those four folders and screenshot `evidence/acceptance.md` |
