'use server';
/**
 * @fileOverview Creates a cinematic tour from an itinerary for a 3D map.
 *
 * - createCinematicTour - A function that enhances an itinerary with map camera details.
 * - CreateCinematicTourInput - The input type for the function.
 * - CreateCinematicTourOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { ItineraryOption } from '@/lib/types';

const CreateCinematicTourInputSchema = z.custom<ItineraryOption>();
export type CreateCinematicTourInput = ItineraryOption;

const MapCameraSchema = z.object({
  tilt: z.number().min(0).max(67.5).describe('The camera tilt in degrees (0 is straight down).'),
  heading: z.number().min(0).max(360).describe('The camera heading in degrees (0 is North).'),
  zoom: z.number().min(15).max(22).describe('The zoom level for the map.'),
});

const EnhancedActivitySchema = z.object({
  description: z.string(),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  mapCamera: MapCameraSchema.describe('Camera settings for a cinematic view of this activity.'),
});

const EnhancedDayPlanSchema = z.object({
  day: z.string(),
  title: z.string(),
  activities: z.array(EnhancedActivitySchema),
});

const CreateCinematicTourOutputSchema = z.object({
  title: z.string(),
  enhancedPlan: z.array(EnhancedDayPlanSchema).describe('The day-by-day plan, with enhanced camera details for each activity.'),
});

export type CreateCinematicTourOutput = z.infer<typeof CreateCinematicTourOutputSchema>;

export async function createCinematicTour(
  input: CreateCinematicTourInput
): Promise<CreateCinematicTourOutput> {
  // We stringify the input here to pass it cleanly to the prompt
  const stringifiedInput = JSON.stringify(input, null, 2);
  return createCinematicTourFlow(stringifiedInput as any);
}

const createCinematicTourPrompt = ai.definePrompt({
  name: 'createCinematicTourPrompt',
  input: { schema: z.string() }, // The prompt now expects a string
  output: { schema: CreateCinematicTourOutputSchema },
  prompt: `You are a virtual cinematographer for a travel app. Your task is to create a compelling, story-driven 3D map tour from a given travel itinerary.

For each activity in the itinerary, you must determine the best camera angle (tilt, heading, zoom) to showcase it in a photorealistic 3D map view.

Guidelines:
1.  **Story-driven Path**: The camera angles should create a smooth, logical "fly-through" experience. Think about how a director would frame each shot.
2.  **Geographically Accurate**: The angles must make sense for the location. For a tall building, you might tilt the camera up. For a scenic viewpoint, you might use a wider zoom.
3.  **Visual Balance**: Prioritize angles that are visually appealing and highlight the best features of each location.
4.  **Technical Constraints**:
    -   **Tilt**: Must be between 0 (top-down) and 67.5 (angled view). Use higher values for a more dramatic, 3D effect.
    -   **Heading**: Must be between 0 and 360 degrees, representing the compass direction the camera is facing.
    -   **Zoom**: Must be between 15 (city level) and 22 (building level). Use higher zoom for specific landmarks.

Here is the itinerary data in JSON format:
\`\`\`json
{{{input}}}
\`\`\`

Your task is to generate a JSON object that follows the output schema, adding a 'mapCamera' object with 'tilt', 'heading', and 'zoom' for every single activity in the original itinerary. The structure of your output should mirror the input's plan, but with the added 'mapCamera' data.
`,
});

const createCinematicTourFlow = ai.defineFlow(
  {
    name: 'createCinematicTourFlow',
    inputSchema: z.string(), // The flow now expects a string
    outputSchema: CreateCinematicTourOutputSchema,
  },
  async (input) => {
    // The input to the prompt is now the stringified JSON
    const { output } = await createCinematicTourPrompt(input);
    return output!;
  }
);
