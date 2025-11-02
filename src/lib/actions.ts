'use server';

import { z } from 'zod';
import { generatePersonalizedItinerary } from '@/ai/flows/generate-personalized-itinerary';
import { recognizeLandmark as recognizeLandmarkFlow } from '@/ai/flows/recognize-landmark';
import { summarizeItineraryDetails } from '@/ai/flows/summarize-itinerary-details';
import { provideContextAwareRecommendations } from '@/ai/flows/provide-context-aware-recommendations';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { createCinematicTour } from '@/ai/flows/create-cinematic-tour';

import type { ItineraryResult, LandmarkInfo, ItineraryOption, ContextualRecommendationResult, TextToSpeechResult, CinematicTourResult } from './types';

const ItineraryFormSchema = z.object({
  origin: z.string().min(1, 'Origin is required.'),
  destinations: z.array(z.string()).min(1, 'At least one destination is required.'),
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
  
  const { origin, destinations, travelDates, budget, interests, adults, children } = validatedForm.data;
  const tripDuration = calculateTripDuration(travelDates.from, travelDates.to);

  try {
    const travelDatesString = travelDates.to 
      ? `${travelDates.from.toISOString().split('T')[0]} to ${travelDates.to.toISOString().split('T')[0]}`
      : travelDates.from.toISOString().split('T')[0];

    const result = await generatePersonalizedItinerary({
        origin,
        destinations,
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

export async function getItinerarySummary(itinerary: ItineraryOption): Promise<{
  success: boolean;
  data?: string;
  error?: string;
}> {
    try {
        const result = await summarizeItineraryDetails(itinerary);
        return { success: true, data: result.summary };
    } catch(error) {
        console.error('Error summarizing itinerary:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to summarize itinerary.';
        return { success: false, error: errorMessage };
    }
}

export async function getContextualRecommendation(query: string, context: string): Promise<{
  success: boolean;
  data?: ContextualRecommendationResult;
  error?: string;
}> {
    if(!query || !context) {
        return { success: false, error: 'Query and context are required.'};
    }
    try {
        const result = await provideContextAwareRecommendations({ query, context });
        return { success: true, data: result };
    } catch(error) {
        console.error('Error getting recommendation:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to get recommendation from AI.';
        return { success: false, error: errorMessage };
    }
}

export async function getSpokenResponse(text: string): Promise<{
    success: boolean;
    data?: TextToSpeechResult;
    error?: string;
}> {
    if(!text) {
        return { success: false, error: 'No text provided for speech synthesis.'};
    }
    try {
        const result = await textToSpeech({ text });
        return { success: true, data: result };
    } catch(error) {
        console.error('Error synthesizing speech:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to synthesize speech.';
        return { success: false, error: errorMessage };
    }
}

export async function getCinematicTour(itinerary: ItineraryOption): Promise<{
  success: boolean;
  data?: CinematicTourResult;
  error?: string;
}> {
  if (!itinerary) {
    return { success: false, error: 'No itinerary provided.' };
  }
  try {
    const result = await createCinematicTour(itinerary);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error('Error creating cinematic tour:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to create cinematic tour.';
    return { success: false, error: errorMessage };
  }
}
