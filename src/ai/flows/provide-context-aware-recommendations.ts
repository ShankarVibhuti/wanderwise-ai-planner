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
import { getFlights } from '../tools/flights';
import { getWeather } from '../tools/weather';

const ContextAwareRecommendationsInputSchema = z.object({
  budget: z.number().describe('The budget for the trip.'),
  tripDuration: z.number().describe('The duration of the trip in days.'),
  themes: z.array(z.string()).describe('The themes of the trip (e.g., heritage, nightlife, adventure).'),
  location: z.string().describe('The location of the trip.'),
  interests: z.string().describe('The interests of the traveler.'),
  destinationCode: z.string().describe('The IATA code for the destination airport.'),
  originCode: z.string().describe('The IATA code for the origin airport. Default to BOM'),
});
export type ContextAwareRecommendationsInput = z.infer<typeof ContextAwareRecommendationsInputSchema>;

const ContextAwareRecommendationsOutputSchema = z.object({
  accommodations: z.array(z.string()).describe('Recommended accommodations based on the input parameters.'),
  transportation: z.array(z.string()).describe('Recommended transportation options based on the input parameters.'),
  experiences: z.array(z.string()).describe('Recommended experiences based on the input parameters.'),
  flights: z.array(z.object({
    departure_airport_name: z.string(),
    arrival_airport_name: z.string(),
    price: z.number(),
    airline: z.string(),
    link: z.string(),
  })).describe('A list of recommended flights.'),
});
export type ContextAwareRecommendationsOutput = z.infer<typeof ContextAwareRecommendationsOutputSchema>;

export async function provideContextAwareRecommendations(input: ContextAwareRecommendationsInput): Promise<ContextAwareRecommendationsOutput> {
  return provideContextAwareRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contextAwareRecommendationsPrompt',
  input: {schema: ContextAwareRecommendationsInputSchema},
  output: {schema: ContextAwareRecommendationsOutputSchema},
  tools: [getFlights, getWeather],
  prompt: `You are an AI travel assistant that provides context-aware recommendations for accommodations, transport, and experiences based on real-time conditions and aggregated data.

  Consider the following inputs to generate personalized recommendations:

  Budget: {{{budget}}}
  Trip Duration: {{{tripDuration}}} days
  Themes: {{{themes}}}
  Location: {{{location}}}
  Interests: {{{interests}}}

  Use the provided tools to get flight and weather information to make your recommendations more relevant. For flights, use the provided origin and destination codes. For weather, use the provided location.

  Provide specific and actionable recommendations for:
  - Accommodations: List at least three options.
  - Transportation: List various options, considering any delays.
  - Experiences: List unique and relevant activities.
  - Flights: List some flight options.
  Make sure the recommendations align with the user's budget, interests and the trip themes.
  Adapt to real-time conditions such as weather and delays to provide the best possible suggestions.
  If there is a chance of clouds and the user is interested in stargazing, provide a warning.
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
