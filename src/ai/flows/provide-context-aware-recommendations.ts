'use server';
/**
 * @fileOverview An AI agent that provides context-aware recommendations for accommodations, transport, and experiences.
 *
 * - provideContextAwareRecommendations - A function that generates recommendations based on real-time conditions and aggregated data.
 * - ContextAwareRecommendationsInput - The input type for the provideContextAwareRecommendations function.
 * - ContextAwareRecommendationsOutput - The return type for the provideContextAwareRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextAwareRecommendationsInputSchema = z.object({
  budget: z.number().describe('The budget for the trip.'),
  tripDuration: z.number().describe('The duration of the trip in days.'),
  themes: z.array(z.string()).describe('The themes of the trip (e.g., heritage, nightlife, adventure).'),
  location: z.string().describe('The location of the trip.'),
  weather: z.string().describe('The current weather conditions at the location.'),
  delays: z.string().describe('Any delays affecting transportation at the location.'),
  interests: z.string().describe('The interests of the traveler.'),
});
export type ContextAwareRecommendationsInput = z.infer<typeof ContextAwareRecommendationsInputSchema>;

const ContextAwareRecommendationsOutputSchema = z.object({
  accommodations: z.array(z.string()).describe('Recommended accommodations based on the input parameters.'),
  transportation: z.array(z.string()).describe('Recommended transportation options based on the input parameters.'),
  experiences: z.array(z.string()).describe('Recommended experiences based on the input parameters.'),
});
export type ContextAwareRecommendationsOutput = z.infer<typeof ContextAwareRecommendationsOutputSchema>;

export async function provideContextAwareRecommendations(input: ContextAwareRecommendationsInput): Promise<ContextAwareRecommendationsOutput> {
  return provideContextAwareRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareRecommendationsPrompt',
  input: {schema: ContextAwareRecommendationsInputSchema},
  output: {schema: ContextAwareRecommendationsOutputSchema},
  prompt: `You are an AI travel assistant that provides context-aware recommendations for accommodations, transport, and experiences based on real-time conditions and aggregated data.

  Consider the following inputs to generate personalized recommendations:

  Budget: {{{budget}}}
  Trip Duration: {{{tripDuration}}} days
  Themes: {{{themes}}}
  Location: {{{location}}}
  Weather: {{{weather}}}
  Delays: {{{delays}}}
  Interests: {{{interests}}}

  Provide specific and actionable recommendations for:
  - Accommodations: List at least three options.
  - Transportation: List various options, considering any delays.
  - Experiences: List unique and relevant activities.
  Make sure the recommendations align with the user's budget, interests and the trip themes.
  Adapt to real-time conditions such as weather and delays to provide the best possible suggestions.
`,
});

const provideContextAwareRecommendationsFlow = ai.defineFlow(
  {
    name: 'provideContextAwareRecommendationsFlow',
    inputSchema: ContextAwareRecommendationsInputSchema,
    outputSchema: ContextAwareRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
