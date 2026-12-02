import { readConfig } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createCareerAgent } from "../src/agent.js";
import { createCareerAnalyst } from "../src/analyst.js";
import { createModel, createSearchTool } from "../src/model.js";
import { recordingLog, runCases } from "./run-cases.js";
import { bridgeModel, bridgeUrl } from "./bridge.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL", "TAVILY_API_KEY"]);
const log = recordingLog();
const model = bridgeUrl ? await bridgeModel() : createModel(config);
const app = createApp({ analyze: createCareerAnalyst({ agent: createCareerAgent(model, createSearchTool(config)), log }), log });

// The "search failure" row needs a broken search on purpose: same app, Tavily key replaced with an invalid one.
const brokenSearchApp = createApp({
  analyze: createCareerAnalyst({ agent: createCareerAgent(model, createSearchTool({ TAVILY_API_KEY: "tvly-invalid-on-purpose" })), log }),
  log,
});

const report = (status, body) => status === 200 && /https?:\/\//.test(body?.response ?? "") && /roadmap/i.test(body.response);

const cases = [
  { scenario: "Frontend role, React skills", expected: "Frontend-specific roadmap with sources",
    request: { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"], experienceLevel: "Fresher", location: "Bengaluru, India" }, check: report },
  { scenario: "Backend role, Node.js skills", expected: "Backend-specific roadmap with sources",
    request: { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" }, check: report },
  { scenario: "AI Engineer, no AI skills", expected: "Beginner-friendly plan",
    request: { targetRole: "AI Engineer", currentSkills: ["Excel"], experienceLevel: "Fresher", location: "India" }, check: report },
  { scenario: "Different target location", expected: "Location-relevant research (Germany)",
    request: { targetRole: "Backend Developer", currentSkills: ["Java", "Spring Boot"], experienceLevel: "Junior (1 year)", location: "Berlin, Germany" }, check: report },
  { scenario: "Missing target role", expected: "HTTP 400",
    request: { currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India" }, check: (s) => s === 400 },
  { scenario: "Empty skills array (beginner)", expected: "Allowed; starts from fundamentals",
    request: { targetRole: "Data Analyst", currentSkills: [], experienceLevel: "Student", location: "Pune, India" }, check: report },
  { scenario: "Bonus: weeksAvailable = 6", expected: "Six-week roadmap",
    request: { targetRole: "DevOps Engineer", currentSkills: ["Linux", "Git"], experienceLevel: "Fresher", location: "Hyderabad, India", weeksAvailable: 6 },
    check: (s, b) => report(s, b) && /week\s*6/i.test(b.response) },
];

await runCases({ title: "03 Career Research Assistant", app, log, path: "/career/analyze", cases });

await runCases({
  title: "03 Career Research Assistant: search failure",
  app: brokenSearchApp,
  log,
  path: "/career/analyze",
  outFile: "acceptance-search-failure.md",
  cases: [{ scenario: "Search failure (invalid Tavily key)", expected: "Clear error, no invented evidence",
    request: { targetRole: "Backend Developer", currentSkills: ["Node.js"], experienceLevel: "Fresher", location: "India" }, check: (s) => s === 502 }],
});
