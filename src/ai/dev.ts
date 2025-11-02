'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-personalized-itinerary.ts';
import '@/ai/flows/summarize-itinerary-details.ts';
import '@/ai/flows/provide-context-aware-recommendations.ts';
import '@/ai/flows/recognize-landmark.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/create-cinematic-tour.ts';
import '@/ai/tools/flights';
import '@/ai/tools/weather';
