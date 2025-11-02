'use server';

import { z } from 'zod';
import { generatePersonalizedItinerary } from '@/ai/flows/generate-personalized-itinerary';
import { recognizeLandmarkFlow } from '@/ai/flows/recognize-landmark';
import type { ItineraryResult, LandmarkInfo } from './types';

const ItineraryFormSchema = z.object({
  origin: z.string().min(1, 'Origin is required.'),
  destination: z.string().min(1, 'Destination is required.'),
  travelDates: z.object({
    from: z.date(),
    to: z.date().optional(),
  }),
  budget: z.number().min(0),
  interests: z.array(z.string()).min(1, 'Select at least one interest.'),
  adults: z.number().min(1),
  children: z.number().min(0),
});

type ItineraryFormData = z.infer<typeof ItineraryFormSchema>;

function calculateTripDuration(from: Date, to: Date | undefined): number {
  if (!to) return 1;
  const diffTime = Math.abs(to.getTime() - from.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 0 ? 1 : diffDays;
}

export async function getFullItinerary(formData: ItineraryFormData): Promise<{
  success: boolean;
  data?: ItineraryResult;
  error?: string;
}> {
  const validatedForm = ItineraryFormSchema.safeParse(formData);
  if (!validatedForm.success) {
    return { success: false, error: 'Invalid form data. Please check your inputs.' };
  }
  
  const { origin, destination, travelDates, budget, interests, adults, children } = validatedForm.data;
  const tripDuration = calculateTripDuration(travelDates.from, travelDates.to);

  try {
    const travelDatesString = travelDates.to 
      ? `${travelDates.from.toISOString().split('T')[0]} to ${travelDates.to.toISOString().split('T')[0]}`
      : travelDates.from.toISOString().split('T')[0];

    const result = await generatePersonalizedItinerary({
        origin,
        destination,
        budget,
        tripDuration,
        interests,
        travelDates: travelDatesString,
        adults,
        children
      });

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error('Error generating full itinerary:', error);
    // Try to provide a more specific error message if available
    const errorMessage = error instanceof Error ? error.message : 'Failed to communicate with the AI. Please try again later.';
    return { success: false, error: errorMessage };
  }
}

export async function recognizeLandmark(photoDataUri: string): Promise<{
  success: boolean;
  data?: LandmarkInfo;
  error?: string;
}> {
  if (!photoDataUri) {
    return { success: false, error: 'No image data provided.' };
  }
  try {
    const result = await recognizeLandmarkFlow({ photoDataUri });
    return {
      success: true,
      data: result,
    };
  } catch (error) {
     console.error('Error recognizing landmark:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to communicate with the AI. Please try again later.';
    return { success: false, error: errorMessage };
  }
}
