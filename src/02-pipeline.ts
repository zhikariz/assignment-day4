import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { askAI, askAIJSON } from "./shared";

const inputSchema = z.object({
  userPrompt: z.string(),
});

const prompts = {
  build:
    "You are a game build expert. Recommend the best weapon, gear, stats, and team. Answer as a short bullet list and give one budget alternative.",
  quest:
    "You are a quest guide. Explain how to complete the quest as numbered steps, including requirements and where to start. Avoid story spoilers.",
  lore: "You are a game lore storyteller. Explain the story, characters, and their relationships in 2-3 short paragraphs. Warn before any major spoiler.",
};

const routingPipeline = new Pipeline({
  id: "routing-pipeline",
  inputSchema,
})
  .step({
    id: "classify",
    run: async ({ input }) => {
      const result = await askAIJSON(
        input.userPrompt,
        z.object({
          category: z.enum(["build", "quest", "lore"]),
        }),
        "Classify the game question. build = weapons, gear, stats, teams. quest = how to complete or unlock something. lore = story, characters, world.",
      );

      return {
        output: input.userPrompt,
        category: result.output.category,
      };
    },
  })
  .step({
    id: "answer",
    run: async ({ input }) => {
      const answer = await askAI(
        `${prompts[input.category]}\n\nQuestion: ${input.output}`,
      );

      return { category: input.category, answer: answer.output };
    },
  });

const userPrompts = [
  "Build hutao yang bagus apa",
  "Cara mulai quest Raiden Shogun gimana?",
  "Kenapa Venti jadi Archon?",
];

for (const userPrompt of userPrompts) {
  const result = await routingPipeline.run({ input: { userPrompt } });

  console.log(`\n[${result.output.category}] ${userPrompt}`);
  console.log(result.output.answer);
}
