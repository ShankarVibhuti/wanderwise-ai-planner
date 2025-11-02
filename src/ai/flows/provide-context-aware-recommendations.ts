'use server';

/**
 * @fileOverview Provides context-aware recommendations based on user queries.
 *
 * - provideContextAwareRecommendations - A function that provides recommendations.
 * - ProvideContextAwareRecommendationsInput - The input type for the function.
 * - ProvideContextAwareRecommendationsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ProvideContextAwareRecommendationsInputSchema = z.object({
  query: z.string().describe('The user\'s question or query.'),
  context: z.string().describe('The JSON stringified context, which could be landmark info or itinerary summary.'),
});

export type ProvideContextAwareRecommendationsInput = z.infer<typeof ProvideContextAwareRecommendationsInputSchema>;

const RecommendationSchema = z.object({
  title: z.string().describe('A short, catchy title for the recommendation.'),
  description: z.string().describe('A detailed description of the recommendation.'),
  type: z.enum(['food', 'activity', 'navigation', 'fact', 'general']).describe('The type of recommendation.'),
});

const ProvideContextAwareRecommendationsOutputSchema = z.object({
  recommendations: z.array(RecommendationSchema).describe('A list of context-aware recommendations.'),
});

export type ProvideContextAwareRecommendationsOutput = z.infer<typeof ProvideContextAwareRecommendationsOutputSchema>;

export async function provideContextAwareRecommendations(input: ProvideContextAwareRecommendationsInput): Promise<ProvideContextAwareRecommendationsOutput> {
  return provideContextAwareRecommendationsFlow(input);
}

const provideContextAwareRecommendationsPrompt = ai.definePrompt({
    name: 'provideContextAwareRecommendationsPrompt',
    input: { schema: ProvideContextAwareRecommendationsInputSchema },
    output: { schema: ProvideContextAwareRecommendationsOutputSchema },
    prompt: `You are a helpful travel assistant. Based on the user's query and the provided context, give relevant recommendations.

Context:
{{{context}}}

User Query:
"{{{query}}}"

Your Task:
- Analyze the user's query in relation to the context.
- If the query is about navigation, provide step-by-step directions.
- If the query is about food, suggest nearby restaurants.
- If it's about activities, suggest things to do.
- If it's a factual question, provide a clear answer.
- For general questions, provide a helpful response.
- Frame your answers as recommendations in the specified JSON format. For a direct answer, use the 'general' or 'fact' type.
`,
});


const provideContextAwareRecommendationsFlow = ai.defineFlow(
  {
    name: 'provideContextAwareRecommendationsFlow',
    inputSchema: ProvideContextAwareRecommendationsInputSchema,
    outputSchema: ProvideContextAwareRecommendationsOutputSchema,
  },
  async (input) => {
    const { output } = await provideContextAwareRecommendationsPrompt(input);
    return output!;
  }
);
