'use server';

import { z } from 'zod';
import { generatePersonalizedItinerary } from '@/ai/flows/generate-personalized-itinerary.ts';
import { provideContextAwareRecommendations } from '@/ai/flows/provide-context-aware-recommendations.ts';
import { summarizeItinerary } from '@/ai/flows/summarize-itinerary-details.ts';
import type { ItineraryResult } from './types';

const ItineraryFormSchema = z.object({
  origin: z.string().min(1, 'Origin is required.'),
  destination: z.string().min(1, 'Destination is required.'),
  travelDates: z.object({
    from: z.date(),
    to: z.date().optional(),
  }),
  budget: z.number().min(0),
  interests: z.array(z.string()).min(1, 'Select at least one interest.'),
});

type ItineraryFormData = z.infer<typeof ItineraryFormSchema>;

// A simple map for demo purposes. In a real app, this would be more robust.
const locationToIata: { [key: string]: string } = {
    'goa, india': 'GOI',
    'paris, france': 'CDG',
    'new york, usa': 'JFK',
    'london, uk': 'LHR',
    'tokyo, japan': 'HND',
    'mumbai, india': 'BOM',
};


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
  
  const { origin, destination, travelDates, budget, interests } = validatedForm.data;
  const tripDuration = calculateTripDuration(travelDates.from, travelDates.to);

  try {
    const travelDatesString = travelDates.to 
      ? `${travelDates.from.toISOString().split('T')[0]} to ${travelDates.to.toISOString().split('T')[0]}`
      : travelDates.from.toISOString().split('T')[0];
    
    const destinationCode = locationToIata[destination.toLowerCase()] || 'GOI'; // Default to Goa if not found
    const originCode = locationToIata[origin.toLowerCase()] || 'BOM'; // Default to Mumbai if not found


    // Parallelize AI calls where possible
    const [personalizedItineraryResult, recommendationsResult] = await Promise.all([
      generatePersonalizedItinerary({
        destination,
        budget,
        tripDuration,
        interests,
        travelDates: travelDatesString,
      }),
      provideContextAwareRecommendations({
        location: destination,
        budget,
        tripDuration,
        interests: interests.join(', '),
        themes: interests,
        destinationCode: destinationCode,
        originCode: originCode,
      }),
    ]);

    const summaryResult = await summarizeItinerary({
      itineraryDetails: personalizedItineraryResult.itinerary,
    });

    return {
      success: true,
      data: {
        itinerary: personalizedItineraryResult.itinerary,
        recommendations: recommendationsResult,
        summary: summaryResult.summary,
      },
    };
  } catch (error) {
    console.error('Error generating full itinerary:', error);
    return { success: false, error: 'Failed to communicate with the AI. Please try again later.' };
  }
}
