'use server';

/**
 * @fileOverview Summarizes trip itinerary details.
 *
 * - summarizeItineraryDetails - A function that summarizes itinerary details.
 * - SummarizeItineraryDetailsInput - The input type for the function.
 * - SummarizeItineraryDetailsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { ItineraryOption } from '@/lib/types';


const SummarizeItineraryDetailsInputSchema = z.custom<ItineraryOption>();

export type SummarizeItineraryDetailsInput = z.infer<typeof SummarizeItineraryDetailsInputSchema>;

const SummarizeItineraryDetailsOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the trip, including destination, duration, and key activities.'),
});

export type SummarizeItineraryDetailsOutput = z.infer<typeof SummarizeItineraryDetailsOutputSchema>;


export async function summarizeItineraryDetails(
  input: SummarizeItineraryDetailsInput
): Promise<SummarizeItineraryDetailsOutput> {
  return summarizeItineraryDetailsFlow(input);
}


const summarizeItineraryDetailsPrompt = ai.definePrompt({
    name: 'summarizeItineraryDetailsPrompt',
    input: { schema: SummarizeItineraryDetailsInputSchema },
    output: { schema: SummarizeItineraryDetailsOutputSchema },
    prompt: `You are a travel assistant. Summarize the following itinerary into a short paragraph.
    Mention the destination, trip duration, and highlight a few key activities or themes.

    Itinerary:
    - Title: {{{title}}}
    - Description: {{{description}}}
    - Plan:
    {{#each plan}}
        - {{day}}: {{title}}
    {{/each}}
`,
});


const summarizeItineraryDetailsFlow = ai.defineFlow(
  {
    name: 'summarizeItineraryDetailsFlow',
    inputSchema: SummarizeItineraryDetailsInputSchema,
    outputSchema: SummarizeItineraryDetailsOutputSchema,
  },
  async (input) => {
    const { output } = await summarizeItineraryDetailsPrompt(input);
    return output!;
  }
);
