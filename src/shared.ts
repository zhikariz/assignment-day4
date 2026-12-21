import { generateCompletion, type ZodSchema } from "@anvia/core";
import { OpenAIClient } from "@anvia/openai";
import { tavily } from "@tavily/core";

const baseUrl = Bun.env.OPENAI_BASE_URL;

const apiKey = Bun.env.OPENAI_API_KEY;

const tvlyApiKey = Bun.env.TAVILY_API_KEY;

if (!baseUrl || !apiKey || !tvlyApiKey) {
  throw new Error("baseURL and apiKey are empty");
}

const client = new OpenAIClient({ baseUrl, apiKey });

const tvly = tavily({ apiKey: tvlyApiKey });

const model = client.completionModel({
  modelId: "gpt-6-luna",
  api: "chat",
});

export function askAI(prompt: string) {
  return generateCompletion({
    model,
    instructions: "You are a helpful assistant",
    prompt,
  });
}

export function askAIJSON(
  prompt: string,
  outputSchema: ZodSchema,
  instructions?: string,
) {
  return generateCompletion({
    model,
    instructions: instructions || "You are a helpful assistant",
    prompt,
    outputSchema,
  });
}

export function searchWeb(query: string) {
  return tvly.search(query);
}
