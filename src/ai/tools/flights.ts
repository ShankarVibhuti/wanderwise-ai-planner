'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit/zod';

export const getFlights = ai.defineTool(
    {
        name: 'getFlights',
        description: 'Get a list of flights for a given origin and destination.',
        inputSchema: z.object({
            origin: z.string().describe('The IATA code for the origin airport.'),
            destination: z.string().describe('The IATA code for the destination airport.'),
        }),
        outputSchema: z.array(
            z.object({
                departure_airport_name: z.string(),
                arrival_airport_name: z.string(),
                price: z.number(),
                airline: z.string(),
                link: z.string(),
            })
        ),
    },
    async (input) => {
        const serperApiKey = process.env.SERPER_API_KEY;
        if (!serperApiKey) {
            console.warn('SERPER_API_KEY is not set. Returning mock flight data.');
            return [
                {
                    "departure_airport_name": "Mumbai",
                    "arrival_airport_name": "Goa",
                    "price": 100,
                    "airline": "Indigo",
                    "link": "https://www.google.com/flights"
                },
                {
                    "departure_airport_name": "Mumbai",
                    "arrival_airport_name": "Goa",
                    "price": 120,
                    "airline": "Vistara",
                    "link": "https://www.google.com/flights"
                }
            ];
        }

        const url = 'https://google.serper.dev/flights';
        const body = JSON.stringify({
            q: `flights from ${input.origin} to ${input.destination}`
        });

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'X-API-KEY': serperApiKey,
                    'Content-Type': 'application/json'
                },
                body: body
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Serper API error: ${response.status} ${errorText}`);
            }

            const data = await response.json();

            if (data.flights) {
                return data.flights.slice(0, 5).map((flight: any) => ({
                    departure_airport_name: flight.departure_airport.name,
                    arrival_airport_name: flight.arrival_airport.name,
                    price: flight.price,
                    airline: flight.airline,
                    link: flight.link
                }));
            }
            return [];
        } catch (error) {
            console.error(error);
            return [];
        }
    }
);
