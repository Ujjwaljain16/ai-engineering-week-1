import { universityInformation } from "./data.js";

// Other words students use for each topic. Matching is on whole words, so "fee" never matches "coffee".
const ALIASES = {
  attendance: ["attendance", "absence", "absences", "absent"],
  examination: ["examination", "examinations", "exam", "exams", "end term", "end-term", "finals"],
  fees: ["fees", "fee", "tuition", "fee payment", "semester fee"],
  library: ["library", "libraries"],
  assignments: ["assignments", "assignment", "late submission", "submissions", "homework"],
  scholarship: ["scholarship", "scholarships", "merit", "cgpa"],
};

export const normalize = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const containsPhrase = (text, phrase) => ` ${text} `.includes(` ${normalize(phrase)} `);

/**
 * Finds the policy for a topic. Accepts the exact topic name, a known alias, or a short phrase that
 * contains one ("library opening hours"). Several topics in one phrase return several results.
 */
export function findUniversityInformation(topic, data = universityInformation) {
  const query = normalize(topic);
  const matches = data.filter((entry) => {
    const words = [entry.topic, ...(ALIASES[entry.topic] ?? [])];
    return words.some((w) => containsPhrase(query, w));
  });

  if (!matches.length) {
    return {
      found: false,
      requestedTopic: topic,
      message: "No university information is recorded for this topic.",
      availableTopics: data.map((d) => d.topic),
    };
  }
  return { found: true, results: matches.map(({ topic: t, information }) => ({ topic: t, information })) };
}
