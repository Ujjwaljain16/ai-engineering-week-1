import { tool } from "langchain";
import * as z from "zod";
import { findUniversityInformation } from "./lookup.js";

export const getUniversityInformation = tool(
  async ({ topic }) => JSON.stringify(findUniversityInformation(topic)),
  {
    name: "get_university_information",
    description:
      "Looks up the university's official policy or date for one topic. Known topics: attendance, examination, fees, " +
      "library, assignments, scholarship. Returns the policy text, or found=false when the university has no record. " +
      "Call it once per topic; a question about two topics needs two calls.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .max(100)
        .describe('The topic to look up, ideally one of the known topic names, for example "library" or "fees".'),
    }),
  },
);
