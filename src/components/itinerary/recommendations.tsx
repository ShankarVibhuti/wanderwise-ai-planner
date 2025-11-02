'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Hotel, Utensils, FerrisWheel, Train, CloudDrizzle, TrafficCone, Plane } from 'lucide-react';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import type { ItineraryResult } from '@/lib/types';
import Link from 'next/link';

type RecommendationsProps = {
  recommendations: ItineraryResult['recommendations'];
};

export default function Recommendations({ recommendations }: RecommendationsProps) {
    const [showAdjustment, setShowAdjustment] = useState(false);

    const simulateRealtimeEvent = () => {
        setShowAdjustment(true);
    };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Smart Suggestions</CardTitle>
        <CardDescription>AI-powered recommendations based on your preferences and real-time data.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="accommodations" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="accommodations"><Hotel className="mr-2"/>Accommodation</TabsTrigger>
            <TabsTrigger value="transport"><Train className="mr-2"/>Transport</TabsTrigger>
            <TabsTrigger value="experiences"><FerrisWheel className="mr-2"/>Experiences</TabsTrigger>
            <TabsTrigger value="flights"><Plane className="mr-2"/>Flights</TabsTrigger>
          </TabsList>
          <div className="mt-4 min-h-[150px]">
            <TabsContent value="accommodations">
              <RecommendationList items={recommendations.accommodations} />
            </TabsContent>
            <TabsContent value="transport">
              <RecommendationList items={recommendations.transportation} />
            </TabsContent>
            <TabsContent value="experiences">
              <RecommendationList items={recommendations.experiences} />
            </TabsContent>
             <TabsContent value="flights">
              <FlightList items={recommendations.flights} />
            </TabsContent>
          </div>
        </Tabs>

        <div className="mt-6 space-y-4">
            <Button variant="secondary" onClick={simulateRealtimeEvent} className="w-full">
                <TrafficCone className="mr-2"/>
                Simulate Real-time Event (e.g., weather)
            </Button>

            {showAdjustment && (
                 <Alert>
                    <CloudDrizzle className="h-4 w-4" />
                    <AlertTitle>Smart Adjustment</AlertTitle>
                    <AlertDescription>
                        Heavy rain is now forecast for Day 2 afternoon. We suggest swapping your outdoor market visit with the indoor museum tour.
                    </AlertDescription>
                </Alert>
            )}
        </div>
      </CardContent>
    </Card>
  );
}

const RecommendationList = ({ items }: { items: string[] }) => (
  <ul className="space-y-3 rounded-lg border bg-background p-4 text-sm">
    {items.map((item, index) => (
      <li key={index} className="flex items-start gap-3">
         <div className="mt-1.5 h-2 w-2 rounded-full bg-primary/50 shrink-0"/>
        <span>{item}</span>
      </li>
    ))}
     {items.length === 0 && <li className="text-muted-foreground text-center p-4">No specific recommendations found.</li>}
  </ul>
);

const FlightList = ({ items }: { items: ItineraryResult['recommendations']['flights'] }) => (
  <ul className="space-y-3 rounded-lg border bg-background p-4 text-sm">
    {items.map((item, index) => (
      <li key={index} className="flex items-center justify-between gap-3 rounded-md p-2 hover:bg-muted/50">
        <div className='flex items-center gap-3'>
          <Plane className="h-5 w-5 text-primary"/>
          <div>
            <p className="font-semibold">{item.airline}</p>
            <p className="text-xs text-muted-foreground">{item.departure_airport_name} to {item.arrival_airport_name}</p>
          </div>
        </div>
        <div className='text-right'>
           <p className="font-bold text-primary">${item.price}</p>
           <Link href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline">
              View Deal
           </Link>
        </div>
      </li>
    ))}
     {items.length === 0 && <li className="text-muted-foreground text-center p-4">No flight recommendations found.</li>}
  </ul>
);
