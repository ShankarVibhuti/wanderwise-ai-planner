import type { ContextAwareRecommendationsOutput } from '@/ai/flows/provide-context-aware-recommendations';

export type ItineraryResult = {
  itinerary: string;
  recommendations: ContextAwareRecommendationsOutput;
  summary: string;
};
