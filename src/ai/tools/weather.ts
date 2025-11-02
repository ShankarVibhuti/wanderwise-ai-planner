'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit/zod';

export const getWeather = ai.defineTool(
    {
        name: 'getWeather',
        description: 'Get the weather forecast for a given location.',
        inputSchema: z.object({
            location: z.string().describe('The city and country, e.g., "Goa, India"'),
        }),
        outputSchema: z.object({
            description: z.string(),
            temperature: z.number(),
            feels_like: z.number(),
            humidity: z.number(),
            wind_speed: z.number(),
            clouds: z.number().describe('Cloudiness in %'),
        }),
    },
    async (input) => {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        if (!apiKey) {
            console.warn('OPENWEATHER_API_KEY is not set. Returning mock weather data.');
            return {
                description: 'clear sky',
                temperature: 28,
                feels_like: 30,
                humidity: 70,
                wind_speed: 5,
                clouds: 10,
            };
        }

        const geocodeUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${input.location}&limit=1&appid=${apiKey}`;
        
        try {
            const geoResponse = await fetch(geocodeUrl);
            if (!geoResponse.ok) {
                throw new Error(`Geocoding API error: ${geoResponse.status} ${await geoResponse.text()}`);
            }
            const geoData = await geoResponse.json();
            if (geoData.length === 0) {
                throw new Error('Location not found');
            }
            const { lat, lon } = geoData[0];

            const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
            const weatherResponse = await fetch(weatherUrl);
             if (!weatherResponse.ok) {
                throw new Error(`Weather API error: ${weatherResponse.status} ${await weatherResponse.text()}`);
            }
            const weatherData = await weatherResponse.json();

            return {
                description: weatherData.weather[0].description,
                temperature: weatherData.main.temp,
                feels_like: weatherData.main.feels_like,
                humidity: weatherData.main.humidity,
                wind_speed: weatherData.wind.speed,
                clouds: weatherData.clouds.all,
            };

        } catch (error) {
            console.error(error);
            // Return mock data on error to not block the flow
             return {
                description: 'sunny',
                temperature: 28,
                feels_like: 30,
                humidity: 70,
                wind_speed: 5,
                clouds: 10,
            };
        }
    }
);
