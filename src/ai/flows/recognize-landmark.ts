'use server';
/**
 * @fileOverview An AI flow to recognize landmarks from images.
 *
 * - recognizeLandmarkFlow - A function that handles the landmark recognition process.
 * - RecognizeLandmarkInput - The input type for the recognizeLandmarkFlow function.
 * - RecognizeLandmarkOutput - The return type for the recognizeLandmarkFlow function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const RecognizeLandmarkInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a potential landmark, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type RecognizeLandmarkInput = z.infer<typeof RecognizeLandmarkInputSchema>;

const RecognizeLandmarkOutputSchema = z.object({
  isLandmark: z.boolean().describe('Whether a known landmark was detected in the image.'),
  name: z.string().describe("The name of the landmark. If not a landmark, respond with 'Unknown'."),
  description: z.string().describe('A brief, engaging description of the landmark.'),
  facts: z.array(z.string()).describe('A list of 2-3 interesting, little-known facts about the landmark.'),
});

export type RecognizeLandmarkOutput = z.infer<typeof RecognizeLandmarkOutputSchema>;

export async function recognizeLandmark(input: RecognizeLandmarkInput): Promise<RecognizeLandmarkOutput> {
  return recognizeLandmarkFlow(input);
}

const recognizeLandmarkPrompt = ai.definePrompt({
  name: 'recognizeLandmarkPrompt',
  input: { schema: RecognizeLandmarkInputSchema },
  output: { schema: RecognizeLandmarkOutputSchema },
  prompt: `You are an expert historian and tour guide. Analyze the provided image.

Your Task:
1.  **Identify the Landmark**: Determine if the image contains a recognizable man-made or natural landmark.
2.  **Populate the Schema**:
    - If a landmark is identified, set \`isLandmark\` to \`true\` and fill in the \`name\`, \`description\`, and provide 2-3 fascinating, little-known \`facts\` about it. Make the description and facts engaging for a traveler.
    - If the image does not contain a recognizable landmark, set \`isLandmark\` to \`false\` and provide default values for the other fields (e.g., name: "Unknown").

Image to analyze: {{media url=photoDataUri}}`,
});

export const recognizeLandmarkFlow = ai.defineFlow(
  {
    name: 'recognizeLandmarkFlow',
    inputSchema: RecognizeLandmarkInputSchema,
    outputSchema: RecognizeLandmarkOutputSchema,
  },
  async (input) => {
    const { output } = await recognizeLandmarkPrompt(input);
    return output!;
  }
);
