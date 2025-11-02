'use server';

/**
 * @fileOverview Generates a personalized trip itinerary based on user inputs.
 *
 * - generatePersonalizedItinerary - A function that generates a personalized itinerary.
 * - GeneratePersonalizedItineraryInput - The input type for the generatePersonalizedItinerary function.
 * - GeneratePersonalizedItineraryOutput - The return type for the generatePersonalizedItinerary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getWeather } from '@/ai/tools/weather';
import { getFlights } from '@/ai/tools/flights';
import { findIataCode } from '@/lib/iata';

const GeneratePersonalizedItineraryInputSchema = z.object({
  budget: z.number().describe('The budget for the trip in INR per person.'),
  interests: z
    .array(z.string())
    .describe(
      'A list of interests, e.g., heritage, nightlife, adventure, etc.'
    ),
  travelDates: z.string().describe('The travel dates in ISO format.'),
  destinations: z.array(z.string()).describe('The list of destination cities for the trip.'),
  origin: z.string().describe('The origin of the trip.'),
  tripDuration: z.number().describe('The duration of the trip in days.'),
  adults: z.number().describe('Number of adults traveling.'),
  children: z.number().describe('Number of children traveling.'),
});

export type GeneratePersonalizedItineraryInput = z.infer<
  typeof GeneratePersonalizedItineraryInputSchema
>;

const ActivitySchema = z.object({
  description: z.string().describe("Detailed description of the activity."),
  location: z.object({
    latitude: z.number().describe("The latitude of the activity location."),
    longitude: z.number().describe("The longitude of the activity location."),
  }).describe("The geographical coordinates of the activity."),
});

const DayPlanSchema = z.object({
    day: z.string().describe("The day of the plan, e.g., 'Day 1'."),
    title: z.string().describe("A short, catchy title for the day's plan."),
    activities: z.array(ActivitySchema).describe('A list of activities for the day.'),
});

const HotelSchema = z.object({
    name: z.string().describe("The name of the hotel."),
    rating: z.number().min(1).max(5).describe("The hotel's star rating (1-5)."),
    pricePerNight: z.number().describe("The price per night for the hotel in INR."),
    description: z.string().describe("A brief description of the hotel."),
});

const FlightSchema = z.object({
    departure_airport_name: z.string(),
    arrival_airport_name: z.string(),
    price: z.number(),
    airline: z.string(),
    link: z.string(),
});

const ItineraryOptionSchema = z.object({
  id: z.string().describe("A unique ID for this itinerary option, e.g., 'budget-adventure'."),
  title: z.string().describe("A catchy title for this itinerary option, e.g., 'Budget Adventure'."),
  description: z.string().describe("A brief summary of what this itinerary option offers."),
  plan: z.array(DayPlanSchema).describe("The day-by-day plan for the trip, covering all destinations."),
  hotels: z.array(HotelSchema).describe("A list of 2-3 hotel options (e.g., budget, mid-range, luxury) for each destination."),
  flights: z.array(FlightSchema).describe("A list of recommended flights for this option, including flights between destinations."),
  totalPrice: z.number().describe("The estimated total price for this itinerary, including flights and hotels for all travelers, in INR."),
  precautions: z.array(z.string()).describe("A list of weather-based precautions or sightseeing suggestions (e.g., 'Chance of rain, pack an umbrella.')."),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itineraries: z.array(ItineraryOptionSchema).describe('An array containing THREE distinct itinerary options (budget, mid-range, luxury).'),
});

export type GeneratePersonalizedItineraryOutput = z.infer<
  typeof GeneratePersonalizedItineraryOutputSchema
>;

export async function generatePersonalizedItinerary(
  input: GeneratePersonalizedItineraryInput
): Promise<GeneratePersonalizedItineraryOutput> {
  return generatePersonalizedItineraryFlow(input);
}

const SingleItineraryInputSchema = GeneratePersonalizedItineraryInputSchema.extend({
  optionType: z.enum(['Budget', 'Mid-Range', 'Luxury'])
});

const generateSingleItineraryPrompt = ai.definePrompt({
  name: 'generateSingleItineraryPrompt',
  input: { schema: SingleItineraryInputSchema },
  output: { schema: ItineraryOptionSchema },
  prompt: `You are an expert travel agent. Your task is to generate a creative and bookable multi-city travel itinerary based on user preferences for a specific budget level.

Budget Level: {{{optionType}}}

User Preferences:
- Origin: {{{origin}}}
- Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Travel Dates: {{{travelDates}}}
- Trip Duration: {{{tripDuration}}} days
- Budget: Approx. ₹{{{budget}}} INR per person
- Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Travelers: {{{adults}}} Adults, {{{children}}} Children

Your Task:
1.  **Create 1 Itinerary Option**: Generate one itinerary that matches the specified '{{{optionType}}}' budget level.
    - It must have a unique \`id\` and a catchy \`title\` reflecting its theme (e.g., 'Golden Triangle on a Shoestring', 'Coastal India Comfort', 'Luxury Heritage Tour').
    - A compelling \`description\`.
    - A detailed day-by-day \`plan\` that covers the entire multi-city journey. Each activity MUST have a description AND a valid latitude/longitude \`location\`.
    - A list of 2-3 diverse \`hotels\` for each city, appropriate for the '{{{optionType}}}' budget level. Prices must be in INR.
    - An estimated \`totalPrice\` in INR.
    - An EMPTY array for \`flights\` and \`precautions\`. These will be populated later.

Ensure the final output strictly adheres to the JSON schema.
`,
});

const generatePersonalizedItineraryFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedItineraryFlow',
    inputSchema: GeneratePersonalizedItineraryInputSchema,
    outputSchema: GeneratePersonalizedItineraryOutputSchema,
  },
  async (input) => {
    // Step 1: Generate the base itineraries in parallel for each budget level.
    const budgetLevels: ('Budget' | 'Mid-Range' | 'Luxury')[] = ['Budget', 'Mid-Range', 'Luxury'];
    
    const itineraryPromises = budgetLevels.map(level => 
      generateSingleItineraryPrompt({ ...input, optionType: level })
        .then(result => result.output)
        .catch(error => {
          console.error(`Failed to generate itinerary for ${level}:`, error);
          return null; // Return null on failure for this specific call
        })
    );

    const baseItineraries = (await Promise.all(itineraryPromises)).filter(itinerary => itinerary !== null) as ItineraryOption[];
    
    if (baseItineraries.length === 0) {
      throw new Error('Failed to generate any itinerary options.');
    }

    const enrichedItineraries = [];

    // Step 2: Enrich each itinerary with flight and weather data
    for (const itinerary of baseItineraries) {
        const allLocations = [input.origin, ...input.destinations];
        const flightLegs = [];
        for (let i = 0; i < allLocations.length - 1; i++) {
          flightLegs.push({ from: allLocations[i], to: allLocations[i + 1] });
        }

        for (const leg of flightLegs) {
          const fromIata = findIataCode(leg.from);
          const toIata = findIataCode(leg.to);
          if (fromIata && toIata) {
            try {
              const flights = await getFlights({ origin: fromIata, destination: toIata });
              itinerary.flights.push(...flights);
            } catch (e) {
              console.error(`Could not fetch flights for ${fromIata} to ${toIata}:`, e);
            }
          }
        }

        // Fetch weather and create precautions
        const weatherPrecautions = [];
        for (const destination of input.destinations) {
          try {
            const weather = await getWeather({ location: destination });
            if (weather.temperature < 10) {
              weatherPrecautions.push(`Pack warm clothes for ${destination}.`);
            }
            if (weather.clouds > 60 || weather.description.includes('rain')) {
              weatherPrecautions.push(`Bring an umbrella or raincoat for potential rain in ${destination}.`);
            }
          } catch(e) {
              console.error(`Could not fetch weather for ${destination}:`, e);
          }
        }
        itinerary.precautions = weatherPrecautions;

        enrichedItineraries.push(itinerary);
    }
    
    return { itineraries: enrichedItineraries };
  }
);
