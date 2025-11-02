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
import { getFlights } from '../tools/flights';
import { getWeather } from '../tools/weather';

// A simple map for demo purposes. In a real app, this would be more robust.
const locationToIata: { [key: string]: string } = {
    'goa': 'GOI',
    'paris': 'CDG',
    'new york': 'JFK',
    'london': 'LHR',
    'tokyo': 'HND',
    'mumbai': 'BOM',
    'delhi': 'DEL',
    'jaipur': 'JAI',
};

function getIataCode(location: string): string | null {
    const lowerLocation = location.toLowerCase();
    for (const key in locationToIata) {
        if (lowerLocation.includes(key)) {
            return locationToIata[key];
        }
    }
    return null;
}

const GeneratePersonalizedItineraryInputSchema = z.object({
  budget: z.number().describe('The budget for the trip in USD per person.'),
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
  iataCodes: z.record(z.string()).describe('A mapping of city names to their IATA airport codes.'),
});

export type GeneratePersonalizedItineraryInput = z.infer<
  typeof GeneratePersonalizedItineraryInputSchema
>;

const ActivitySchema = z.object({
    description: z.string().describe("Detailed description of the activity."),
    location: z.object({
        latitude: z.number().describe("Latitude of the activity location."),
        longitude: z.number().describe("Longitude of the activity location."),
    }).describe("GPS coordinates for the activity."),
});

const DayPlanSchema = z.object({
    day: z.string().describe("The day of the plan, e.g., 'Day 1'."),
    title: z.string().describe("A short, catchy title for the day's plan."),
    activities: z.array(ActivitySchema).describe('A list of activities for the day, including their GPS locations.'),
});

const HotelSchema = z.object({
    name: z.string().describe("The name of the hotel."),
    rating: z.number().min(1).max(5).describe("The hotel's star rating (1-5)."),
    pricePerNight: z.number().describe("The price per night for the hotel."),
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
  totalPrice: z.number().describe("The estimated total price for this itinerary, including flights and hotels for all travelers."),
  precautions: z.array(z.string()).describe("A list of weather-based precautions or sightseeing suggestions (e.g., 'Chance of rain, pack an umbrella.')."),
});

const GeneratePersonalizedItineraryOutputSchema = z.object({
  itineraries: z.array(ItineraryOptionSchema).describe('An array of 3 distinct itinerary options.'),
});

export type GeneratePersonalizedItineraryOutput = z.infer<
  typeof GeneratePersonalizedItineraryOutputSchema
>;

export async function generatePersonalizedItinerary(
  input: Omit<GeneratePersonalizedItineraryInput, 'iataCodes'>
): Promise<GeneratePersonalizedItineraryOutput> {
  
  const allLocations = [input.origin, ...input.destinations];
  const iataCodes: Record<string, string> = {};

  for (const location of allLocations) {
    const code = getIataCode(location);
    if (!code) {
      throw new Error(`Could not determine airport code for "${location}".`);
    }
    iataCodes[location] = code;
  }
  
  return generatePersonalizedItineraryFlow({ ...input, iataCodes });
}

const generatePersonalizedItineraryPrompt = ai.definePrompt({
  name: 'generatePersonalizedItineraryPrompt',
  input: { schema: GeneratePersonalizedItineraryInputSchema },
  output: { schema: GeneratePersonalizedItineraryOutputSchema },
  tools: [getFlights, getWeather],
  prompt: `You are an expert travel agent that creates personalized, bookable travel itineraries for multi-city trips.

Based on the user's preferences, generate exactly THREE distinct itinerary options. Each option should cater to a slightly different style or focus (e.g., one budget-focused, one luxury-focused, one balanced).

User Preferences:
- Origin: {{{origin}}}
- Destinations: {{#each destinations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Travel Dates: {{{travelDates}}}
- Trip Duration: {{{tripDuration}}} days
- Budget: Approx. \${{{budget}}} USD per person
- Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Travelers: {{{adults}}} Adults, {{{children}}} Children

Airport Codes Provided:
{{#each iataCodes}}
- {{{@key}}}: {{{this}}}
{{/each}}

Your Task:
1.  **Create a Logical Route**: Create a logical travel plan that covers all the destinations. Allocate a reasonable number of days to each city based on the total trip duration. The daily plan should flow logically from one city to the next. For each activity, you MUST provide its precise latitude and longitude.

2.  **Use Tools**:
    - Call the \`getWeather\` tool for each destination to get forecasts. Use this to add relevant precautions or suggestions to the \`precautions\` array for each itinerary.
    - Call the \`getFlights\` tool using the provided IATA codes to find flights:
        - From the origin city to the first destination.
        - Between each of the destination cities in sequence.
        - From the last destination back to the origin city.
    - Select the best flight options to include in EACH of the three itineraries. The flight prices should be factored into the \`totalPrice\` for each option.

3.  **Create 3 Itinerary Options**: For each of the three options, you must generate:
    - A unique \`id\` and a catchy \`title\` (e.g., 'Golden Triangle Discovery', 'Coastal India Escape').
    - A compelling \`description\`.
    - A detailed day-by-day \`plan\` that covers the entire multi-city journey. Each activity in the plan must include accurate latitude and longitude.
    - A list of 2-3 diverse \`hotels\` for each city in the itinerary.
    - A list of all necessary \`flights\` (origin -> city 1, city 1 -> city 2, ..., last city -> origin).
    - A list of weather-related \`precautions\`.
    - An estimated \`totalPrice\`, which is the sum of all flight costs for all travelers and hotel costs for the entire trip duration. Be realistic with the pricing.
    
Ensure the final output strictly adheres to the JSON schema, with three complete itinerary objects in the 'itineraries' array.
`,
});

const generatePersonalizedItineraryFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedItineraryFlow',
    inputSchema: GeneratePersonalizedItineraryInputSchema,
    outputSchema: GeneratePersonalizedItineraryOutputSchema,
  },
  async (input) => {
    const { output } = await generatePersonalizedItineraryPrompt(input);
    return output!;
  }
);
