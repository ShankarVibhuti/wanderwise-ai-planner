'use server';

/**
 * @fileOverview Summarizes itinerary details, including cost breakdown.
 *
 * - summarizeItinerary - A function that summarizes the itinerary details.
 * - SummarizeItineraryInput - The input type for the summarizeItinerary function.
 * - SummarizeItineraryOutput - The return type for the summarizeItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeItineraryInputSchema = z.object({
  itineraryDetails: z
    .string()
    .describe('The detailed itinerary information, including activities, locations, and cost breakdown.'),
});
export type SummarizeItineraryInput = z.infer<typeof SummarizeItineraryInputSchema>;

const SummarizeItineraryOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the itinerary details, including the overall cost.'),
});
export type SummarizeItineraryOutput = z.infer<typeof SummarizeItineraryOutputSchema>;

export async function summarizeItinerary(input: SummarizeItineraryInput): Promise<SummarizeItineraryOutput> {
  return summarizeItineraryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeItineraryPrompt',
  input: {schema: SummarizeItineraryInputSchema},
  output: {schema: SummarizeItineraryOutputSchema},
  prompt: `Summarize the following itinerary details, including the cost breakdown, in a concise manner:\n\n{{{itineraryDetails}}}`,
});

const summarizeItineraryFlow = ai.defineFlow(
  {
    name: 'summarizeItineraryFlow',
    inputSchema: SummarizeItineraryInputSchema,
    outputSchema: SummarizeItineraryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
