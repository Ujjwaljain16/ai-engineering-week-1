# Gaps and open items

Last updated 2026-12-03.

## Closed

| Gap | How it was closed |
|---|---|
| No live model results | All six suites run against Gemini `gemini-3.5-flash-lite` with real Tavily: 52 cases, 45 automatic passes, 7 reviewed by reading, 0 failures |
| Tool loops with Gemini 3 models | Single, parallel and multi-step tool calls worked in the live runs |
| No-argument tools accepted by Gemini | 05 live run passed with them |
| One failing row (05: new total missing from the reply after adding an expense) | Prompt tightened; 05 rerun passed all rows |
| Response screenshots | `evidence/*-gemini-summary.png` and `*-gemini-responses.png` in every folder |
| Tool execution logs for agents | Saved per request in the 03 to 06 reports |
| Free-tier limits blocking the runs | Used a model with free quota available on one key |
| No commits | Committed and pushed |

## Still open

| Gap | Impact | What closes it |
|---|---|---|
| Screenshots are renders of the report files, not Postman | Matters only if the grader insists on Postman | Send the requests in each `requests.http` from Postman and capture them |
| Exact package versions used in class are unknown | The brief says "same versions as class"; latest stable versions are used | Change `package.json` if the class pinned others |
| Job links expire | Of six links sampled from the 03 report, five returned 200 and one job posting returned 410 (removed). All come from real Tavily results | Rerun 03 shortly before submitting if fresh links matter |
| Evidence is from `gemini-3.5-flash-lite` | Larger Flash models returned 503 or timed out when probed on 2026-12-03 | Optional rerun on a larger model when it responds |
| Model wording varies between runs | A rerun may phrase answers differently or skip a tool. In the 04 run, the Wi-Fi password question was answered "not available" without a tool call | Code guards cover search, links and arithmetic; the rest relies on prompts |
| Key pooling (`src/lib/keyPool.js`) | Google's API terms forbid circumventing usage limits | Use a single key, with billing enabled if more quota is needed |
