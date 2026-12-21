import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { askAI, askAIJSON, searchWeb } from "./shared";

const GameInputSchema = z.object({
  gameName: z.string().min(1),
});

const researchPipeline = new Pipeline({
  id: "game-pipeline",
  inputSchema: GameInputSchema,
})
  .step({
    id: "generate-query",
    run: async ({ input }) => {
      const queries = await askAIJSON(
        `Generate web search query for ${input.gameName}`,
        z.object({
          queries: z.array(z.string()),
        }),
        "Generate queries for researching about walkthrough of a game",
      );

      return queries.output;
    },
  })
  .step({
    id: "web-search",
    run: async ({ input }) => {
      const searches = await Promise.all(
        input.queries.map((q) => searchWeb(q)),
      );
      return searches.flatMap((s) => s.results);
    },
  })
  .step({
    id: "summarize",
    run: async ({ input }) => {
      const summaries = await Promise.all(
        input.map(({ content }) => {
          return askAI(
            `Summarize how to level up fast based on this: ${content}`,
          );
        }),
      );
      return summaries.map((s) => s.output);
    },
  });

const results = await researchPipeline.run({
  input: {
    gameName: "Genshin Impact",
  },
});

results.output.forEach((result) => {
  console.log(result);
});
