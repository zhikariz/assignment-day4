import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { askAI, askAIJSON } from "./shared";

const inputSchema = z.object({
  gameName: z.string().min(1),
});

const reviewPipeline = new Pipeline({
  id: "review-pipeline",
  inputSchema,
})
  .step({
    id: "draft",
    run: async ({ input }) => {
      const draft = await askAI(
        `Write sort review (max 150 words) of the game ${input.gameName}`,
      );

      return {
        gameName: input.gameName,
        review: draft.output,
      };
    },
  })
  .step({
    id: "evaluate-optimize",
    run: async ({ input }) => {
      let review = input.review;

      for (let attempt = 1; ; attempt++) {
        const evaluation = await askAIJSON(
          `Game: ${input.gameName}\n\nReview:\n${review}`,
          z.object({
            score: z.number(),
            feedback: z.string(),
          }),
          "You are a strict game review editor. Score the review from 1 to 10 based on gameplay, story, graphics, pros and cons, and clarity. Give short, specific feedback on what to improve.",
        );
        const { score, feedback } = evaluation.output;

        console.log(`\n[Attempt ${attempt}] score: ${score}/10`);
        console.log(`Feedback: ${feedback}`);

        if (score >= 8 || attempt >= 3) {
          return { review, score, attempts: attempt };
        }

        const revision = await askAI(
          `Improve this ${input.gameName} review (max 150 words) based on the feedback. Return only the review.\n\nReview:\n${review}\n\nFeedback:\n${feedback}`,
        );
        review = revision.output;
      }
    },
  });

const result = await reviewPipeline.run({
  input: {
    gameName: "Genshin Impact",
  },
});

console.log(
  `Final review (score ${result.output.score}/10, ${result.output.attempts}x evaluated`,
);
console.log(result.output.review);
