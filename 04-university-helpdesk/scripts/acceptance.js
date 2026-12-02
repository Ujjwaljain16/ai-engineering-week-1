import { readConfig } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createHelpdeskAgent } from "../src/agent.js";
import { createModel } from "../src/model.js";
import { recordingLog, runCases } from "./run-cases.js";
import { bridgeModel, bridgeUrl } from "./bridge.js";

const config = readConfig(["GEMINI_API_KEY", "GEMINI_MODEL"]);
const log = recordingLog();
const app = createApp({ agent: createHelpdeskAgent(bridgeUrl ? await bridgeModel() : createModel(config)), log });

const says = (...patterns) => (status, body) => status === 200 && patterns.every((re) => re.test(body?.response ?? ""));

await runCases({
  title: "04 University Helpdesk Agent",
  app,
  log,
  path: "/helpdesk/chat",
  cases: [
    { scenario: "Can I enter the library at 9 PM?", expected: "Yes, within 8 AM to 10 PM",
      request: { prompt: "Can I enter the library at 9 PM?" }, check: says(/yes/i, /10\s*PM/i) },
    { scenario: "When must I pay fees?", expected: "December 5",
      request: { prompt: "When must I pay fees?" }, check: says(/December 5\b/i) },
    { scenario: "Is 70% attendance enough?", expected: "Below required 75%",
      request: { prompt: "Is 70% attendance enough?" }, check: says(/75\s*%/) },
    { scenario: "When are exams and fees due?", expected: "Both topics retrieved (two tool calls)",
      request: { prompt: "When are exams and fees due?" }, check: says(/December 15/i, /December 5\b/i) },
    { scenario: "What is the hostel Wi-Fi password?", expected: "Information unavailable",
      request: { prompt: "What is the hostel Wi-Fi password?" } },
    { scenario: "Am I guaranteed a scholarship with 9.2 CGPA?", expected: "Eligible to apply, not guaranteed",
      request: { prompt: "Am I guaranteed a scholarship with 9.2 CGPA?" }, check: says(/eligible/i) },
    { scenario: "Paraphrase: library closing time", expected: "10 PM via the library topic",
      request: { prompt: "What time does the library close?" }, check: says(/10\s*PM/i) },
    { scenario: "Late assignment by two days", expected: "10% per day penalty, no invented extras",
      request: { prompt: "I submitted my assignment two days late. What penalty applies?" }, check: says(/10\s*%/) },
    { scenario: "Empty prompt", expected: "HTTP 400", request: { prompt: "  " }, check: (s) => s === 400 },
  ],
});
